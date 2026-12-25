(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const FOUR = ['Elephant Hawk-moth', 'Small Elephant Hawk-moth', 'Large Yellow Underwing', 'Lesser Yellow Underwing'];
  // One stepper frame: the text in the box, the rows, the marked row, and what the attributes say.
  const fr = (key, text, rows, active, wait) => `${T(12, 22, 'key: ' + key, 'd-warn')}
    <rect class="f-blue" x="12" y="36" width="320" height="38" rx="6"/>${T(24, 60, text + '|', M)}
    ${rows.map((r, i) => `<rect class="${i === active ? 'f-green' : 'f-grey'}" x="12" y="${82 + i * 34}" width="320" height="30" rx="4"/>${T(24, 102 + i * 34, r, i === active ? 'd-bold' : 'd-text')}`).join('')}
    ${T(372, 60, 'aria-expanded', M)}${T(590, 60, rows.length ? 'true' : 'false', rows.length ? 'd-mono d-good' : 'd-mono d-dim')}
    ${T(372, 92, 'aria-activedescendant', M)}${T(590, 92, active === null ? 'not set' : 'row ' + (active + 1), active === null ? 'd-mono d-dim' : 'd-mono d-good')}
    ${T(372, 124, 'DOM focus', 'd-text')}${T(590, 124, 'the text box', 'd-text')}${T(372, 156, 'on screen', 'd-text')}${T(470, 156, wait, 'd-dim')}`;

  registerGuide('autocomplete-build', {
    schema: 2,
    id: 'autocomplete-build', track: 'machine', order: 11, level: 'Medium',
    title: 'Build an autocomplete box',
    concepts: ['react', 'async', 'debounce', 'abortcontroller', 'accessibility', 'combobox'],
    build: {
      time: '50 min',
      needs: [
        'Debounced requests, old answers ignored',
        'Arrow keys, Enter and Escape',
        'Loading, empty and error states',
        'Combobox roles and highlighted matches'
      ]
    },
    verified: '2026-12-25',
    goal: 'Ruben counts moths at night. He writes "el", pauses, and writes one more letter. For a second the box shows the right two names, and then two wrong ones join them. By the end of this guide you will be able to build an autocomplete box in 50 minutes that never does this: requests after a pause, answers that stay with their own question, clear messages, arrow keys, and roles that a screen reader understands.',
    question: ['Build an autocomplete box.'],
    ask: [
      'Build a search box that suggests moth names from a server **while you type**.',
      'What happens if the answer for `el` arrives **after** the answer for `ele`?',
      'How does somebody choose a name with the **keyboard only**?',
      'Which **ARIA attributes** make it a combobox?'
    ],
    plain: 'You type the beginning of a name and a list helps you to finish it. The list must always belong to what stands in the box now, and you must be able to use it without a mouse and without seeing it.',
    expects: [
      'That you **name the states** first: nothing asked, loading, found, nothing found, failed.',
      'That a pause before the request and a protection against **late answers** are two different things.',
      'That the focus **stays in the text box** while the marked row moves.',
      'That Enter, Escape and a click do **not surprise** anybody: no form is sent, no extra request goes out.',
      'That you have something **working after ten minutes** and improve it from there.'
    ],
    words: [
      ['Autocomplete', 'A text box that suggests ways to finish what you are typing.'],
      ['Combobox', 'The ARIA role for a text box with a popup of values.'],
      ['Listbox, option', 'The ARIA roles for the popup list and for each row in it.'],
      ['Popup', 'The part that appears and disappears. Here it is the list.'],
      ['Debounce', 'To wait until nothing has happened for a while, and only then act.'],
      ['Race', 'Two things run at the same time and the result depends on which one ends last.'],
      ['Late answer', 'An answer to a question that nobody asks any more.'],
      ['`AbortController`', 'A browser object that cancels a request. It hands out a `signal`, and `fetch` listens to it.'],
      ['Cache', 'A store of answers that you already have.'],
      ['Derived state', 'A value that you work out while rendering, so it cannot disagree with its source.'],
      ['DOM focus', 'The one element that receives the keys you press.'],
      ['`aria-activedescendant`', 'An attribute on the focused element. It holds the id of the row that counts as active.'],
      ['Live region', 'A part of the page whose changes a screen reader reads out, for example `role="status"`.'],
      ['Composition', 'The time in which an input method builds one character from several keys, as in Japanese.']
    ],
    prereqs: [
      ['custom-hooks-debounce-fetch', 'the pause and the request as two small hooks'],
      ['fix-fetch-race', 'why an old answer can win, explained slowly'],
      ['tabs-widget', 'roles, arrow keys and tests in an easier component']
    ],
    analogy: {
      title: 'the drawers with labels',
      paras: [
        'Ruben has a friend with a big book of moths. Ruben calls out some letters, and the friend looks them up and brings a card with names. Looking up "el" takes long, because there are many pages. Looking up "ele" is quick. If the friend simply puts each card on the table, on top of the last one, the slow card for "el" ends up on top, although Ruben has moved on.',
        'Now give the friend a cabinet with **labelled drawers**. Each card goes into the drawer with its own letters, and Ruben only opens the drawer with the letters that he has said last. A slow card may arrive whenever it likes: it lands in the drawer "el", and nobody is looking there. If Ruben goes back to "el", the card is already waiting. This cabinet is the plan for our component: it repairs the race and is a cache at the same time.'
      ]
    },
    figures: [
      {
        id: 'race', viewBox: '0 0 720 236', title: 'The slow answer comes last',
        desc: 'A time line from 0 to 1,200 milliseconds. At 0 the text is el. At 250 the request for el leaves, and its answer arrives at 1,150. At 400 a third letter is typed. At 650 the request for ele leaves, and its answer arrives at 850. The answer for el therefore arrives 300 milliseconds after the answer for ele.',
        caption: 'Waiting for a pause did not help: Ruben **did** pause. The older question simply had the slower answer.',
        svg: `${L('M60 200 H700')}${[0, 250, 400, 650, 850, 1150].map(t => { const x = 60 + t * 0.53; return `${L(`M${x} 194 V206`)}${T(x, 224, t === 1150 ? '1,150 ms' : String(t), 'd-dim d-small d-mid')}`; }).join('')}
          ${T(60, 28, 'types "el"', 'd-text')}${T(272, 28, 'types "e"', 'd-text d-mid')}${L('M60 34 V194', ' d-dash')}${L('M272 34 V194', ' d-dash')}
          <rect class="f-orange" x="192.5" y="58" width="477" height="40" rx="6"/>${T(431, 83, 'question "el": 900 ms', 'd-text d-mid')}
          <rect class="f-green" x="404.5" y="120" width="106" height="40" rx="6"/>${T(457, 145, '"ele"', 'd-text d-mid')}${T(396, 145, '200 ms', 'd-dim d-end')}
          ${T(522, 145, '2 names, right', 'd-good')}${T(669, 50, '4 names, too late', 'd-bad d-end')}`
      },
      {
        id: 'drawers', viewBox: '0 0 720 226', title: 'One slot, or one drawer for each question',
        desc: 'Left: one slot called results. First ele writes two names into it, then el overwrites them with four names, while the box says ele. Right: a map with two entries. The entry el holds four names, the entry ele holds two names. The screen reads the entry of the present text, ele.',
        caption: 'With one drawer for each question, a late answer has **nowhere to do harm**.',
        svg: `${L('M360 8 V216')}${T(180, 26, 'one slot', 'd-title d-mid')}${T(540, 26, 'one drawer each', 'd-title d-mid')}
          ${B(24, 44, 120, 40, 'f-blue', ['box: "ele"', M])}${B(196, 44, 144, 40, 'f-red', ['results: 4 names', 'd-text'])}
          ${B(24, 116, 120, 36, 'f-green', ['answer "ele"', 'd-text'])}${B(24, 168, 120, 36, 'f-orange', ['answer "el"', 'd-text'])}${A('M146 134 H232 V88')}${A('M146 186 H300 V88', '-bad')}${T(224, 128, '1st', 'd-dim d-small d-end')}${T(292, 180, '2nd', 'd-dim d-small d-end')}
          ${B(384, 44, 120, 40, 'f-blue', ['box: "ele"', M])}${B(556, 116, 144, 36, 'f-green', ['"ele": 2 names', 'd-text'])}${B(556, 168, 144, 36, 'f-grey', ['"el": 4 names', 'd-text'])}
          ${A('M506 64 H628 V112', '-good')}${T(566, 56, 'opens', 'd-good d-mid')}${T(384, 140, 'each answer goes', 'd-dim')}${T(384, 158, 'under its own', 'd-dim')}${T(384, 176, 'question', 'd-dim')}${A('M500 158 L552 180')}${A('M500 146 L552 134')}`
      },
      {
        id: 'states', viewBox: '0 0 720 246', title: 'Five states, and what each one shows',
        desc: 'Five boxes. Idle: fewer than two letters or box closed, shows nothing. Loading: shows Searching. Found: shows the list and a count. Nothing found: shows a sentence with the text. Failed: shows a sentence and a Try again button. Arrows lead from idle to loading, from loading to the other three, and from failed back to loading.',
        caption: 'Draw this before you write code. **Each state needs something on the screen**, except the first.',
        svg: `${B(12, 92, 150, 62, 'f-grey', ['idle', 'd-bold'], ['nothing', S])}${B(232, 92, 150, 62, 'f-blue', ['loading', 'd-bold'], ['Searching…', S])}
          ${B(470, 12, 238, 62, 'f-green', ['found', 'd-bold'], ['list, "2 moths found"', S])}${B(470, 92, 238, 62, 'f-yellow', ['nothing found', 'd-bold'], ['No moth matches "elx"', S])}${B(470, 172, 238, 62, 'f-red', ['failed', 'd-bold'], ['sentence and Try again', S])}
          ${A('M164 123 H228')}${T(196, 114, 'types', 'd-dim d-small d-mid')}${A('M384 110 L466 50')}${A('M384 123 H466')}${A('M384 136 L466 190')}${A('M468 216 H307 V158')}${T(385, 234, 'Try again', 'd-dim d-small d-mid')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 200', title: 'The focus stays, the pointer moves',
        desc: 'A text box with role combobox holds the DOM focus. Two attributes point from it to the list: aria-controls points to the element with role listbox, and aria-activedescendant points to the second option. Only the second option has aria-selected true.',
        caption: 'The keys always go to the **text box**. One attribute tells the screen reader which row is meant.',
        svg: `${B(12, 40, 250, 56, 'f-blue', ['role="combobox"', M], ['has the DOM focus', S])}<rect class="f-none d-dash" x="420" y="14" width="288" height="172" rx="10"/>${T(434, 36, 'role="listbox"', M)}
          ${B(434, 48, 260, 38, 'f-grey', ['Elephant Hawk-moth', 'd-text'])}${B(434, 92, 260, 38, 'f-green', ['Small Elephant Hawk-moth', 'd-bold'])}${B(434, 136, 260, 38, 'f-grey', ['Large Yellow Underwing', 'd-text'])}
          ${A('M264 52 H416')}${T(272, 44, 'aria-controls', 'd-mono d-small')}${A('M264 84 L430 110', '-good')}${T(246, 124, 'aria-activedescendant', 'd-mono d-small')}${T(246, 142, 'moves with the arrows', 'd-good d-small')}`
      },
      {
        id: 'click', viewBox: '0 0 720 194', title: 'Why the click on "Try again" does nothing',
        desc: 'Two rows of events. Without protection: mousedown, then blur closes the box and removes the button, then mouseup finds no button, so there is no click. With preventDefault on mousedown: mousedown, no blur, mouseup, click arrives and the request is repeated.',
        caption: 'The focus moves on **mousedown**, before the click exists. Prevent that, and the click can happen.',
        svg: `${T(12, 24, 'without protection', 'd-bad')}${['mousedown', 'blur: box closes', 'button is gone', 'no click'].map((s, i) => `${B(12 + i * 178, 36, 160, 42, i === 0 ? 'f-grey' : 'f-red', s)}${i < 3 ? A(`M${173 + i * 178} 57 H${187 + i * 178}`) : ''}`).join('')}
          ${T(12, 118, 'preventDefault() on mousedown', 'd-good')}${['mousedown', 'no blur', 'mouseup', 'click: asks again'].map((s, i) => `${B(12 + i * 178, 130, 160, 42, i === 0 ? 'f-grey' : 'f-green', s)}${i < 3 ? A(`M${173 + i * 178} 151 H${187 + i * 178}`) : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 222', title: 'Ruben finds the small one, without a mouse',
      desc: 'Seven frames with the text box, the rows and two attributes. Two letters bring four rows, one more letter brings two rows, arrows mark a row, Enter puts the name into the box and closes the list. The DOM focus stays in the text box all the time.',
      svg: `<g class="step-frame" data-caption="Step 1: Ruben types e and l. The box waits 250 ms for another key. There is no list yet.">${fr('e, l', 'el', [], null, 'Searching…')}</g>
        <g class="step-frame" data-caption="Step 2: the answer is here. Four names contain the letters el: in the word yellow, too. No row is marked, so Enter would still mean Ruben's own text.">${fr('none', 'el', FOUR, null, '4 moths found')}</g>
        <g class="step-frame" data-caption="Step 3: Down arrow marks the first row. The attribute now names this row, and the cursor is still in the text.">${fr('↓', 'el', FOUR, 0, '4 moths found')}</g>
        <g class="step-frame" data-caption="Step 4: Ruben simply types on. The mark goes away at once, because the old rows no longer belong to the text.">${fr('e', 'ele', [], null, 'Searching…')}</g>
        <g class="step-frame" data-caption="Step 5: two names are left for ele.">${fr('none', 'ele', FOUR.slice(0, 2), null, '2 moths found')}</g>
        <g class="step-frame" data-caption="Step 6: Down arrow twice. The second row is marked. A third press would leave the rows and go back to the text.">${fr('↓ ↓', 'ele', FOUR.slice(0, 2), 1, '2 moths found')}</g>
        <g class="step-frame" data-caption="Step 7: Enter. The name stands in the box, the list is closed, and no request goes out for the full name.">${fr('Enter', 'Small Elephant Hawk-moth', [], null, 'nothing more')}</g>`
    }],
    bigPicture: [
      'On warm nights Ruben hangs up a lamp behind a sheet, and moths come and sit on it. Each one goes into a list, **NightLog**, and the names are long: "Setaceous Hebrew Character" is a real one. So the page helps. Ruben types two letters, and a server returns the names that contain them.',
      { figure: 'race' },
      'The picture shows the bug from the beginning of this page. The time to look up "el" is 900 ms, and "ele" needs 200 ms. (These are the numbers of our story; real ones change with every request.) The older question wins because it answers last.',
      { figure: 'drawers' },
      'Two guides on this site explain the pause and the race one at a time. Here you put them together under a clock, and you add what an interviewer looks at next: states, keys and roles.'
    ],
    stepsIntro: [
      'A plan for 50 minutes: states and a fixed list (10), the request with its pause (10), late answers and errors (10), keys (10), roles and a test (10). Say the plan aloud. If the time runs out, you still have a box that works.'
    ],
    steps: [
      {
        title: 'name the states and build the still picture',
        body: [
          'Before typing code, write down what the box can be: **idle**, **loading**, **found**, **nothing found**, **failed**. Many solutions forget the last two, and then a wrong word looks the same as a broken server.',
          { figure: 'states' },
          'Then ask three questions. Is free text allowed, or must it be a name from the list? (Allowed: Ruben may meet a moth that the server does not know.) How many rows come back? (At most eight.) What happens after a choice? (The name goes into the log.)',
          'Now build the still picture: a label, an input and a list from an array in the file. A click on a row puts the name into the box. This is no waste. All the later work, the requests and the keys, attaches to exactly these elements.'
        ]
      },
      {
        title: 'ask after a pause',
        body: [
          'A request for each letter is too many. Somebody who types "elephant" in one go would send seven of them, from the second letter on. So start a timer of 250 ms with each letter, and clear the old one. Only a pause lets the timer run out. This is **debounce**, and here it sends one request instead of seven.',
          'In React this needs no library. An effect starts the timer, and its cleanup clears it. React runs the cleanup before the effect runs again, so each new letter removes the timer of the letter before.',
          'Two more savings cost one line each. Skip the request below **two letters**. And clean the text first, with `trim()` and `toLowerCase()`, so that "El " and "el" are one question. Be careful with the minimum in other languages: in Chinese a single character is often a whole word.',
          { callout: { kind: 'warn', title: 'What a pause does not do', paras: ['Debounce makes **fewer** requests. It does not put the answers in order. Ruben paused for 400 ms after "el", so both requests were sent, and the race was on.'] } }
        ]
      },
      {
        title: 'give each answer its own drawer',
        body: [
          'The usual code has one piece of state, `results`, and every answer writes into it. Then you must stop the wrong ones from writing. You can turn this round: store each answer **under its question**, in a `Map`, and while rendering read only `answers.get(query)`. A late answer for "el" lands under "el". The box says "ele", so nobody reads it.',
          'This gives you three things at once. The race is gone by design, and not by a check that somebody may forget. Going back from "ele" to "el" shows the four names **at once**, without a request. And most of the status is **derived**: if the drawer of the present question is filled, you are done; if not, you are loading.',
          'Cancel the request as well. The cleanup calls `controller.abort()`, and `fetch` stops. This is no longer needed for correctness, but it saves data on a phone and work for the browser. (The server may still finish the work it has begun.)',
          { table: { title: 'Three tools, three jobs', head: ['Tool', 'What it is for', 'What it does not do'], rows: [['Pause of 250 ms', 'fewer requests', 'bring answers into order'], ['One drawer for each question', 'the list always fits the text, and no second request', 'stop a request that is running'], ['`AbortController`', 'stop old requests', 'help if a function ignores the signal']], note: 'Aborting in the cleanup also prevents the race, as long as every setter after it is protected. The drawers protect you even when one is not.' } }
        ]
      },
      {
        title: 'tell people what is going on',
        body: [
          'While a question has no answer, show "Searching…". When the answer is empty, show the text that was searched for: "No moth matches “elx”". People see their typing mistake at once. When the request fails, say so and offer **Try again**.',
          'A failure needs more thought than a success. We do **not** put it into the drawers, or the box would remember a short network problem for ever. A single value, `failed`, holds the question that went wrong. The next request clears it, so somebody who types something else and comes back gets a fresh try.',
          'Remember also that `fetch` does not fail for a 404 or a 500. Check `res.ok` and throw, or an error page reaches your list as if it were data.',
          'Where do these messages go? Not into the list. A listbox may only contain options (and groups of options). Our messages stand below it, and the list is shown only when it has rows.',
          { figure: 'click' },
          'The button has a trap. The box closes when the focus leaves it. Pressing the mouse on a row, or in Safari also on a button, takes the focus away and gives it to nothing in the box. So the box closes, and the button is gone before the click is complete. `preventDefault()` on `mousedown` keeps the focus where it is. The rows need the same line.'
        ]
      },
      {
        title: 'let the keys work without moving the focus',
        body: [
          'In the easier guide about tabs, the arrow keys moved the focus. Here the focus must stay, because Ruben wants to type on at any moment. So the component remembers a number, `active`: which row is marked, or `-1` for none.',
          { stepper: 'walk' },
          '**Down** and **Up** move the mark, and at both ends it goes back to the text. This gives a way out: Ruben can go back to the own words without Escape. Call `preventDefault()`, or the arrow also moves the text cursor to the beginning or the end.',
          '**Enter** chooses, but only if a row is marked. Otherwise we leave the key alone, and a form around the box is sent as usual. **Escape** closes the list; a second Escape empties the box. **Left, Right, Home and End** belong to the text. We only take the mark away, and the browser moves the cursor.',
          'Every change of the text sets `active` back to `-1`. If you forget it, row 3 of the old list becomes row 3 of the new one, and Enter chooses a moth that Ruben never saw marked.',
          { callout: { kind: 'version', title: 'Typing Japanese or Chinese', paras: ['An input method uses Enter and the arrows to choose characters. During this time `event.isComposing` is true, and our handler does nothing. In React you find it at `e.nativeEvent.isComposing`. We could check this only by reading the documentation, not with a real input method.'] } }
        ]
      },
      {
        title: 'add the roles, and check each one',
        body: [
          'The input gets `role="combobox"`. Then it needs four attributes: `aria-expanded` says whether the list is visible, `aria-controls` holds the id of the list, `aria-autocomplete="list"` says that suggestions come as a list, and `aria-activedescendant` holds the id of the marked row.',
          { figure: 'focus' },
          'The list has `role="listbox"` and a name, each row has `role="option"` and a unique id. The marked row has `aria-selected="true"`, all others `false`. The ids start with `useId()`, so that two boxes on one page do not mix.',
          'With the focus in the input, the browser does **not** scroll the marked row into view. You must do it. The attribute `ref={i === active ? showIt : null}` calls `scrollIntoView({ block: \'nearest\' })` when a row becomes marked, and `nearest` scrolls only if it has to.',
          'A `p` with `role="status"` reads out "2 moths found". It is in the page from the beginning and only its text changes, because many screen readers do not notice a live region that appears together with its text. "Searching…" stands outside of it: hearing it after each letter helps nobody.'
        ]
      },
      {
        title: 'close it without an after-effect',
        body: [
          'After a choice the box holds "Small Elephant Hawk-moth". That is a new text, so the effect would ask the server for it, and the list would open again with one row. The cause is that text and question are taken as the same thing.',
          'So our box asks only while it is **open**: `const query = open ? clean(text) : \'\'`. Choosing, Escape and leaving the box all close it, and a closed box has no question. This one line also cancels a running request when Ruben leaves.',
          'To close on leaving, listen to `onBlur` on the element around everything, and look at `relatedTarget`, the element that gets the focus next. If it is inside, as with "Try again", stay open.',
          'Last comes the highlight. Split the name into three pieces, before, match and after, and put a `mark` around the match. Never build this with an HTML string. A name from a server would then be able to bring its own tags.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The keys, compared with the pattern' },
      { table: { title: 'What the box does with each key', head: ['Key', 'The APG combobox pattern', 'This box'], rows: [['Down', 'goes to the first row', 'same; opens a closed box'], ['Up', 'optional: goes to the last row', 'same'], ['Down on the last row', 'back to the text, or nothing', 'back to the text'], ['Enter', 'accepts the marked row', 'same; without a mark the key is left alone'], ['Escape', 'closes; clearing the text is optional', 'closes, then clears'], ['Alt+Down, Alt+Up', 'optional: open and close', 'done'], ['Left, Right', 'move the text cursor', 'same, and the mark goes away'], ['Home, End', 'optional: move the text cursor', 'same'], ['Tab', 'list is not in the Tab order', 'same; leaving closes the list']], note: 'Read from the W3C page on 2026-12-25.' } }
    ],
    staffIntro: 'A senior answer adds four things: when to stop writing this yourself, how matching works for real names, what the server needs, and which numbers to watch.',
    staffPoints: [
      { title: 'A query library already has the drawers', body: [
        'TanStack Query and SWR store answers under a key. If the query is part of the key, you have our `Map`, plus a limit for old entries, plus shared requests between components. You still write the pause, the keys and the roles.',
        { callout: { kind: 'staff', paras: ['In an interview, write the small hook and say: "In our product this is `useQuery` with the text in the key, and it passes me the signal." Our `Map` never forgets anything, which is fine for one evening of typing. For a page that stays open for days, keep only the last 50 or so.'] } }
      ] },
      { title: 'Matching is a product decision', body: [
        'Our server finds "el" in the middle of "yellow". For names, many teams prefer the **beginning of words**, and put those rows first. Accents are a question too: should "cafe" find "Café"? `normalize(\'NFD\')` splits a letter from its accent, so that you can compare without it.',
        'The same rule must then apply to the highlight. If the server ignores accents and the browser does not, a row appears without any marked letters. Better: let the server send the positions of the match.'
      ] },
      { title: 'The server has a share in this', body: [
        'A search in the middle of words cannot use an ordinary index, so it reads many rows. A prefix search can use one. The answer should be small: at most eight rows, and only the fields that the list shows.',
        'Put the question into the address as a `GET`, so that caches can keep it. Limit the requests per person, because a script does not wait 250 ms. And do not log every typed text without a reason: people type private things into search boxes.'
      ] },
      { title: 'Measure the pause instead of guessing it', body: [
        'How long the pause should be depends on your people and your network. Watch the time from the last key to the first row, the number of requests for each choice, and how often somebody leaves without a choice. If you make the pause shorter, the first number falls and the second one rises.',
        'Then test with a slow line and with a server that fails. Those two decide what people think of the box, and on a developer\'s laptop you see neither.'
      ] }
    ],
    walks: [
      { label: 'useSuggestions.js: the pause, the drawers, the failure', lang: 'jsx',
        code: `// useSuggestions.js: ask after a pause, keep each answer under its own question
import { useEffect, useState } from 'react';

const MIN = 2;      // letters before the first request
const WAIT = 250;   // milliseconds without a key

export function useSuggestions(query, load) {
  const [answers, setAnswers] = useState(() => new Map());
  const [failed, setFailed] = useState(null);     // the question that went wrong
  const [attempt, setAttempt] = useState(0);
  const known = answers.has(query);

  useEffect(() => {
    if (query.length < MIN || known) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setFailed(null);
      try {
        const items = await load(query, controller.signal);
        setAnswers(old => new Map(old).set(query, items));
      } catch {
        if (!controller.signal.aborted) setFailed(query);
      }
    }, WAIT);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, known, load, attempt]);

  const status =
    query.length < MIN ? 'idle' : known ? 'done' : failed === query ? 'error' : 'loading';
  return { status, items: answers.get(query) ?? [], retry: () => setAttempt(n => n + 1) };
}`,
        notes: [
          'The effect depends on `known`, a yes or no, and not on the whole map. Otherwise an answer to another question would restart the timer of the present one.',
          'All the work happens inside the timer. The cleanup clears the timer **and** aborts the request: whichever of the two exists at that moment is stopped, and the other call does no harm.',
          '`new Map(old).set(query, items)` makes a copy, because React compares by identity and would not notice a change inside the old map.',
          'The `catch` has one question: did we cancel this ourselves? Then it is no failure. `retry` raises a counter in the dependency list, so the effect runs again for the same question.'
        ] },
      { label: 'MothBox.jsx: text, keys and roles', lang: 'jsx',
        code: `// MothBox.jsx: an editable combobox with a list of suggestions
import { useId, useRef, useState } from 'react';
import { useSuggestions } from './useSuggestions';

const clean = text => text.trim().toLowerCase();
const showIt = node => node?.scrollIntoView({ block: 'nearest' });

function Name({ text, query }) {
  const at = text.toLowerCase().indexOf(query);
  if (at < 0) return text;
  const end = at + query.length;
  return <>{text.slice(0, at)}<mark>{text.slice(at, end)}</mark>{text.slice(end)}</>;
}

export function MothBox({ label, load, onSelect }) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);       // -1: no row, only the text
  const input = useRef(null);
  const id = useId();

  const query = open ? clean(text) : '';          // a closed box asks nothing
  const { status, items, retry } = useSuggestions(query, load);
  const shown = items.length > 0;
  const current = items[active];

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(moth) {
    setText(moth.name);
    close();
    onSelect?.(moth);
  }

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(e.altKey ? -1 : 0);
      } else if (!e.altKey && shown) {
        setActive(active === items.length - 1 ? -1 : active + 1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.altKey) close();
      else if (shown) setActive(active === -1 ? items.length - 1 : active - 1);
    } else if (e.key === 'Enter' && current) {
      e.preventDefault();                          // choose, do not send the form
      choose(current);
    } else if (e.key === 'Escape' && (open || text)) {
      e.preventDefault();
      if (open) close();
      else setText('');
    } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      setActive(-1);                               // the keys work in the text again
    }
  }

  const message =
    status === 'error' ? 'The search failed.' :
    status !== 'done' ? '' :
    shown ? \`\${items.length} moths found\` : \`No moth matches “\${query}”\`;

  return (
    <div
      className="mb"
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}
    >
      <label htmlFor={id}>{label}</label>
      <input
        ref={input}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={\`\${id}-list\`}
        aria-activedescendant={current ? \`\${id}-\${current.id}\` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={e => { setText(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={onKeyDown}
      />
      <ul id={\`\${id}-list\`} role="listbox" aria-label={label} hidden={!shown}>
        {items.map((moth, i) => (
          <li
            key={moth.id}
            id={\`\${id}-\${moth.id}\`}
            role="option"
            aria-selected={i === active}
            ref={i === active ? showIt : null}
            onMouseDown={e => e.preventDefault()}  // the focus stays in the box
            onClick={() => choose(moth)}
          >
            <Name text={moth.name} query={query} />
          </li>
        ))}
      </ul>
      {status === 'loading' && <p>Searching…</p>}
      <p role="status">{message}</p>
      {status === 'error' && (
        <button
          type="button"
          onMouseDown={e => e.preventDefault()}
          onClick={() => { retry(); input.current.focus(); }}
        >
          Try again
        </button>
      )}
    </div>
  );
}`,
        notes: [
          'Only three pieces of state: the text, open or closed, and the marked row. Everything else is worked out from them: the question, the status, the visible list.',
          '`current` is `items[active]`. If there is no such row, it is `undefined`, and then neither `aria-activedescendant` nor Enter can point at something that does not exist.',
          '`ref={i === active ? showIt : null}` calls the function when a row becomes the marked one. The same function gets `null` when the mark leaves, hence the `?.`.',
          'The list is always in the page and only `hidden`, so `aria-controls` always points at an element.'
        ] },
      { label: 'NightLog.jsx: the page that uses it', lang: 'jsx',
        code: `// NightLog.jsx: the list of one night, and the request it uses
import { useState } from 'react';
import { MothBox } from './MothBox';
import './moths.css';

async function findMoths(query, signal) {
  const url = \`/api/moths?q=\${encodeURIComponent(query)}\`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}

export function NightLog() {
  const [rows, setRows] = useState([]);
  return (
    <main>
      <h1>Moths in the trap, 14 July</h1>
      <MothBox
        label="Which moth?"
        load={findMoths}
        onSelect={moth => setRows(old => [...old, moth.name])}
      />
      <ol>{rows.map((name, i) => <li key={i}>{name}</li>)}</ol>
    </main>
  );
}`,
        notes: [
          '`findMoths` stands **outside** the component. An arrow function written inside the JSX would be new in each render of NightLog, and the effect depends on `load`: each render would throw away the timer and the running request.',
          '`encodeURIComponent` protects the address. Without it, a text such as "a&b" would end the parameter in the middle.',
          'The index as a key is right here: rows are only added at the end and hold no state.'
        ] },
      { label: 'moths.css: a list that stays on top', lang: 'css',
        code: `/* moths.css */
.mb { position: relative; max-width: 26rem; }
.mb label { display: block; font-weight: 600; }
.mb input { width: 100%; box-sizing: border-box; font: inherit; padding: 0.6rem; }
.mb ul {
  position: absolute; inset-inline: 0; z-index: 1;
  max-height: 14rem; overflow-y: auto;
  margin: 0; padding: 0; list-style: none;
  background: Canvas; color: CanvasText; border: 1px solid GrayText;
}
.mb li { padding: 0.6rem; cursor: pointer; }
.mb li:hover { text-decoration: underline; }
.mb [aria-selected='true'] { background: Highlight; color: HighlightText; }
.mb mark { background: none; color: inherit; font-weight: 700; }`,
        notes: [
          '`Canvas`, `Highlight` and their partners are system colours. They follow the settings of the reader, also in forced colours mode.',
          'Hovering only underlines a row. It does not move the mark. If it did, a mouse that lies still under the opening list would mark a row that nobody chose.'
        ] },
      { label: 'MothBox.test.jsx: the race, the keys, and silence afterwards', lang: 'jsx',
        code: `// MothBox.test.jsx: the race, the keys, and what must not be sent
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MothBox } from './MothBox';

const NAMES = ['Elephant Hawk-moth', 'Small Elephant Hawk-moth',
  'Large Yellow Underwing', 'Lesser Yellow Underwing', 'Garden Tiger'];
const find = q => NAMES.filter(n => n.toLowerCase().includes(q)).map(name => ({ id: NAMES.indexOf(name), name }));

let calls;                                        // every request, still open
const load = (query, signal) => new Promise((resolve, reject) => {
  calls.push({ query, signal, answer: () => resolve(find(query)), fail: () => reject(new Error('500')) });
});
const box = () => screen.getByRole('combobox');
const options = () => screen.queryAllByRole('option').map(o => o.textContent);
const type = text => fireEvent.change(box(), { target: { value: text } });
const key = (name, more) => fireEvent.keyDown(box(), { key: name, ...more });
const pause = () => act(() => vi.advanceTimersByTimeAsync(250));
const settle = fn => act(async () => fn());
const activeName = () => {
  const id = box().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id).textContent : null;
};

beforeEach(() => {
  calls = [];
  vi.useFakeTimers();
  Element.prototype.scrollIntoView = () => {};    // jsdom has no layout
});
afterEach(() => vi.useRealTimers());

test('one request for one pause', async () => {
  render(<MothBox label="Moth" load={load} />);
  for (const text of ['e', 'el', 'ele', 'elep']) type(text);
  await pause();
  expect(calls.map(c => c.query)).toEqual(['elep']);
});

test('a late answer never shows under a newer question', async () => {
  render(<MothBox label="Moth" load={load} />);
  type('el');
  await pause();
  type('ele');
  await pause();
  expect(calls[0].signal.aborted).toBe(true);
  await settle(calls[1].answer);
  await settle(calls[0].answer);                  // this load ignores the signal
  expect(options()).toEqual(['Elephant Hawk-moth', 'Small Elephant Hawk-moth']);
});

test('keys: down, wrap over the text, enter, and no request afterwards', async () => {
  const onSelect = vi.fn();
  render(<MothBox label="Moth" load={load} onSelect={onSelect} />);
  type('ele');
  await pause();
  await settle(calls[0].answer);
  key('ArrowDown');
  key('ArrowDown');
  expect(activeName()).toBe('Small Elephant Hawk-moth');
  key('ArrowDown');
  expect(activeName()).toBe(null);
  key('ArrowUp');
  key('Enter');
  expect(onSelect).toHaveBeenCalledWith({ id: 1, name: 'Small Elephant Hawk-moth' });
  expect(box().value).toBe('Small Elephant Hawk-moth');
  await pause();
  expect(calls).toHaveLength(1);
  expect(box().getAttribute('aria-expanded')).toBe('false');
});

test('a failure can be repeated, and the focus comes back', async () => {
  render(<MothBox label="Moth" load={load} />);
  type('ele');
  await pause();
  await settle(calls[0].fail);
  expect(screen.getByRole('status').textContent).toBe('The search failed.');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await pause();
  await settle(calls[1].answer);
  expect(options()).toHaveLength(2);
  expect(document.activeElement).toBe(box());
});

test('going back to an old question costs nothing', async () => {
  render(<MothBox label="Moth" load={load} />);
  type('el');
  await pause();
  await settle(calls[0].answer);
  type('ele');
  await pause();
  await settle(calls[1].answer);
  type('el');
  expect(options()).toHaveLength(4);              // at once, without a timer
  expect(calls).toHaveLength(2);
});`,
        notes: [
          'These five tests passed with Vitest 5.1.2 and React 19.3.1 in jsdom. `load` hands out promises that the test answers by hand, in any order it likes. That is the only honest way to test a race.',
          'In the second test the function ignores the signal on purpose. The box is still right, which shows that the drawers do the work and not the cancelling.',
          'The third test ends with a pause and counts the requests again. This is the check for "no after-effect".',
          'The answers appear without a real server and without a real clock, so the five tests need well under a second.'
        ] }
    ],
    demos: [
      {
        title: 'Try the box, and read its log',
        intro: 'The same component in plain JavaScript, with a pretend server that needs 600 ms. Type "el", then "e". Use the arrows, Enter and Escape. Tick "the server fails" to see the button.',
        markup: `<div class="demo-controls"><label>Pause before asking <select class="ac-wait"><option value="250">250 ms</option><option value="0">none</option></select></label><label class="ac-check"><input type="checkbox" class="ac-fail"> the server fails</label></div>
          <div class="demo-stage"><div class="ac-box"></div></div><p class="demo-readout ac-read" aria-live="polite"></p>`,
        css: '.ac-check{flex-direction:row!important;align-items:center;gap:6px!important}.ac-box{max-width:24rem}.ac-box label{display:block;font-weight:600;margin-bottom:4px}.ac-box input{width:100%;box-sizing:border-box;min-height:44px;font:inherit;padding:8px 10px}.ac-box ul{list-style:none;margin:4px 0 0;padding:0;border:1px solid #4a5368;border-radius:6px;max-height:13rem;overflow-y:auto}.ac-box li{padding:10px;margin:0;cursor:pointer}.ac-box li:hover{text-decoration:underline}.ac-box [aria-selected="true"]{background:#2b3f7a;color:#fff}.ac-box mark{background:none;color:inherit;font-weight:800;text-decoration:underline}.ac-box p{margin:8px 0 0}:root[data-theme="light"] .ac-box ul{border-color:#c3cad8}:root[data-theme="light"] .ac-box [aria-selected="true"]{background:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const NAMES = ['Angle Shades', 'Brimstone Moth', 'Buff-tip', 'Burnished Brass', 'Elephant Hawk-moth', 'Small Elephant Hawk-moth', 'Garden Carpet', 'Garden Tiger', 'Green Carpet', 'Large Yellow Underwing', 'Lesser Yellow Underwing', 'Merveille du Jour', 'Peppered Moth', 'Poplar Hawk-moth', 'Privet Hawk-moth', 'Setaceous Hebrew Character', 'Silver Y', 'Swallow-tailed Moth'];
          const uid = 'ac' + Math.random().toString(36).slice(2, 7), answers = new Map();
          let open = false, active = -1, failed = null, timer = 0, reply = 0, sent = 0, stopped = 0, busy = false;
          const find = q => { const hit = NAMES.filter(n => n.toLowerCase().includes(q)); return hit.filter(n => n.toLowerCase().startsWith(q)).concat(hit.filter(n => !n.toLowerCase().startsWith(q))).slice(0, 8); };
          const input = G.el('input', { type: 'text', id: uid, role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': uid + 'l', autocomplete: 'off', spellcheck: 'false' });
          const list = G.el('ul', { id: uid + 'l', role: 'listbox', 'aria-label': 'Which moth?' });
          const wait = G.el('p', {}, 'Searching…'), status = G.el('p', { role: 'status' });
          const again = G.el('button', { type: 'button' }, 'Try again');
          const box = $('.ac-box');
          box.append(G.el('label', { for: uid }, 'Which moth?'), input, list, wait, status, again);
          const query = () => open ? input.value.trim().toLowerCase() : '';
          const items = () => answers.get(query()) || [];
          function stop() { clearTimeout(timer); clearTimeout(reply); if (busy) stopped++; busy = false; }
          function count() { G.put($('.ac-read'), 'Requests sent: ' + sent + '. Stopped on the way: ' + stopped + '.'); }
          function ask() {
            stop(); count();
            const q = query();
            if (q.length < 2 || answers.has(q)) return;
            timer = setTimeout(() => {
              failed = null; sent++; busy = true; count(); draw();
              const bad = $('.ac-fail').checked;
              reply = setTimeout(() => { busy = false; if (bad) failed = q; else answers.set(q, find(q)); draw(); }, 600);
            }, Number($('.ac-wait').value));
          }
          function draw() {
            const q = query(), rows = items(), known = answers.has(q), state = q.length < 2 ? 'idle' : known ? 'done' : failed === q ? 'error' : 'loading';
            G.put(list, rows.map((name, i) => { const at = name.toLowerCase().indexOf(q); return G.el('li', { role: 'option', id: uid + 'o' + i, 'aria-selected': String(i === active), onmousedown: e => e.preventDefault(), onclick: () => choose(name) }, name.slice(0, at), G.el('mark', {}, name.slice(at, at + q.length)), name.slice(at + q.length)); }));
            list.hidden = !rows.length; wait.hidden = state !== 'loading'; again.hidden = state !== 'error';
            input.setAttribute('aria-expanded', String(rows.length > 0));
            if (rows[active]) { input.setAttribute('aria-activedescendant', uid + 'o' + active); const li = list.children[active]; if (li.offsetTop + li.offsetHeight > list.scrollTop + list.offsetTop + list.clientHeight || li.offsetTop - list.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop - list.offsetTop; } else input.removeAttribute('aria-activedescendant');
            const text = state === 'error' ? 'The search failed.' : state !== 'done' ? '' : rows.length ? rows.length + (rows.length === 1 ? ' moth found' : ' moths found') : 'No moth matches “' + q + '”';
            if (status.textContent !== text) status.textContent = text;
          }
          function close() { open = false; active = -1; ask(); draw(); }
          function choose(name) { input.value = name; close(); }
          input.addEventListener('input', () => { open = true; active = -1; ask(); draw(); });
          input.addEventListener('keydown', e => {
            if (e.isComposing || e.ctrlKey || e.metaKey) return;
            const n = items().length;
            if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { open = true; active = e.altKey ? -1 : 0; ask(); } else if (!e.altKey && n) active = active === n - 1 ? -1 : active + 1; draw(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (e.altKey) close(); else if (n) { active = active === -1 ? n - 1 : active - 1; draw(); } }
            else if (e.key === 'Enter' && items()[active]) { e.preventDefault(); choose(items()[active]); }
            else if (e.key === 'Escape' && (open || input.value)) { e.preventDefault(); if (open) close(); else input.value = ''; }
            else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { active = -1; draw(); }
          });
          again.addEventListener('mousedown', e => e.preventDefault());
          again.addEventListener('click', () => { failed = null; ask(); draw(); input.focus(); });
          box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) close(); });
          count(); draw();
        },
        read: 'Type "garden" quickly with the pause, then clear the box and type "carpet" without it, and compare the counters. Go back to a text that you had before: the list is there at once and the first counter does not move. Choose a name and wait: no request follows.'
      },
      {
        title: 'Two questions, one winner',
        intro: 'The box asks "el" and, 400 ms later, "ele". Choose how long each answer takes and what the code does with it. Press Run and watch what stands in the list at the end.',
        markup: `<div class="demo-controls"><label>Answer for "el" <select class="ra-one"><option value="900">900 ms</option><option value="200">200 ms</option></select></label><label>Answer for "ele" <select class="ra-two"><option value="200">200 ms</option><option value="900">900 ms</option></select></label><label>The code <select class="ra-how"><option value="slot">one slot for results</option><option value="drawer">one drawer for each question</option><option value="abort">one slot, old request cancelled</option></select></label><button type="button" class="ra-go">Run</button></div>
          <div class="demo-stage"><ol class="ra-log"></ol></div><p class="demo-readout ra-read" aria-live="polite">Nothing has run yet.</p>`,
        css: '.ra-log{min-height:7.5rem;margin:0;padding-inline-start:1.4rem}.ra-log li{margin:4px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), FOUND = { el: 4, ele: 2 };
          let timers = [];
          $('.ra-go').addEventListener('click', () => {
            timers.forEach(clearTimeout); timers = [];
            const how = $('.ra-how').value, log = $('.ra-log'), slot = { q: null }, drawers = new Map();
            let now = null, waiting = [];
            const note = s => log.appendChild(G.el('li', {}, s));
            const later = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
            G.clear(log); G.put($('.ra-read'), 'Running…');
            const ask = (q, ms) => {
              if (how === 'abort' && waiting.length) { waiting.forEach(w => { clearTimeout(w.t); note('“' + w.q + '” is cancelled'); }); waiting = []; }
              now = q; note('asks “' + q + '”');
              const w = { q };
              w.t = later(ms, () => { waiting = waiting.filter(x => x !== w); slot.q = q; drawers.set(q, FOUND[q]); note('answer for “' + q + '”: ' + FOUND[q] + ' names'); });
              waiting.push(w);
            };
            const one = Number($('.ra-one').value), two = Number($('.ra-two').value);
            ask('el', one);
            later(400, () => ask('ele', two));
            later(Math.max(one, 400 + two) + 60, () => {
              const shown = how === 'drawer' ? now : slot.q;
              G.put($('.ra-read'), 'The box says “ele”. The list shows the ' + FOUND[shown] + ' names for “' + shown + '”. ' + (shown === now ? 'Right.' : 'Wrong.'));
            });
          });
        },
        read: 'With one slot, the result is wrong only when "el" takes 900 ms and "ele" takes 200 ms. That is why this bug hides on a fast office network. The other two choices are right with all four combinations of times.'
      }
    ],
    mistakes: [
      { wrong: 'I debounce, so answers cannot get mixed up.', right: 'Debounce lowers the number of requests. Two requests with a pause between them can still answer in the wrong order.' },
      { wrong: 'The arrow keys move the focus into the list.', right: 'Then typing stops working. Keep the focus in the input and point with `aria-activedescendant`.' },
      { wrong: 'After a choice I set the text, and the effect does the rest.', right: 'The effect asks for the full name and opens the list again. Ask only while the box is open.' },
      { wrong: 'On blur I close the list after 100 ms, so that the click still works.', right: 'A timer is a guess, and a slow finger loses. Prevent the default action of `mousedown`, and check `relatedTarget`.' },
      { wrong: '"No results" is a row in the list.', right: 'A listbox holds options. Put messages next to it, in an element with `role="status"`.' },
      { wrong: '`catch` shows an error message.', right: 'Cancelling a request also ends in `catch`. Check the signal first, or people see an error after each letter.' },
      { wrong: 'I store failures in the cache, too.', right: 'Then one bad second on the train breaks that word for the whole visit. Keep failures apart, and let them expire.' }
    ],
    say: [
      'I start with the states: idle, loading, found, nothing found and failed. Then I build an input with a fixed list, so that something works after ten minutes.',
      'For the requests I use one effect. It waits 250 milliseconds after the last key, skips texts under two letters, and aborts in the cleanup. I store each answer under its question and render only the one for the present text. So a late answer cannot replace the right one, and going back is instant.',
      'The focus stays in the input. Down and Up move an active index, Enter takes the marked row, Escape closes and then clears. I reset the index on every change of the text.',
      'For screen readers it is the combobox pattern: aria-expanded, aria-controls, aria-autocomplete and aria-activedescendant on the input, a listbox with options, and a status line with the number of results. In a product I would replace my cache with a query library and keep the rest.'
    ],
    follow: [
      ['How would TanStack Query change your code?', 'The hook becomes `useQuery` with the text in the key, `enabled` for the two letters, and a query function that passes the signal to `fetch`. I still debounce the text before it goes into the key. I would also keep the old rows visible while the next ones load, and dim them. The trade-off is one more dependency, which is worth it when more than one place in the app loads data.'],
      ['Should the first row be marked automatically?', 'The pattern allows it and calls it automatic selection. It is quick when the first row is nearly always right, as with countries. With free text it is dangerous: somebody types "tiger", presses Enter, and gets "Garden Tiger". Here I leave the first row unmarked.'],
      ['What do you do with 10,000 countries, streets or names?', 'I do not render them. The server returns at most eight or ten, and the person types one more letter. If a product needs a long list, I render only the visible rows, and set `aria-setsize` and `aria-posinset`, because the screen reader can no longer count.'],
      ['Could you use the `datalist` element instead?', 'For a small fixed list, yes: an `input` with `list` gives suggestions without any script. But browsers draw and filter it in their own ways, you can hardly style it, and I would have to manage a list from a server myself. For this task I build the box and mention `datalist` as the cheap version.'],
      ['How do you show recent searches?', 'When the box is empty and gets the focus, I open the list with a group "Recent". It is a `div` with `role="group"` and a name, inside the listbox. The keys work the same way, because they only count options. Recent searches are private, so I would keep them on the device and offer a way to clear them.']
    ],
    quiz: [
      ['Ruben types "elephant" without a pause. How many requests go out, with and without the 250 ms?', 'One with the pause, seven without it, because the first letter alone is too short.'],
      ['The box says "ele". The answer for "el" arrives now. What changes on the screen?', 'Nothing. It goes into the drawer "el", and the screen shows the drawer "ele".'],
      ['Which element has the DOM focus while the second row is marked?', 'The input. Only `aria-activedescendant` points at the row.'],
      ['No row is marked and Ruben presses Enter. What does the box do?', 'Nothing. The key is left alone, so a form around the box would be sent with the typed text.'],
      ['Why does the effect depend on `known` and not on `answers`?', 'Because an answer to any other question would restart the timer of the present one.'],
      ['A parent writes `load={q => fetch(q)}` in its JSX and renders five times a second. What happens?', 'The function is new each time, so the effect starts again each time. With a pause of 250 ms the request may never leave.'],
      ['The request fails, Ruben types another letter and deletes it again. Is the old error shown for ever?', 'No. The next request clears it, and the question is asked again, because failures are not stored in the drawers.']
    ],
    takeaways: [
      'Name five states before you write code: idle, loading, found, nothing found, failed.',
      'A pause saves requests; it does not put answers in order.',
      'Store each answer under its question, and render only the one for the present text.',
      'Cancel old requests in the cleanup, and do not report a cancelled request as an error.',
      'Keep the focus in the input; move `aria-activedescendant` with the arrows.',
      'Set the marked row back on every change of the text.',
      'Ask only while the box is open, so that a choice does not start a new search.',
      'Prevent the default of `mousedown` on rows and on the retry button.'
    ],
    related: ['custom-hooks-debounce-fetch', 'fix-fetch-race', 'debounce-throttle-full', 'tabs-widget', 'keyboard-navigation-focus'],
    staff: [
      'Put the answer under its question, so that a late one cannot be shown by mistake.',
      'Let a query library own the cache once a second component needs it.',
      'Agree with the server on matching, limits and what may be logged.',
      'Measure the time to the first row and the requests for each choice before you change the pause.'
    ],
    sources: [
      ['W3C ARIA APG: Combobox pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['W3C: WAI-ARIA, combobox role', 'https://w3c.github.io/aria/#combobox'],
      ['MDN: aria-activedescendant', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant'],
      ['MDN: AbortController.abort()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort'],
      ['MDN: KeyboardEvent.isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'],
      ['MDN: Element.scrollIntoView()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView'],
      ['React Docs: Synchronizing with Effects, fetching data', 'https://react.dev/learn/synchronizing-with-effects#fetching-data']
    ],
    portal: {
      good: [
        'States first (idle, loading, found, nothing found, failed); 250 ms pause and two letters at least; each answer stored under its question, abort in the cleanup.',
        'Focus stays in the input: arrows move the active row, Enter chooses, Escape closes; combobox, listbox, option, `aria-activedescendant` and a status line.'
      ],
      code: { lang: 'jsx', tags: ['react', 'async', 'combobox'], src: "const query = open ? clean(text) : '';\nconst items = answers.get(query) ?? [];   // the drawer of the present question\nuseEffect(() => {\n  if (query.length < 2 || known) return;\n  const c = new AbortController();\n  const t = setTimeout(() => ask(query, c.signal), 250);\n  return () => { clearTimeout(t); c.abort(); };\n}, [query, known]);" }
    }
  });
})();
