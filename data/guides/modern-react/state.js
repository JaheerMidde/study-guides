(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the code line on top, the queue in the middle, the screen below.
  const fr = (line, queue, screen, note, k = 'd-dim') => `${T(360, 22, line, 'd-mono d-mid')}
    ${T(16, 70, 'queue', 'd-bold')}${queue.length ? queue.map((q, i) => B(110 + i * 300, 42, 280, 46, 'f-yellow', [q, M])).join('') : B(110, 42, 280, 46, 'f-grey', ['empty', S])}
    ${T(16, 136, 'screen', 'd-bold')}${B(110, 108, 580, 46, screen[1], [screen[0], M])}${T(360, 190, note, k + ' d-mid')}`;

  registerGuide('state', {
    schema: 2,
    id: 'state', track: 'modern-react', order: 1, level: 'Easy',
    title: 'Why did my state not update immediately?',
    concepts: ['react', 'state management', 'rendering', 'useState'],
    verified: '2026-12-24',
    goal: 'A team books an escape room on your website. Somebody presses "Add Priya", the screen shows three players, and the booking that is sent still says two. Nothing is broken in React. You will know why the value in your code is still the old one, what the setter really does, when you need an updater function, how to get the new value when you need it at once, and why a list that you changed yourself stays unchanged on the screen.',
    question: ['Why did my state not update immediately?'],
    ask: [
      'Why does `console.log(players.length)` right after `setPlayers(...)` show the **old** number?',
      'Why does a loop that calls the setter twice add only **one** player?',
      'When do you need an **updater function**, and when is it not enough?',
      'Why does the screen not change after `players.push(...)`?'
    ],
    plain: 'You told React about a new value, and your code still has the old one. When does the new value arrive, and what should you write instead?',
    expects: [
      'That you say state is a **snapshot** for one render, and not only "setState is async".',
      'That you know the setter **asks for a new render** and changes no variable.',
      'That you can tell when `setX(value)` is enough and when you need `setX(old => new)`.',
      'That you handle **async code** that waits and then writes an old value.',
      'That you make **new** objects and arrays, because React compares with `Object.is`.'
    ],
    words: [
      ['Component', 'A JavaScript function that returns what one part of the screen should look like.'],
      ['Render', 'React calls your component function to work out what the screen should show.'],
      ['State', 'Data that React keeps for a component between renders, created with `useState`.'],
      ['Setter', 'The second thing that `useState` gives back, such as `setPlayers`.'],
      ['Snapshot', 'The fixed value of state that one render was given. It never changes inside that render.'],
      ['Event handler', 'A function that runs when something happens, such as a click.'],
      ['Queue', 'The list of requested changes that React keeps until the next render.'],
      ['Batching', 'Collecting several requests and doing one render for all of them.'],
      ['Updater function', 'A function that you give to the setter, such as `list => [...list, "Mei"]`.'],
      ['Mutation', 'Changing an existing object or array in place.'],
      ['Immutable update', 'Making a new object or array with the change in it, and leaving the old one alone.'],
      ['Strict Mode', 'A development helper that runs some of your functions twice to find mistakes.'],
      ['Effect', 'Code that runs after React has rendered, written with `useEffect`. It keeps something outside React in step.'],
      ['Derived value', 'A value that you can calculate from state, so you do not need to store it.']
    ],
    prereqs: [['react-basics', 'components, props, state and events'], ['js-objects-arrays', 'spread, `map` and `filter` make new arrays and objects']],
    analogy: {
      title: 'the printed team sheet',
      paras: [
        'At the escape room the host prints a **team sheet** before each game: Night Owls, two players, Lena and Omar, €36. Priya arrives late. The host writes "add Priya" on a note and gives it to the office. The sheet in the host\'s hand does not change. It still says two players, because it is paper that was printed a minute ago.',
        'The office reads the notes and prints a **new** sheet with three names. In React, one sheet is one render, the note is the call to the setter, and the office is React. The fix for the surprise is simple: do not read the old sheet to learn the new number. Work it out yourself, or write the note so that the office does the sum on the newest sheet.'
      ]
    },
    figures: [
      {
        id: 'sheets', viewBox: '0 0 720 250', title: 'One render, one snapshot',
        desc: 'On the left the first render: players is Lena and Omar, and the click handler of this render sees two players, also after it has called setPlayers. An arrow labelled setPlayers asks for render 2 leads to the right, where the second render has three players and a new click handler that sees three.',
        caption: 'The handler belongs to **the render that created it**, and reads that render\'s values for ever.',
        svg: `${B(16, 24, 300, 46, 'f-blue', ['render 1', 'd-bold'])}${B(16, 84, 300, 46, 'f-grey', ["players = ['Lena', 'Omar']", M])}${B(16, 144, 300, 62, 'f-grey', ['its click handler', 'd-bold'], ['players.length is 2, always', S])}
          ${B(404, 24, 300, 46, 'f-green', ['render 2', 'd-bold'])}${B(404, 84, 300, 46, 'f-grey', ["players = [..., 'Priya']", M])}${B(404, 144, 300, 62, 'f-grey', ['a new click handler', 'd-bold'], ['players.length is 3', S])}
          ${A('M320 47 H398', '-good')}${T(360, 236, 'setPlayers asks React for render 2', 'd-mid d-good')}`
      },
      {
        id: 'queue', viewBox: '0 0 720 266', title: 'Two setter calls in one click',
        desc: 'Two columns. On the left, two values are queued, Lena Omar Kai and then Lena Omar Mei. Each replaces the whole list, so the result is Lena, Omar, Mei. On the right, two functions are queued, add Kai and add Mei. React runs them one after the other on the latest list, so the result is Lena, Omar, Kai, Mei.',
        caption: 'A value says **replace with this**. A function says **change whatever is there now**.',
        svg: `${T(180, 24, 'two values', 'd-bad d-mid d-bold')}${T(540, 24, 'two functions', 'd-good d-mid d-bold')}
          ${B(16, 40, 328, 42, 'f-red', ['[Lena, Omar, Kai]', M])}${B(16, 92, 328, 42, 'f-red', ['[Lena, Omar, Mei]', M])}${B(376, 40, 328, 42, 'f-green', ['list =&gt; [...list, Kai]', M])}${B(376, 92, 328, 42, 'f-green', ['list =&gt; [...list, Mei]', M])}
          ${A('M180 138 V176', '-bad')}${A('M540 138 V176', '-good')}
          ${B(16, 182, 328, 46, 'f-grey', ['Lena, Omar, Mei', M])}${B(376, 182, 328, 46, 'f-grey', ['Lena, Omar, Kai, Mei', M])}${T(180, 252, 'Kai is lost', 'd-bad d-mid')}${T(540, 252, 'both are added', 'd-good d-mid')}`
      },
      {
        id: 'async', viewBox: '0 0 720 272', title: 'Two clicks while the server is busy',
        desc: 'A time line from 0 to 800 milliseconds. At 0 ms the user presses Add Priya and at 200 ms Add Kai. Both save requests take 600 ms. At 600 ms the first answer arrives and writes Lena, Omar, Priya. At 800 ms the second answer arrives and writes Lena, Omar, Kai, which was calculated from the old list, so Priya is gone.',
        caption: 'Drawn to scale. The second answer writes a list that was made **before** Priya was added.',
        svg: `${[0, 200, 400, 600, 800].map(t => { const x = 60 + t * 0.75; return `${L(`M${x} 46 V54`)}${T(x, 36, t + ' ms', 'd-dim d-small d-mid')}`; }).join('')}${L('M60 50 H660')}
          ${B(60, 70, 450, 44, 'f-blue', ['save Priya: 600 ms', 'd-small'])}${B(210, 124, 450, 44, 'f-orange', ['save Kai: 600 ms', 'd-small'])}
          ${L('M510 114 V122', ' d-dash')}${L('M510 170 V190', ' d-dash')}${L('M660 168 V220', ' d-dash')}
          ${T(510, 207, 'Lena, Omar, Priya', 'd-good d-mid d-mono')}${T(660, 238, 'Lena, Omar, Kai', 'd-bad d-end d-mono')}${T(360, 264, 'Priya is saved on the server and gone from the screen', 'd-bad d-mid')}`
      },
      {
        id: 'same', viewBox: '0 0 720 240', title: 'Same array, no new render',
        desc: 'At the top, players.push changes the array A in place and setPlayers gets the same array A. React compares with Object.is, sees the same array, and skips the update. At the bottom, a new array B is made with the spread syntax. It is not the same as A, so React renders.',
        caption: 'React asks "**is it the same thing?**", not "does it look different inside?".',
        svg: `${B(16, 24, 200, 60, 'f-red', ['array A', 'd-bold'], ['Priya pushed in', S])}${A('M220 54 H290', '-bad')}${B(296, 24, 200, 60, 'f-grey', ['setPlayers(A)', M])}${A('M500 54 H550', '-bad')}${B(556, 24, 148, 60, 'f-red', ['no update', 'd-bold'])}
          ${T(360, 112, 'Object.is(A, A) is true', 'd-mono d-mid d-bad')}
          ${B(16, 132, 200, 60, 'f-green', ['array B', 'd-bold'], ['[...A, Priya]', S])}${A('M220 162 H290', '-good')}${B(296, 132, 200, 60, 'f-grey', ['setPlayers(B)', M])}${A('M500 162 H550', '-good')}${B(556, 132, 148, 60, 'f-green', ['render', 'd-bold'])}
          ${T(360, 220, 'Object.is(A, B) is false', 'd-mono d-mid d-good')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 296', title: 'Which tool do you need?',
        desc: 'Four questions with their answers. Is the new value built from the old one, then pass an updater function. Does it not depend on the old one, then pass the value. Is it needed again in this function, then calculate it into a variable first. Can it be worked out from other state, then calculate it during render and do not store it.',
        caption: 'First ask where the new value **comes from**, then pick the line that fits.',
        svg: `${[['built from the old value', 'setPlayers(list =&gt; [...list, x])'], ['does not depend on the old value', "setTeam('Owls')"], ['needed again in this function', 'const next = [...players, x]'], ['can be worked out from state', 'const price = players.length * 18']].map(([a, b], i) => `${B(16, 12 + i * 70, 290, 52, 'f-grey', [a, 'd-small'])}${A(`M310 ${38 + i * 70} H354`, '-good')}${B(360, 12 + i * 70, 344, 52, i === 0 ? 'f-green' : 'f-blue', [b, 'd-mono d-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'loop', viewBox: '0 0 720 204', title: 'The loop, first with values, then with functions',
      desc: 'Seven frames. Frames 1 to 4 use values: two queued lists, each made from Lena and Omar, so the screen ends with Lena, Omar, Mei. Frames 5 to 7 use updater functions: two functions are queued and React applies them one after the other, so the screen ends with Lena, Omar, Kai, Mei.',
      svg: `<g class="step-frame" data-caption="Step 1: the team sheet of render 1 says Lena and Omar. The handler of this render holds players with these two names. Nothing has been asked yet.">${fr('players = [Lena, Omar]', [], ['Lena, Omar', 'f-grey'], 'the user presses "Add friends (broken)"')}</g>
        <g class="step-frame" data-caption="Step 2: first turn of the loop. setPlayers gets a ready-made list, built from the snapshot. React puts it in the queue. L and O stand for Lena and Omar.">${fr('setPlayers([...players, Kai])', ['[L, O, Kai]'], ['Lena, Omar', 'f-grey'], 'the screen has not changed yet')}</g>
        <g class="step-frame" data-caption="Step 3: second turn. players is still Lena and Omar, so the new list is built without Kai. React adds it to the queue.">${fr('setPlayers([...players, Mei])', ['[L, O, Kai]', '[L, O, Mei]'], ['Lena, Omar', 'f-grey'], 'built from the same old list', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the handler ends. React takes the queued values in order and renders once. The second replaces the first, so Kai is lost.">${fr('one render', [], ['Lena, Omar, Mei', 'f-red'], 'two calls, one render, one friend', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the repaired version, again from Lena and Omar. setPlayers gets a function that adds Kai to whatever list it receives. React queues the function.">${fr('setPlayers(list =&gt; [...list, Kai])', ['add Kai'], ['Lena, Omar', 'f-grey'], 'a recipe, not a finished list')}</g>
        <g class="step-frame" data-caption="Step 6: the second turn queues a second function, which adds Mei.">${fr('setPlayers(list =&gt; [...list, Mei])', ['add Kai', 'add Mei'], ['Lena, Omar', 'f-grey'], 'two recipes are waiting')}</g>
        <g class="step-frame" data-caption="Step 7: React gives Lena and Omar to the first function, and its result to the second. The screen shows four names.">${fr('one render', [], ['Lena, Omar, Kai, Mei', 'f-green'], 'each function got the latest list', 'd-good')}</g>`
    }],
    bigPicture: [
      'When something on the screen of a React app changes because of state, React has **called your component again** and compared the new answer with the old one. A state value does not change in the middle of this. It is chosen when your function calls `useState`, and it stays the same to the last line.',
      { figure: 'sheets' },
      'Our example is the booking page of an escape room, The Lighthouse Keeper. A team is at most six players, and one player costs €18. The Night Owls start with two players, Lena and Omar, so the total is €36. You add more people, and the numbers on the screen, in the log and on the server must agree.',
      'People often say "setState is asynchronous". That is close, but it can mislead. The setter returns nothing, so there is nothing useful to `await`, and waiting longer does not change the variable you hold. The better sentence is: **each render has its own values, and the setter asks for a new render**.'
    ],
    stepsIntro: ['We start with the surprise itself and then go through the cases, from a single click to a slow server. The React behaviour described here was tried with React 19.3.1.'],
    steps: [
      {
        title: 'see that state is a snapshot',
        body: [
          'The line `const [players, setPlayers] = useState([\'Lena\', \'Omar\'])` gives you two things. `players` is the value **for this render**. `setPlayers` is the way to ask for a different value next time.',
          'When the component runs, it creates its click handler as a new function. That handler can see `players`, and it sees the value of this render only. In JavaScript terms, it is a closure: it keeps hold of the variables around it.',
          'So inside the handler, `players` is an ordinary `const`. No line of your code can point it at another list, and React does not reach in and do so either.',
          'This has a good side. While the handler runs, nobody swaps the team under your feet. If you worked out the price for two players at the top of the handler, it still belongs to the same list at the bottom.',
          'It also has a surprising side: the handler can still be running long after the render, for example after a timer, and it still sees the old values.'
        ]
      },
      {
        title: 'understand what the setter does',
        body: [
          'Calling `setPlayers(next)` does two things. It notes `next` in React\'s own memory, in a queue for this piece of state, and it asks React to render the component again. It does **not** assign to your variable.',
          'So a log on the next line of the handler shows the old number.',
          'In the first render `players` has two names. The line `setPlayers([...players, \'Priya\'])` asks for three. The next line reads `players`, which still has two, so `console.log(players.length, players.length * 18)` prints `2 36`. A moment later React renders again, and the screen shows three names and €54.',
          'Now imagine that the log is replaced by a request to the server. The server receives a booking for two people and a price of €36, while the screen says three and €54. This is the bug from the start of this guide, and it is easy to miss, because what you see on the screen is right.',
          'When React calls your component again, `useState` returns the new list, and every line of the function, including a new click handler, works with it. The next click uses the new handler.'
        ]
      },
      {
        title: 'get the new value when you need it',
        body: [
          'Often you need the new value at once, to send it, to log it or to check a limit. Do not wait for React. **Calculate it first**, keep it in a variable, and use the same variable for both.',
          'For our booking: `const next = [...players, \'Priya\']; setPlayers(next); sendBooking(next.length * 18);`. Now the server and the screen both get three players and €54. The variable is an ordinary JavaScript value, and you can read it on the next line.',
          'The same pattern checks the limit of six. Calculate `next`, and if `next.length > 6`, show a message and do not call the setter at all. Testing `players.length > 6` after the setter would test the old team.',
          'You do not need to store the price in state. It can always be **worked out** from the players: `const price = players.length * 18;` in the body of the component. It is a derived value, and it cannot disagree with the list.',
          { figure: 'choose' }
        ]
      },
      {
        title: 'use updater functions when the new value needs the old one',
        body: [
          'Two friends, Kai and Mei, join together. A loop calls the setter twice. Step through it:',
          { stepper: 'loop' },
          'Both calls in the first version were made with the same `players`, the snapshot of this render. The second list does not contain Kai, and it replaces the first. The team ends up as Lena, Omar and Mei, three players and €54.',
          'Now give the setter a **function** instead: `setPlayers(list => [...list, name])`. React puts the function in the queue. It runs the queued functions in order, giving each the result of the one before. Kai is added to Lena and Omar, then Mei is added to that. The team has four players, and the price is €72.',
          { figure: 'queue' },
          'The rule: use an updater when the **new value is built from the old one**, and another change may be waiting. "Add an item", "count one more" and "toggle" are of this kind. If the new value has nothing to do with the old one, as when somebody types a new team name, pass the value.',
          'Mixing is allowed. `setPlayers([...players, \'Kai\'])` followed by `setPlayers(list => [...list, \'Mei\'])` gives four names, because the function receives the queued list. The other order gives three: a value replaces whatever was queued before it.',
          { table: { title: 'Starting from Lena and Omar, after one click', head: ['Calls in the handler', 'Result'], rows: [['value Kai, then value Mei', 'Lena, Omar, Mei'], ['function Kai, then function Mei', 'Lena, Omar, Kai, Mei'], ['value Kai, then function Mei', 'Lena, Omar, Kai, Mei'], ['function Kai, then value Mei', 'Lena, Omar, Mei']], note: 'A value replaces; a function builds on what is waiting.' } },
          'An updater is for calculating the next value, and not for other work. Keep it **pure**: take the old value, return the new one, and touch nothing else. Do not call the server from inside it, and do not rely on the moment at which React runs it.'
        ]
      },
      {
        title: 'watch out for code that waits',
        body: [
          'Batching is the reason two calls make one render. React collects the requests and renders after your code has run. Since React 18, when the app is started with `createRoot`, this also works for calls in timers, promises and native event listeners, and not only in React event handlers.',
          'Now suppose that adding a player first saves to the server, and the call takes 600 ms. After `await`, the handler is still the old one. It reads the `players` from the render in which it was created.',
          'If the user presses "Add Priya" and then "Add Kai" 200 ms later, both handlers start with Lena and Omar. The first answer writes Lena, Omar, Priya. The second answer writes Lena, Omar, Kai, and Priya disappears from the screen, although the server saved her.',
          { figure: 'async' },
          'The cure is the updater again: `setPlayers(list => [...list, name])`. It asks React for the newest list at the moment of the change, and not at the moment of the click.',
          'Timers behave in the same way. A `setTimeout` that was started when the team had two players will still say 2 after five seconds, even if three are on the screen. For a counter that ticks, see the guide about a countdown that never goes below 59 (`react/stale-closure-countdown`). If you only need to **read** the newest value in a callback, without a render, a ref is the usual tool, and `react/usestate-vs-useref` explains it.'
        ]
      },
      {
        title: 'replace objects and arrays instead of changing them',
        body: [
          'The lines `players.push(\'Priya\'); setPlayers(players);` look reasonable, and the screen stays the same. React compares the new value with the current one using `Object.is`. You passed **the same array**, so React decides that nothing changed.',
          { figure: 'same' },
          'The array did change, which makes it worse. If another state change causes a render later, Priya appears suddenly, and it looks like a random bug.',
          'So treat everything in state as read-only, and make a new thing for each change.',
          { table: { title: 'Changing state without mutation', head: ['You want to', 'Do not', 'Do'], rows: [['add to an array', '`push`, `unshift`', '`[...list, item]`'], ['remove from an array', '`splice`, `pop`', '`list.filter(...)`'], ['change one item', '`list[i] = x`', '`list.map(...)`'], ['sort', '`list.sort()`', '`[...list].sort()`'], ['change a field', '`booking.team = x`', '`{ ...booking, team: x }`']], note: 'Copy every level on the path to the thing that changes. A spread copies one level only.' } },
          'A spread copies only the outer layer. To give Lena a new hat inside `booking.players`, you need a new `booking`, a new `players` array and a new object for Lena. Omar\'s object can stay the same.',
          'If the copying becomes long, a library such as Immer can help, and for many related changes a reducer keeps the logic in one place. The guide `react/refactor-form-usereducer` shows that.'
        ]
      },
      {
        title: 'know about Strict Mode, flushSync and effects',
        body: [
          'In development, `<StrictMode>` calls some functions **twice**: among them the component body, initialiser functions and updater functions. It uses one result. A pure function gives the same result both times, so nothing changes. A function that changes something outside itself can show its mistake.',
          'This updater is impure: `setPlayers(list => { list.push(name); return [...list]; })`. It pushes into the old array and also copies it. In a test with React 19.3.1, some clicks added the same name twice in development, while the production build always added it once. It did not happen on every click, so a screen that looks right does not prove that code is pure. Write `[...list, name]` and the problem cannot exist. The guide `react/strictmode-double-effects` explains the other half of Strict Mode.',
          'Sometimes you need the new screen before the next line, for example to scroll to the player you just added. `flushSync(() => setPlayers(list => [...list, \'Priya\']))` from `react-dom` renders and updates the page before it returns. Even then, the variable `players` in your handler is still the old one. React\'s documentation calls it a last resort, because it can hurt performance.',
          'A tempting wrong answer is an effect: "when `players` changes, set the price". That stores a value you could calculate, and it renders twice: once with the old price next to the new list, then again with the right one. Calculate it during render. And to react to a click, such as saving the booking, do it in the click handler, where you know what the user did. An effect is for keeping something outside React in step with the screen.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A short order of checks when a value looks old' },
      { ordered: ['Are you reading the variable after the setter, in the same function? Calculate the new value first.', 'Is the same setter called more than once, or after an `await`? Use an updater.', 'Did you change an array or object in place? Make a new one.', 'Is a value stored in state although it can be calculated? Calculate it.', 'Is the code in a timer or listener that was created long ago? Check which render it came from.'] }
    ],
    staffIntro: 'A stronger answer adds four points about design, and not only about the syntax.',
    staffPoints: [
      { title: 'Keep as little state as you can', body: [
        'Every fact that is stored twice can disagree with itself. Store the list of players, and calculate the number, the price and "is the team full" from it.',
        { callout: { kind: 'staff', paras: ['When a bug says "the total is wrong after I remove someone", the first suspect is a second piece of state that should have been calculated.'] } }
      ] },
      { title: 'Choose the owner of the data', body: [
        'The server owns the real booking. The page holds a copy, and the copy can be old. After a slow save, showing the list that the server returns is often safer than building it in the browser.',
        'A data library can keep that copy fresh. For a screen that shows the change before the server answers, see `react/optimistic-add-to-cart-server-actions`.'
      ] },
      { title: 'Handle two requests at once', body: [
        'The updater fixes the lost name, but not every race. Two answers may arrive in the wrong order, and an older one can overwrite a newer choice. Disable the button while saving, or keep a request number and ignore answers that are out of date.',
        { callout: { kind: 'warn', paras: ['A check such as `players.length >= 6` in the browser is a convenience. The server must check the limit too, because two people can take the last place at the same moment.'] } }
      ] },
      { title: 'Know which version you are talking about', body: [
        { callout: { kind: 'version', paras: ['Automatic batching for all updates arrived with React 18 and `createRoot`. Older apps that use `ReactDOM.render` batched only inside React event handlers. The behaviour in this guide was tried with React 19.3.1.'] } },
        'React 19 also added Actions for forms, with a built-in pending state. That is a topic of its own.'
      ] }
    ],
    walks: [
      { label: 'booking.jsx: the log shows the old team', lang: 'jsx',
        code: `// booking.jsx: one player is added, and the log still shows the old team
import { useState } from 'react';

const PRICE = 18; // euros for one player

export default function Booking() {
  const [players, setPlayers] = useState(['Lena', 'Omar']);

  function addPriya() {
    setPlayers([...players, 'Priya']);
    console.log(players.length, players.length * PRICE); // 2 36
  }

  return (
    <>
      <p>{players.join(', ')}: {players.length * PRICE} euros</p>
      <button onClick={addPriya}>Add Priya</button>
    </>
  );
}`,
        notes: [
          'The handler was created in the first render. It sees two players, so it prints `2 36`.',
          'The screen still ends at three players and €54, because the next render uses the queued list.',
          'To send the right number, write `const next = [...players, \'Priya\']` and use `next` for the setter and for the request.'
        ] },
      { label: 'friends.jsx: values against updater functions', lang: 'jsx',
        code: `// friends.jsx: two names are added in one click
import { useState } from 'react';

export default function Friends() {
  const [players, setPlayers] = useState(['Lena', 'Omar']);

  function addBroken() {
    for (const name of ['Kai', 'Mei']) {
      setPlayers([...players, name]); // both start from Lena, Omar
    }
  }

  function addFixed() {
    for (const name of ['Kai', 'Mei']) {
      setPlayers(list => [...list, name]); // starts from the latest list
    }
  }

  return (
    <>
      <p>{players.join(', ')}</p>
      <button onClick={addBroken}>Add friends (broken)</button>
      <button onClick={addFixed}>Add friends</button>
    </>
  );
}`,
        notes: [
          'The first button ends with Lena, Omar and Mei. Both calls started from the same snapshot.',
          'The second button ends with Lena, Omar, Kai and Mei. Each function received the latest list.',
          'The `name` in each function is the one of its own turn of the loop, so each function adds a different friend.'
        ] },
      { label: 'save.jsx: the answer arrives later', lang: 'jsx',
        code: `// save.jsx: the team changes after the server has answered
import { useState } from 'react';

export default function Save({ saveOnServer }) {
  const [players, setPlayers] = useState(['Lena', 'Omar']);
  const [error, setError] = useState('');

  async function add(name) {
    setError('');
    try {
      await saveOnServer(name); // the user can click again while we wait
      setPlayers(list => [...list, name]); // not [...players, name]
    } catch {
      setError('Could not add ' + name + '. Please try again.');
    }
  }

  return (
    <>
      <p>{players.join(', ')}</p>
      <button onClick={() => add('Priya')}>Add Priya</button>
      <button onClick={() => add('Kai')}>Add Kai</button>
      <p role="alert">{error}</p>
    </>
  );
}`,
        notes: [
          '`saveOnServer` is given by the page that uses the component, so this file needs no real server.',
          'With the updater, pressing both buttons at once ends with four names.',
          'A failed save shows a message and changes no player. The list changes only after success.'
        ] },
      { label: 'objects.jsx: copy the path that changes', lang: 'jsx',
        code: `// objects.jsx: change a booking by making new objects, never editing the old
import { useState } from 'react';

const start = {
  team: 'Night Owls',
  players: [{ name: 'Lena', hat: 'red' }, { name: 'Omar', hat: 'blue' }]
};

export default function Objects() {
  const [booking, setBooking] = useState(start);

  const rename = team => setBooking({ ...booking, team });
  const add = name => setBooking(b => ({
    ...b, players: [...b.players, { name, hat: 'green' }]
  }));
  const remove = name => setBooking(b => ({
    ...b, players: b.players.filter(p => p.name !== name)
  }));
  const setHat = (name, hat) => setBooking(b => ({
    ...b, players: b.players.map(p => p.name === name ? { ...p, hat } : p)
  }));

  return (
    <>
      <p>{booking.team}: {booking.players.map(p => p.name + ' (' + p.hat + ')').join(', ')}</p>
      <button onClick={() => rename('Owls')}>Rename</button>
      <button onClick={() => add('Priya')}>Add Priya</button>
      <button onClick={() => remove('Omar')}>Remove Omar</button>
      <button onClick={() => setHat('Lena', 'gold')}>Gold hat for Lena</button>
    </>
  );
}`,
        notes: [
          '`add` and `remove` make new arrays, and `setHat` uses `map` to make a new object for one player only.',
          'Start with Lena and Omar. After Rename, Add Priya, Remove Omar and Gold hat for Lena, the line reads "Owls: Lena (gold), Priya (green)".',
          '`rename` passes a value, because the new name does not depend on the old one. If other changes might be waiting, use an updater there too, since `{ ...booking, team }` copies the old players as well.'
        ] }
    ],
    demos: [
      {
        title: 'What did the handler see?',
        intro: 'Choose what the setter is given, then add one friend or two. The demo imitates the queue of React with a small script.',
        markup: `<div class="demo-controls"><label>Setter gets <select class="st-how"><option value="value">a value</option><option value="updater">an updater function</option></select></label><button type="button" class="st-one">Add Priya</button><button type="button" class="st-two">Add Kai and Mei</button><button type="button" class="st-reset">Start again</button></div>
          <div class="demo-stage"><p>Screen: <strong class="st-screen"></strong></p><p class="st-handler"></p></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-handler{margin:0;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s); let players = ['Lena', 'Omar'];
          const show = () => G.put($('.st-screen'), players.join(', ') + ' (' + players.length * 18 + ' euros)');
          function add(names) {
            const snapshot = players, updater = $('.st-how').value === 'updater';
            if (names.some(n => snapshot.includes(n))) { G.put($('.st-read'), 'Already in the team. Press Start again.'); return; }
            if (snapshot.length + names.length > 6) { G.put($('.st-read'), 'A team has at most 6 players. Press Start again.'); return; }
            const queue = names.map(n => updater ? list => [...list, n] : [...snapshot, n]);
            let next = snapshot;
            queue.forEach(q => { next = typeof q === 'function' ? q(next) : q; });
            players = next; show();
            G.put($('.st-handler'), 'inside the handler, players.length is still ' + snapshot.length);
            const lost = snapshot.length + names.length - next.length;
            G.put($('.st-read'), 'The next render has ' + next.length + ' players, ' + next.length * 18 + ' euros.' + (lost ? ' ' + lost + ' friend was lost.' : ''));
          }
          function reset() { players = ['Lena', 'Omar']; show(); G.put($('.st-handler'), ''); G.put($('.st-read'), 'Two players, 36 euros.'); }
          $('.st-one').addEventListener('click', () => add(['Priya'])); $('.st-two').addEventListener('click', () => add(['Kai', 'Mei']));
          $('.st-reset').addEventListener('click', reset); $('.st-how').addEventListener('change', reset);
          reset();
        },
        read: 'With "a value", "Add Kai and Mei" ends with Lena, Omar and Mei: one friend is lost. With "an updater function" you get all four names and 72 euros. In both settings the line about the handler says 2 after the first press, because the handler holds the old snapshot. "Add Priya" on a fresh team gives three players either way. The demo refuses a name that is already in the team.'
      },
      {
        title: 'Two clicks while saving',
        intro: 'Press "Add Priya" and then "Add Kai" before 600 ms have passed. The wait is real, and no server is used.',
        markup: `<div class="demo-controls"><label>After the wait, use <select class="sv-how"><option value="old">the list from the click</option><option value="latest">the latest list (updater)</option></select></label><button type="button" class="sv-priya">Add Priya</button><button type="button" class="sv-kai">Add Kai</button><button type="button" class="sv-reset">Start again</button></div>
          <div class="demo-stage"><p>Screen: <strong class="sv-screen"></strong></p><p>Saved on the server: <span class="sv-server"></span></p></div><p class="demo-readout sv-read" aria-live="polite"></p>`,
        css: '.sv-screen{font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s); let players, server, asked, timers = [], waiting = 0;
          const show = () => { G.put($('.sv-screen'), players.join(', ')); G.put($('.sv-server'), server.join(', ')); };
          function add(name) {
            if (asked.includes(name)) { G.put($('.sv-read'), name + ' was already added. Press Start again.'); return; }
            const snapshot = players, mode = $('.sv-how').value;
            asked.push(name); waiting++; G.put($('.sv-read'), 'Saving ' + name + '...');
            timers.push(setTimeout(() => {
              waiting--; server = [...server, name];
              players = mode === 'old' ? [...snapshot, name] : [...players, name];
              show();
              const missing = server.filter(n => !players.includes(n));
              G.put($('.sv-read'), waiting ? name + ' is saved. Still saving.' : missing.length ? 'The server has ' + missing.join(' and ') + ', but the screen does not.' : 'Screen and server agree.');
            }, 600));
          }
          function reset() { timers.forEach(clearTimeout); timers = []; waiting = 0; players = ['Lena', 'Omar']; server = ['Lena', 'Omar']; asked = []; show(); G.put($('.sv-read'), 'Nothing is being saved.'); }
          $('.sv-priya').addEventListener('click', () => add('Priya')); $('.sv-kai').addEventListener('click', () => add('Kai'));
          $('.sv-reset').addEventListener('click', reset); $('.sv-how').addEventListener('change', reset);
          reset();
        },
        read: 'With "the list from the click", two quick presses end with Lena, Omar and Kai on the screen, while the server also has Priya. With "the latest list" all four names stay. If you wait for the first save before the second press, both settings work, which is why a slow test by hand does not find this bug.'
      }
    ],
    mistakes: [
      { wrong: 'The setter failed, because the log still shows the old value.', right: 'The setter worked. The log reads this render\'s snapshot. The new value arrives in the next render.' },
      { wrong: 'I will `await setPlayers(...)` and then read the value.', right: 'The setter returns `undefined`, and your variable never changes. Calculate the value first and use that variable.' },
      { wrong: 'Calling the setter three times gives three renders.', right: 'React batches them into one render. With three plain values, only the last one counts.' },
      { wrong: 'I always write `setX(x => ...)`, so I am safe.', right: 'An updater helps when the new value depends on the old one. It does not fix a read of the old variable.' },
      { wrong: '`push` and then `setPlayers(players)` updates the screen.', right: 'It is the same array, so React sees no change. Pass a new array.' },
      { wrong: 'I add a `useEffect` to keep the price in step with the players.', right: 'Calculate the price during render. An effect renders twice and shows a stale price in between.' },
      { wrong: 'My updater added the name twice, so React is broken.', right: 'Strict Mode called an impure updater twice. Make it return a new value without changing anything.' }
    ],
    say: [
      'State in React is a snapshot for one render. When I call the setter I do not change the variable I am holding, I ask React to render again with a new value. That is why a log on the next line shows the old value.',
      'React batches the calls and renders once. If I pass a plain value, each call replaces the queued value, so three calls of count plus one add only one. If I pass a function, each gets the result of the one before.',
      'If I need the new value in the same function, I calculate it into a variable first. After an await, in a timer or in a listener, I use an updater, because my handler still holds an old snapshot.',
      'I never mutate state. React compares with Object.is, so the same array looks unchanged. And I calculate derived values during render instead of syncing them with an effect.'
    ],
    follow: [
      ['Is `setState` really asynchronous?', 'The setter itself runs at once and returns nothing. It records a request, and React renders later, usually very soon. "Asynchronous" suggests that you could wait for it and then read the variable, which does not work. The important idea is that the variable in the current render never changes.'],
      ['When would you reach for `flushSync`?', 'When I need the page to show the change before the next line, for example to scroll to a new row, or for code outside React that reads the page. It can hurt performance, so I first try an effect that runs after the render, or a ref callback.'],
      ['Does batching work inside `setTimeout`?', 'Yes. With `createRoot`, since React 18, updates from timers, promises and native listeners are batched too. Older apps that use `ReactDOM.render` only batched inside React event handlers.'],
      ['What happens if I set the same value again?', 'If `Object.is` says it is identical, React skips rendering the children. It may still call the component itself once before it decides, so your code must not depend on an exact number of renders.'],
      ['Should all of this go into one state object?', 'Group values that change together and keep independent ones separate. When the rules for changing them get long, I move to `useReducer`, which keeps all the changes in one function.']
    ],
    quiz: [
      ['`count` is 0. A handler runs `setCount(count + 1); console.log(count);`. What is logged, and what is on the screen?', 'It logs `0`. After the next render the screen shows 1.'],
      ['`count` is 0. A handler runs `setCount(count + 1)` three times. What is the next value?', '1. All three calls pass the value `0 + 1`.'],
      ['`count` is 0. A handler runs `setCount(c => c + 1)` three times. What is the next value?', '3. Each function gets the result of the one before.'],
      ['The team is Lena and Omar. A handler calls `setPlayers([...players, \'Kai\'])` and then `setPlayers(list => [...list, \'Mei\'])`. Who is in the team?', 'Lena, Omar, Kai and Mei. The function receives the queued list, which already has Kai.'],
      ['After `await save()`, you write `setPlayers([...players, name])`. What can go wrong?', '`players` is from the render in which the handler was created. Changes made during the wait are lost.'],
      ['The handler does `players.push(\'Priya\'); setPlayers(players);`. What does the user see at once?', 'Nothing new, because the same array was passed. Priya may show up later, when something else causes a render.'],
      ['Why not store the price in state and update it in an effect?', 'No need: it can be calculated from the players. Storing it adds a render and a moment in which the two disagree.']
    ],
    takeaways: [
      'State has one fixed value in each render, and your handler sees only that value.',
      'The setter asks for a new render and does not change the variable.',
      'Calculate the new value in a variable when you need it at once.',
      'Use an updater function when the new value is built from the old one.',
      'After a wait, a timer or a slow request, use an updater, because your values are old.',
      'Never change state in place, because React compares with `Object.is`.',
      'Calculate derived values during render, not in an effect.',
      'Strict Mode calls updaters twice in development, so they must be pure.'
    ],
    related: ['what-causes-rerender', 'usestate-vs-useref', 'stale-closure-countdown', 'refactor-form-usereducer', 'rules-of-hooks'],
    staff: [
      'Store as little state as possible and calculate the rest.',
      'Treat the browser copy of server data as possibly old.',
      'Guard slow actions against double clicks and late answers.',
      'Check limits on the server as well as in the browser.'
    ],
    sources: [
      ['React Docs: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React Docs: Queueing a Series of State Updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['React Docs: Updating Objects in State', 'https://react.dev/learn/updating-objects-in-state'],
      ['React Docs: Updating Arrays in State', 'https://react.dev/learn/updating-arrays-in-state'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect']
    ],
    portal: {
      good: [
        'State is a snapshot per render; the setter queues a new render, so the current handler still sees the old value.',
        'Use an updater for changes built on the old value, calculate the new value in a variable when needed now, and never mutate state.'
      ],
      code: { lang: 'jsx', tags: ['react', 'state', 'useState'], src: "setPlayers(list => [...list, 'Kai']);\nsetPlayers(list => [...list, 'Mei']); // both are added" }
    }
  });
})();
