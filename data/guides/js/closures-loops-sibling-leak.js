(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper: up to five loop environments in a row, with the closures made in them below.
  const ENV = [['setup', 'i = 0'], ['turn 1', 'i = 0'], ['turn 2', 'i = 1'], ['turn 3', 'i = 2'], ['end', 'i = 3']];
  const fr = (envs, closures, note, k = 'd-dim', last = -1) => `${T(360, 22, 'for (let i = 0; i &lt; 3; i++) buttons[i].onclick = () =&gt; show(players[i]);', 'd-mono d-dim d-mid')}
    ${ENV.slice(0, envs).map(([a, b], i) => B(12 + i * 144, 40, 120, 60, i === last ? 'f-red' : i === envs - 1 ? 'f-blue' : 'f-grey', [a, 'd-bold'], [b, M])).join('')}
    ${closures.map(([at, text, c]) => `${B(12 + at * 144, 134, 120, 40, c || 'f-green', [text, R])}${A(`M${72 + at * 144} 134 V106`, '-good')}`).join('')}${T(360, 204, note, k + ' d-mid')}`;

  registerGuide('closures-loops-sibling-leak', {
    schema: 2,
    id: 'closures-loops-sibling-leak', track: 'js', order: 22, level: 'Hard',
    title: 'Closures in loops, per-iteration bindings, and the leak a sibling closure causes',
    concepts: ['javascript', 'closures', 'memory', 'v8'],
    verified: '2026-12-25',
    goal: 'A cricket club\'s live scorecard had two bugs. Every batter button showed "undefined", and the tablet in the pavilion grew slower each over until the page had to be reloaded at tea. Both bugs live in closures. By the end of this guide you will be able to say exactly which binding a closure in a loop sees, predict the odd cases an interviewer likes, explain why a function that is never called can keep megabytes alive, prove it with a heap snapshot, and choose a fix that stays fixed.',
    question: ['Closures in loops, per-iteration bindings, and the leak a sibling closure causes.'],
    ask: [
      'How does `for (let i = 0; …)` give each turn its **own** `i`, and in which order does it happen?',
      'What does a closure see when the loop body **changes `i`**, or when the closure is made in the header?',
      'How can a function that is **never called** keep a large object alive?',
      'How do you **prove** such a leak and fix it so it does not come back?'
    ],
    plain: 'A function remembers the variables around it. In a loop, does it remember the number from its own turn or the last one? And can a forgotten little function keep a whole pile of old data in memory?',
    expects: [
      'That you can describe the **copy-per-turn** order of a `for (let …)` loop.',
      'That you predict the odd cases: a change of `i` in the body, closures in the header, `while` loops.',
      'That you know engines like V8 keep **one context per scope**, shared by every closure made there.',
      'That you prove a leak with a **heap snapshot** and its retainer path, not with a guess.',
      'That you prefer a **structural fix** over sprinkling `= null`.'
    ],
    words: [
      ['Closure', 'A function together with the environment it was created in. It reads variables from that environment for as long as it lives.'],
      ['Binding', 'One name with its value in an environment. Two closures see the same value only if they share the binding.'],
      ['Environment record', 'The table of bindings for one scope. A `for (let …)` loop makes a new one for every turn.'],
      ['Per-iteration binding', 'The fresh copy of a loop\'s `let` variable that each turn of a `for` loop gets.'],
      ['Context', 'V8\'s name for the object that holds the captured variables of one scope. Heap snapshots show it as `system / Context`.'],
      ['Sibling closures', 'Two or more functions created in the same scope. In V8 they share that scope\'s one Context.'],
      ['Captured variable', 'A variable that some inner function reads. Only captured variables go into the Context; the rest can live on the stack.'],
      ['Garbage collector (GC)', 'The part of the engine that frees objects nothing can reach any more.'],
      ['Reachable', 'An object the program could still get to by following references from a root, such as a global variable.'],
      ['Retainer', 'An object that holds a reference to another and so keeps it alive.'],
      ['Retainer path', 'The chain of references from a root to an object. It explains why the object is still in memory.'],
      ['Heap snapshot', 'A picture of every object in memory with its references. Chrome DevTools and Node can take one.'],
      ['Direct `eval`', 'A plain call `eval(code)`. It can read any local variable, so the engine has to keep all of them.'],
      ['Soak test', 'A test that repeats normal use many times and checks that memory does not keep growing.']
    ],
    prereqs: [['closures', 'what a closure is and what it remembers'], ['var-let-const', 'why `var` in a loop shares one variable'], ['memory-leak-8hr-retail-session', 'how to take and compare heap snapshots in a long session']],
    analogy: {
      title: 'the scorer\'s clipboard',
      paras: [
        'Each time a batter walks out, the scorer clips a fresh sheet to a new clipboard and writes the batter\'s number on it. Each clipboard is a turn of the loop, and the batter carries their own. If the club had only one clipboard and kept rubbing out the number, every batter asking "which number am I?" at the end of the innings would get the last one. That is `var`.',
        'The leak is the clipboard\'s back pocket. After each over the scorer writes a new scorecard, and for one quick note tucks the old card into the pocket. The new card is pinned to the noticeboard, and the clipboard is pinned with it, pocket and all. The old card has its own clipboard with an older card in its pocket, and so on back to the first over. Nobody ever reads the pocket. The fix is not to stop using clipboards. It is to **stop tucking the whole old card** in there when a number would do.'
      ]
    },
    figures: [
      {
        id: 'forms', viewBox: '0 0 720 300', title: 'Which value does each closure see?',
        desc: 'A table of eight loop forms, each making three closures that return i. var gives 3 3 3. let gives 0 1 2. let with i++ inside the body gives 1 3 5. A closure made in the initialiser gives 0 0 0. A closure made in the update expression gives 1 2 3. for of with const gives each element. while with a let declared outside gives 3 3 3. forEach gives 0 1 2. Forms that share one binding are red, forms with a binding per turn are green.',
        caption: 'Only a binding **made inside the turn** gives each closure its own value. The header\'s parts each run in a **different** environment.',
        svg: `${T(16, 24, 'loop form', 'd-dim')}${T(560, 24, 'closures see', 'd-dim d-mid')}
          ${[['for (var i = 0; i &lt; 3; i++)', '3 3 3', 'f-red'], ['for (let i = 0; i &lt; 3; i++)', '0 1 2', 'f-green'], ['… { push(() =&gt; i); i++; } (i &lt; 6)', '1 3 5', 'f-yellow'],
             ['for (let i = 0, f = () =&gt; i; …)', '0 0 0', 'f-red'], ['for (let i = 0; i &lt; 3; i++, push(() =&gt; i))', '1 2 3', 'f-yellow'], ['for (const p of players)', 'Asha Ben Cal', 'f-green'],
             ['let i = 0; while (i &lt; 3) { …; i++ }', '3 3 3', 'f-red'], ['[0, 1, 2].forEach(i =&gt; …)', '0 1 2', 'f-green']]
            .map(([f, v, k], i) => `${T(16, 60 + i * 31, f, 'd-mono')}${B(470, 42 + i * 31, 180, 26, k, [v, M])}`).join('')}`
      },
      {
        id: 'context', viewBox: '0 0 720 270', title: 'One call, one Context, two closures',
        desc: 'One call of update for over 12. On the left, two functions made in that call: card 12 share, which lives on, and logChanges, which is gone after the call. Both point to one Context in the middle that holds previous and over. The Context points to card 11 on the right, with its 1 MB of balls. share only reads over, but the Context holds both.',
        caption: '`share()` never mentions `previous`. It keeps card 11 alive anyway, because V8 gives the whole call **one** Context and `logChanges` put `previous` in it.',
        svg: `${B(12, 50, 200, 64, 'f-green', ['card 12 . share()', 'd-bold'], ['lives on the page', S])}${B(12, 160, 200, 64, 'f-grey', ['logChanges', 'd-bold'], ['gone after the call', S])}
          ${B(262, 76, 200, 124, 'f-orange', ['one Context', 'd-bold'], ['for update(12)', S], ['previous', M], ['over = 12', M])}
          ${B(522, 76, 186, 124, 'f-red', ['card 11', 'd-bold'], ['balls: 1 MB', S], ['its own share()', S], ['and Context', S])}
          ${A('M212 86 L254 112', '-good')}${L('M212 190 L254 166', ' d-dash')}${A('M462 138 H514', '-bad')}
          ${T(360, 250, 'share() only reads over, but the Context holds both', 'd-dim d-mid')}`
      },
      {
        id: 'chain', viewBox: '0 0 720 230', title: 'A chain that grows by one card an over',
        desc: 'Top: card 50, card 49, card 48, then dots, then card 1, joined by arrows. The page keeps card 50. Each arrow is card.share, its Context, and previous. Bottom: two bars drawn to the same scale. The leaking version keeps 50 MB after 50 overs. The fixed version keeps 1 MB.',
        caption: 'Measured in Node 24 with a 1 MB stand-in for each card: **50 MB after 50 overs** with the sibling closure, 1 MB with the fix. The bars are to scale.',
        svg: `${T(96, 30, 'the page keeps this one', 'd-dim d-small d-mid')}
          ${[['card 50', 'f-red'], ['card 49', 'f-red'], ['card 48', 'f-red'], ['…', 'f-grey'], ['card 1', 'f-red']].map(([c, k], i) => `${B(12 + i * 142, 40, 96, 48, k, [c, 'd-bold'])}${i < 4 ? A(`M${108 + i * 142} 64 H${148 + i * 142}`, '-bad') : ''}`).join('')}
          ${T(360, 118, 'each arrow: card.share → its Context → previous', 'd-dim d-mid')}
          ${T(12, 160, 'leak', 'd-bold')}<rect class="f-red" x="96" y="144" width="600" height="24" rx="4"/>${T(688, 161, '50 MB', 'd-end d-bold')}
          ${T(12, 202, 'fixed', 'd-bold')}<rect class="f-green" x="96" y="186" width="12" height="24" rx="4"/>${T(118, 203, '1 MB', 'd-bold')}`
      },
      {
        id: 'retainers', viewBox: '0 0 720 250', title: 'What the heap snapshot says',
        desc: 'A retainer path read from the bottom up. card 11 with 1 MB is kept by previous in system / Context, which is kept by context in share(), which is kept by share in card 12, which is kept by card in the module scope. Each row is indented one step further.',
        caption: 'Read the path from the object to a root. The row `previous in system / Context` is the one that proves a **sibling** closure: `share()` itself never names `previous`.',
        svg: `${[['card 11 (1 MB of balls)', 'f-red'], ['previous in system / Context', 'f-orange'], ['context in share()', 'f-blue'], ['share in card 12', 'f-blue'], ['card in the module scope (a root)', 'f-green']]
            .map(([t, k], i) => `${B(12 + i * 48, 16 + i * 46, 330, 34, k, [t, i === 1 || i === 2 ? M : 'd-text'])}${i < 4 ? L(`M${28 + i * 48} ${50 + i * 46} V${67 + i * 46} H${60 + i * 48}`) : ''}`).join('')}
          ${T(556, 37, 'what you ask about', 'd-dim d-small')}${T(556, 83, 'the hidden link', 'd-bad d-small')}${T(556, 129, 'the closure', 'd-dim d-small')}${T(556, 175, 'the live card', 'd-dim d-small')}${T(556, 221, 'why it is reachable', 'd-good d-small')}`
      },
      {
        id: 'fixes', viewBox: '0 0 720 260', title: 'Memory kept after 50 overs, seven versions',
        desc: 'Bar chart, measured in Node 24 with 1 MB per card. sibling closure 50.0 MB. closure only in a branch that never ran 50.0 MB. dead eval 50.0 MB. previous set to null 1.0 MB. copy the over number 1.0 MB. helper function 1.0 MB. shared method 1.0 MB. Bars are to scale.',
        caption: 'Three versions leak the same 50 MB, including a closure that **never ran** and an `eval` that **never ran**. Every fix brings it back to the 1 MB of the card on screen.',
        svg: `${[['sibling closure', 50, 'f-red'], ['closure in unused branch', 50, 'f-red'], ['dead eval', 50, 'f-red'], ['previous = null', 1, 'f-green'], ['copy the over number', 1, 'f-green'], ['helper function', 1, 'f-green'], ['shared method', 1, 'f-green']]
            .map(([t, mb, k], i) => `${T(12, 38 + i * 32, t)}<rect class="${k}" x="210" y="${22 + i * 32}" width="${mb * 9.6}" height="22" rx="4"/>${mb > 10 ? T(682, 38 + i * 32, mb.toFixed(1) + ' MB', 'd-end d-small d-bold') : T(228, 38 + i * 32, mb.toFixed(1) + ' MB', 'd-small d-bold')}`).join('')}
          ${L('M210 16 V244')}${T(210, 256, '0', 'd-dim d-small d-mid')}${T(690, 256, '50 MB', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'copies', viewBox: '0 0 720 214', title: 'Three batter buttons, one turn at a time',
      desc: 'Seven frames. 1: the initialiser runs in its own environment with i equal to 0. 2: before the first test, the loop copies i into a new environment for turn 1. 3: the body makes button 1\'s closure, which points to turn 1. 4: the loop copies i into turn 2, runs i++ there to make 1, and button 2\'s closure points to turn 2. 5: turn 3 has i equal to 2 and button 3\'s closure. 6: the last copy gets i equal to 3, the test fails and the loop ends. 7: the clicks show Asha, Ben and Cal; with var all three would read one i equal to 3 and show undefined.',
      svg: `<g class="step-frame" data-caption="Step 1: let i = 0 runs in an environment of its own. Nothing has been tested and no closure exists yet.">${fr(1, [], 'the initialiser has its own environment')}</g>
        <g class="step-frame" data-caption="Step 2: before the first test, the loop makes a new environment and copies the value of i into it. The test 0 &lt; 3 runs there.">${fr(2, [], 'copy first, then test 0 &lt; 3')}</g>
        <g class="step-frame" data-caption="Step 3: the body runs in turn 1 and makes button 1's click function. The closure points to turn 1's i, which is 0.">${fr(2, [[1, 'button 1']], 'button 1 keeps turn 1')}</g>
        <g class="step-frame" data-caption="Step 4: after the body, the loop copies i into a new environment for turn 2 and runs i++ there. Turn 1 still holds 0, so button 1 is safe. Button 2 points to turn 2.">${fr(3, [[1, 'button 1'], [2, 'button 2']], 'copy, then i++ in the new copy')}</g>
        <g class="step-frame" data-caption="Step 5: the same again for turn 3: copy, i++ makes 2, test, body. Button 3 points to turn 3.">${fr(4, [[1, 'button 1'], [2, 'button 2'], [3, 'button 3']], 'three turns, three bindings')}</g>
        <g class="step-frame" data-caption="Step 6: one more copy, i++ makes 3, and the test 3 &lt; 3 fails. The loop ends. No closure points to this last environment, so it can be freed.">${fr(5, [[1, 'button 1'], [2, 'button 2'], [3, 'button 3']], 'the last copy fails the test', 'd-dim', 4)}</g>
        <g class="step-frame" data-caption="Step 7: Raj clicks the buttons. Each closure reads its own turn: Asha, Ben, Cal. With var there would be one binding, holding 3 by the time anyone clicks, and players[3] does not exist here, so every button would show undefined.">${fr(4, [[1, 'Asha'], [2, 'Ben'], [3, 'Cal']], 'with var: one i = 3, every button shows undefined', 'd-bad')}</g>`
    }],
    bigPicture: [
      'Both bugs come from one fact: a closure does not copy values, it keeps a **binding**, the live slot that holds a value. If two closures share a binding, they share every later change to it. If a closure keeps an environment, it keeps everything in that environment that the engine stored there.',
      { figure: 'context' },
      'The loop bug is about which binding each closure keeps, and the rules come from the language specification. The leak is about what else lives next to that binding, and the rules come from the engine. The language only promises that a closure can read its variables. How an engine stores them is its own choice, and V8\'s choice is the reason the scorecard leaked.'
    ],
    stepsIntro: ['The page is `score.example`, the live scorecard of Hartwell Village Cricket Club. Imogen, the scorer, sends an update after every over; Raj leaves the page open on the pavilion tablet all afternoon. The loop results were run in Node 24.24.0, and the memory figures come from the same Node version (V8 13.6) with a 1 MB stand-in array for each card. V8 is also Chrome\'s engine, but Firefox and Safari were not tested.'],
    steps: [
      {
        title: 'find the two bugs on the scorecard',
        body: [
          'The first bug is visible at once. The page builds eleven batter buttons in a `for (var i = 0; …)` loop. Every button shows "undefined", because all eleven closures share one `i`, which is 11 when anyone clicks, and `players[11]` does not exist. The easy guide on `var`, `let` and `const` covers the basic fix. This guide goes one level down.',
          'The second bug is slow. After each over, `update()` replaces the card on the page and logs what changed. Memory grows by about one card per over. After 50 overs the tab holds 50 cards that nobody can see, and the tablet starts to stutter. The code never stores old cards anywhere. Something holds them anyway.'
        ]
      },
      {
        title: 'read the order of a for (let) loop',
        body: [
          { stepper: 'copies' },
          'The specification describes the loop in a few steps. The initialiser runs in its own environment. Then, **before** the first test, `CreatePerIterationEnvironment` makes a new environment and copies the current value of `i` into it. The test and the body run there. After the body the loop copies again, and only **then** runs `i++`, in the new copy.',
          'That order explains everything else. A closure made in the body keeps that turn\'s binding. Turn 1 never sees the `i++`, because it happened in turn 2\'s copy. And a `const` in a classic `for` header gets no copies at all, which is why `for (const i = 0; i < 3; i++)` throws on its first `i++`.'
        ]
      },
      {
        title: 'predict the cases interviewers like',
        body: [
          { figure: 'forms' },
          'Change `i` inside the body and the closure sees the changed value, because it holds the binding, not a snapshot. The change is also copied into the next turn: `for (let i = 0; i < 6; i++) { push(() => i); i++; }` gives `1 3 5`. A closure made in the initialiser keeps the initialiser\'s environment, so it always sees `0`. A closure made in the update expression sees the **next** turn\'s value, `1 2 3`, because the update runs in the new copy.',
          'Loops without per-turn copies behave like `var`. A `while` loop with `let i` declared outside shares one binding: `3 3 3`. Declare `const n = i` **inside** the body and each turn gets its own. `for…of`, `for…in` and `forEach` make a fresh binding each turn by design.',
          { callout: { kind: 'warn', paras: ['"A closure captures the value at that moment" is wrong in every case above. It captures a binding. Whether that binding is shared or per turn decides what you see.'] } }
        ]
      },
      {
        title: 'know that sibling closures share one Context',
        body: [
          'A variable that no inner function reads can live on the stack and vanish when the call ends. A variable that some inner function reads must outlive the call. V8 puts all such captured variables of a scope into **one** heap object, the Context, and every closure made in that scope points to it.',
          'In `update()`, `logChanges` reads `previous` and `share()` reads `over`. So both go into the same Context, and `share()` points to it. `logChanges` dies after the call; `share()` lives on in the card. The Context lives with `share()`, and `previous` lives with the Context. That is the sibling leak, first described in 2013 in Meteor\'s `replaceThing` example.',
          'The decision is made when the function is **compiled**, not when it runs. In Node 24, a `logChanges` created only inside `if (debug)`, with `debug` false for all 50 overs, still kept all 50 cards. The engine saw a closure that **could** read `previous`, and that was enough.'
        ]
      },
      {
        title: 'follow the chain one card per over',
        body: [
          { figure: 'chain' },
          'One kept card would be a small waste. The real damage is the chain. Card 50 holds `share()`, which holds its Context, which holds card 49 as `previous`. Card 49 holds its own `share()`, its own Context and card 48. Each over adds one link, and the garbage collector cannot free any of them, because the first link hangs from a live variable.',
          'This is why the symptom is "slower every over" and not "slow from the start". In the measured run the growth was exactly one card per update: 50.0 MB after 50 overs, against 1.0 MB for the fixed code. Any memory chart that rises in steps that match a user action deserves a look at what that action creates.'
        ]
      },
      {
        title: 'prove it with a heap snapshot',
        body: [
          { figure: 'retainers' },
          'Do not fix a leak you have only guessed. Take a heap snapshot, play ten overs, take another, and compare them. The guide on the eight-hour retail session shows the three-snapshot method; here we need only what comes next. Select one of the old cards and open its **retainers**. The path ends at a root, and somewhere on it you will see `previous in system / Context`.',
          'That row is the proof. The closure in the row above it is `share()`, which never mentions `previous`. Only a sibling could have put it there. The fourth walk below finds the same thing with a script: in Node 24, every `share()` closure\'s Context listed `previous`. The small number `over` is also in that Context, but the snapshot did not draw it as a separate edge.'
        ]
      },
      {
        title: 'break the chain so it stays broken',
        body: [
          { figure: 'fixes' },
          'Every fix works by making sure no long-lived closure shares a Context with the old card. Setting `previous = null` after use works, but it is fragile: the next person to add a closure below that line brings the leak back. Copying only what is needed, `const previousOver = card ? card.over : null`, keeps a number instead of a card. Moving the logging into a **helper function** gives it a scope of its own. Making `share` a method that reads `this.over` removes the closure from the card entirely.',
          'Prefer the structural fixes, the helper or the shared method, because they still hold after the next edit. And remove any direct `eval` from scopes that create long-lived closures: in Node 24 an `eval` inside a branch that never ran kept all 50 cards, because a direct `eval` could read any local name, so the engine keeps them all.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: why this is an engine choice and not a language rule, where the pattern hides in frameworks, how to stop the leak from returning, and when not to bother.',
    staffPoints: [
      { title: 'This is an engine trade-off, not a language rule', body: [
        'The specification says what a closure can read. It says nothing about memory. One Context per scope is fast to create and simple to look up; tracking exactly which closure needs which variable would cost time on every call. V8 chose speed.',
        { callout: { kind: 'version', paras: ['Every memory number here was measured in Node 24.24.0 with V8 13.6.233. Engines change their optimisations, and Firefox and Safari were not tested. Write code that does not depend on the engine: keep large objects out of scopes that create long-lived closures.'] } }
      ] },
      { title: 'The pattern hides in long-lived callbacks', body: [
        'The shape is always the same: a function that lives long (a listener, a timer, a method stored on an object, a subscription) is created in a scope where something large is also captured by a short-lived function. In React, a handler made during render and stored in a global store or a third-party widget can keep that render\'s props alive.',
        'Review long-lived callbacks with one question: what else is in the scope where this was created? It is a quicker question than reading every heap snapshot.'
      ] },
      { title: 'Make the leak fail a test', body: [
        'A fixed leak returns with the next refactor unless a test watches it. For logic that runs in Node, a soak test can call `update()` a few hundred times, force garbage collection with `--expose-gc`, and fail if the heap grew by more than a few cards. It takes seconds and runs on every merge.',
        'For the page itself, run the same replay in a browser test and compare heap snapshots before and after. Look at counts, such as the number of card objects, rather than exact bytes, which change between runs.'
      ] },
      { title: 'Know when it does not matter', body: [
        'A short-lived page, a closure that holds a few bytes, or a scope that runs once at start-up is not worth restructuring. The fix matters when three things meet: a long-lived closure, a large object in the same scope, and a scope that runs again and again. That is exactly the scorecard: the tablet stays open all afternoon and `update()` runs every over.'
      ] }
    ],
    walks: [
      { label: 'scorecard.js: before, two closure bugs', lang: 'js',
        code: `// scorecard.js (before): Hartwell Village CC live scorecard
const players = ['Asha', 'Ben', 'Cal', 'Dev', 'Eli', 'Femi', 'Gus', 'Hana', 'Ivo', 'Jo', 'Kit'];
const buttons = document.querySelectorAll('.batter');

for (var i = 0; i < players.length; i++) {
  buttons[i].addEventListener('click', () => showBatter(players[i]));
}

let card = null;                          // the scorecard on screen

function update(over, balls) {            // called after every over
  const previous = card;
  const logChanges = () => {
    if (previous) console.debug(\`over \${previous.over} -> \${over}\`);
  };
  logChanges();
  card = {
    over,
    balls,                                // ball-by-ball list, about 1 MB in the story
    share() { return \`Hartwell CC, over \${over}\`; }
  };
  render(card);
}`,
        notes: [
          'All eleven listeners share the one `var i`. When Raj clicks, the loop has finished and `i` is 11, so every button calls `showBatter(undefined)`.',
          '`logChanges` reads `previous`; `share()` reads `over`. Both are created in the same call of `update()`, so in V8 they share one Context holding `previous` and `over`.',
          '`logChanges` is gone after the call, but `share()` stays on the card, and the card stays on the page. So each card keeps the card before it.',
          'Run with stand-ins for the page in Node 24, buttons 1 and 11 both showed `undefined`, and 50 overs kept 50.0 MB.'
        ] },
      { label: 'loops.mjs: which binding each closure keeps', lang: 'js',
        code: `// loops.mjs: three closures per loop form. Run: node loops.mjs
const show = (name, fns) => console.log(name.padEnd(20), fns.map(f => f()).join(' '));
let fns;

fns = []; for (var j = 0; j < 3; j++) fns.push(() => j);                 show('var', fns);
fns = []; for (let i = 0; i < 3; i++) fns.push(() => i);                 show('let', fns);
fns = []; for (let i = 0; i < 6; i++) { fns.push(() => i); i++; }        show('i++ in the body', fns);
fns = []; for (let i = 0, first = () => i; i < 3; i++) fns.push(first);  show('closure in init', fns);
fns = []; for (let i = 0; i < 3; i++, fns.push(() => i)) {}              show('closure in update', fns);
fns = []; for (const p of ['Asha', 'Ben', 'Cal']) fns.push(() => p);     show('for of const', fns);
fns = []; let k = 0; while (k < 3) { fns.push(() => k); k++; }           show('while, outer let', fns);
fns = []; k = 0; while (k < 3) { const n = k; fns.push(() => n); k++; }  show('while, inner const', fns);

// Output in Node 24.24.0:
// var                  3 3 3
// let                  0 1 2
// i++ in the body      1 3 5
// closure in init      0 0 0
// closure in update    1 2 3
// for of const         Asha Ben Cal
// while, outer let     3 3 3
// while, inner const   0 1 2`,
        notes: [
          '`i++ in the body` changes the turn\'s own binding, and the loop copies the changed value into the next turn before its own `i++`. Hence 1, 3, 5.',
          'The initialiser\'s closure keeps the initialiser\'s environment, which no copy ever changes. The update\'s closure lives in the new copy, so it sees the next turn\'s value.',
          'The two `while` lines differ only in where the binding is declared. Inside the body, each turn gets its own.'
        ] },
      { label: 'scorecard.js: after, one binding per turn and no shared Context', lang: 'js',
        code: `// scorecard.js (after)
const players = ['Asha', 'Ben', 'Cal', 'Dev', 'Eli', 'Femi', 'Gus', 'Hana', 'Ivo', 'Jo', 'Kit'];
const buttons = document.querySelectorAll('.batter');

for (let i = 0; i < players.length; i++) {
  buttons[i].addEventListener('click', () => showBatter(players[i]));
}

let card = null;

// A helper has its own scope: nothing it reads is shared with the card.
function logChange(previousOver, over) {
  if (previousOver !== null) console.debug(\`over \${previousOver} -> \${over}\`);
}

// One function for every card, reading the card it is called on.
function shareCard() { return \`Hartwell CC, over \${this.over}\`; }

function update(over, balls) {
  logChange(card ? card.over : null, over);
  card = { over, balls, share: shareCard };
  render(card);
}`,
        notes: [
          '`let i` gives each listener its own binding. Buttons 1 and 11 now show Asha and Kit.',
          '`update()` creates no closure at all now. `logChange` gets the old over as a plain number, and `share` is one function shared by every card, so there is no Context to keep `previous` in.',
          'The old card becomes unreachable the moment `card` points to the new one. Measured the same way as before: 1.0 MB after 50 overs, which is the card on screen.',
          'Either fix alone stops the leak; with both, a later closure in `update()` has nothing large to capture.'
        ] },
      { label: 'find-context.mjs: let a heap snapshot name the hidden link', lang: 'js',
        code: `// find-context.mjs: write a heap snapshot and list what each share() closure keeps.
// Run: node find-context.mjs
import v8 from 'node:v8';
import { readFileSync, unlinkSync } from 'node:fs';

let card = null;
function update(over) {                       // the leaking version, three overs
  const previous = card;
  const logChanges = () => previous && previous.over;
  card = { over, balls: new Array(1000).fill(0), share() { return 'over ' + over; } };
}
for (let over = 1; over <= 3; over++) update(over);

const file = v8.writeHeapSnapshot();
const { snapshot: { meta }, nodes, edges, strings } = JSON.parse(readFileSync(file, 'utf8'));
unlinkSync(file);

const NF = meta.node_fields, EF = meta.edge_fields, N = NF.length, E = EF.length;
const nodeType = meta.node_types[0], edgeType = meta.edge_types[0];
const first = [];                             // index of each node's first edge
for (let i = 0, e = 0; i < nodes.length / N; i++) { first[i] = e; e += nodes[i * N + NF.indexOf('edge_count')] * E; }
const name = i => strings[nodes[i * N + NF.indexOf('name')]];
const type = i => nodeType[nodes[i * N + NF.indexOf('type')]];
function edgesOf(i) {
  const list = [];
  for (let k = 0; k < nodes[i * N + NF.indexOf('edge_count')]; k++) {
    const e = first[i] + k * E, t = edgeType[edges[e + EF.indexOf('type')]];
    const label = edges[e + EF.indexOf('name_or_index')];
    list.push({ t, label: t === 'element' || t === 'hidden' ? label : strings[label], to: edges[e + EF.indexOf('to_node')] / N });
  }
  return list;
}

for (let i = 0; i < nodes.length / N; i++) {
  if (type(i) !== 'closure' || name(i) !== 'share') continue;
  const ctx = edgesOf(i).find(e => e.label === 'context');
  const kept = edgesOf(ctx.to).filter(e => e.t === 'context').map(e => e.label);
  console.log(\`share() -> \${name(ctx.to)} keeps: \${kept.join(', ')}\`);
}

// Output in Node 24.24.0:
// share() -> system / Context keeps: previous
// share() -> system / Context keeps: previous
// share() -> system / Context keeps: previous`,
        notes: [
          'A heap snapshot is JSON: flat arrays of nodes and edges, described by `meta`. DevTools reads the same format, so the names match its Retainers panel.',
          'The script finds every closure named `share`, follows its `context` edge, and lists the variables of type `context` in that object.',
          'Each of the three cards\' `share()` keeps `previous`, which `share()` never reads. That is the sibling closure, named by the engine itself.',
          'In a test, a script like this checks the cause, not just the total size.'
        ] }
    ],
    demos: [
      {
        title: 'What does each button remember?',
        intro: 'Choose a loop form. The demo really runs that loop in your browser, makes three closures, and lets you call them later, as a click would.',
        markup: `<div class="demo-controls"><label>Loop form <select class="cl-form"></select></label><button type="button" class="cl-b" data-n="0">Button 1</button><button type="button" class="cl-b" data-n="1">Button 2</button><button type="button" class="cl-b" data-n="2">Button 3</button></div>
          <div class="demo-stage"><p><code class="cl-code"></code></p><p>Clicks so far: <strong class="cl-log"></strong></p></div><p class="demo-readout cl-read" aria-live="polite"></p>`,
        css: '.cl-log{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s), players = ['Asha', 'Ben', 'Cal'];
          const forms = [
            ['var', 'for (var i = 0; i < 3; i++) fns.push(() => i);', () => { const f = []; for (var i = 0; i < 3; i++) f.push(() => i); return f; }, 'One var binding for the whole loop. It holds 3 when you click, and there is no player 3.'],
            ['let', 'for (let i = 0; i < 3; i++) fns.push(() => i);', () => { const f = []; for (let i = 0; i < 3; i++) f.push(() => i); return f; }, 'Each turn copies i into a new binding, so each closure keeps its own number.'],
            ['let, i++ in the body', 'for (let i = 0; i < 6; i++) { fns.push(() => i); i++; }', () => { const f = []; for (let i = 0; i < 6; i++) { f.push(() => i); i++; } return f; }, 'The closure holds the binding, so it sees the change made after it was created.'],
            ['closure in the initialiser', 'for (let i = 0, first = () => i; i < 3; i++) fns.push(first);', () => { const f = []; for (let i = 0, first = () => i; i < 3; i++) f.push(first); return f; }, 'The initialiser has its own environment, which no turn ever changes.'],
            ['closure in the update', 'for (let i = 0; i < 3; i++, fns.push(() => i)) {}', () => { const f = []; for (let i = 0; i < 3; i++, f.push(() => i)) {} return f; }, 'The update runs in the next turn\'s copy, so each closure sees one more.'],
            ['while, let outside', 'let i = 0; while (i < 3) { fns.push(() => i); i++; }', () => { const f = []; let i = 0; while (i < 3) { f.push(() => i); i++; } return f; }, 'A while loop makes no copies. One binding, like var.'],
            ['while, const inside', 'let i = 0; while (i < 3) { const n = i; fns.push(() => n); i++; }', () => { const f = []; let i = 0; while (i < 3) { const n = i; f.push(() => n); i++; } return f; }, 'The body is a block, so each turn gets its own n.'],
            ['forEach', '[0, 1, 2].forEach(i => fns.push(() => i));', () => { const f = []; [0, 1, 2].forEach(i => f.push(() => i)); return f; }, 'Each call of the arrow function is a new scope with its own i.']
          ];
          let fns, log;
          G.put($('.cl-form'), forms.map((f, i) => G.el('option', { value: String(i) }, f[0])));
          function load() { const f = forms[Number($('.cl-form').value)]; fns = f[2](); log = []; G.put($('.cl-code'), f[1]); G.put($('.cl-log'), 'none'); G.put($('.cl-read'), 'The loop has finished. Click the buttons to call the three closures.'); }
          root.querySelectorAll('.cl-b').forEach(b => b.addEventListener('click', () => {
            const n = Number(b.dataset.n), v = fns[n](), who = players[v];
            log.push(String(v)); G.put($('.cl-log'), log.join(' '));
            G.put($('.cl-read'), 'Button ' + (n + 1) + ' read i = ' + v + ', so it shows ' + (who === undefined ? 'undefined' : who) + '. ' + forms[Number($('.cl-form').value)][3]);
          }));
          $('.cl-form').addEventListener('change', load);
          load();
        },
        read: 'Try var first: all three show undefined. Then the two header cases. They are the ones people get wrong, because the initialiser and the update each run in a different environment from the body.'
      },
      {
        title: 'The pavilion tablet after lunch',
        intro: 'A model of the measured run. Each card is 1 MB. Choose a version of `update()` and play overs; the demo counts which cards are still reachable and shows the retainer path of the oldest one.',
        markup: `<div class="demo-controls"><label>Version <select class="lk-v"><option value="leak">sibling closure (before)</option><option value="branch">closure only in an if that never runs</option><option value="eval">eval in a branch that never runs</option><option value="null">set previous to null after use</option><option value="number">copy the over number only</option><option value="helper">helper function and shared method</option></select></label><button type="button" class="lk-1">Play 1 over</button><button type="button" class="lk-10">Play 10 overs</button><button type="button" class="lk-r">New match</button></div>
          <div class="demo-stage"><p>Overs: <strong class="lk-o"></strong>. Cards in memory: <strong class="lk-c"></strong>, about <strong class="lk-mb"></strong>.</p><div class="lk-track"><div class="lk-bar"></div></div><p class="lk-path"></p></div><p class="demo-readout lk-read" aria-live="polite"></p>`,
        css: '.lk-track{height:14px;border:1px solid #333d54;border-radius:7px;overflow:hidden;margin:6px 0}.lk-bar{height:100%;width:0;background:#f87171}.lk-bar.is-ok{background:#4ade80}.lk-path{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88rem}:root[data-theme="light"] .lk-track{border-color:#d8dee9}:root[data-theme="light"] .lk-bar{background:#b91c1c}:root[data-theme="light"] .lk-bar.is-ok{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const leaks = { leak: true, branch: true, eval: true, null: false, number: false, helper: false };
          const why = {
            leak: 'logChanges put previous into the Context that share() keeps.',
            branch: 'The closure never ran, but it exists in the source, so previous still goes into the Context.',
            eval: 'A direct eval could read any local name, so the engine keeps them all.',
            null: 'previous is cleared after use, so the Context holds nothing large. Fragile if someone adds a closure later.',
            number: 'The Context holds a number, not a card.',
            helper: 'update() makes no closure at all, so there is no Context to hold anything.'
          };
          let overs = 0;
          function draw(msg) {
            const v = $('.lk-v').value, kept = overs === 0 ? 0 : leaks[v] ? overs : 1;
            G.put($('.lk-o'), String(overs)); G.put($('.lk-c'), String(kept)); G.put($('.lk-mb'), kept + ' MB');
            const bar = $('.lk-bar'); bar.style.width = Math.min(100, kept * 2) + '%'; bar.classList.toggle('is-ok', !leaks[v]);
            G.put($('.lk-path'), leaks[v] && overs > 1 ? 'card 1 ← previous in system / Context ← context in share() ← share in card 2 … ← card ' + overs + ' ← card (root)' : overs ? 'only card ' + overs + ', kept by the variable card' : '');
            G.put($('.lk-read'), msg || why[v]);
          }
          const play = n => { overs = Math.min(50, overs + n); draw(overs === 50 ? 'Innings over. ' + why[$('.lk-v').value] : null); };
          $('.lk-1').addEventListener('click', () => play(1)); $('.lk-10').addEventListener('click', () => play(10));
          $('.lk-r').addEventListener('click', () => { overs = 0; draw('New match: nothing in memory yet.'); });
          $('.lk-v').addEventListener('change', () => { overs = 0; draw('New version, new match. ' + why[$('.lk-v').value]); });
          draw('Choose a version and play some overs.');
        },
        read: 'Play 50 overs with each version. The first three reach the 50 MB measured in Node; the last three stay at 1 MB. The numbers are the measured ones; the demo itself only counts cards.'
      }
    ],
    mistakes: [
      { wrong: 'A closure takes a copy of the variable\'s value when it is created.', right: 'It keeps the binding. Change the binding later and the closure sees the change; share the binding and closures share every change.' },
      { wrong: '`for (let …)` copies `i` at the start of each turn, then runs `i++`.', right: 'It copies after the body and runs `i++` in the new copy. That is why a closure made in the update expression sees the next turn\'s value.' },
      { wrong: 'A function that is never called costs nothing.', right: 'If it reads a variable, that variable goes into the shared Context, and any long-lived sibling keeps it alive.' },
      { wrong: 'The closure is inside `if (debug)` and debug is off, so it cannot matter.', right: 'Context layout is decided when the function is compiled. In Node 24 that unused branch kept all 50 cards.' },
      { wrong: 'Setting `previous = null` fixed it, so we are done.', right: 'It works until someone adds a closure below that line. Prefer a helper function or a shared method, and add a soak test.' },
      { wrong: 'The heap is high, so it is a leak.', right: 'High is not growing. Compare snapshots taken after the same actions and look for counts that rise with each repetition.' },
      { wrong: 'All engines keep exactly what each closure reads.', right: 'The language promises nothing about memory. V8 keeps one Context per scope; check your engine, and write code that does not depend on it.' }
    ],
    say: [
      'In a for loop with let, each turn gets its own binding. The loop copies i into a new environment before the first test and again after each body, and it runs i++ in the new copy. A closure keeps the binding, not a value, so a closure made in the body sees its own turn, one made in the initialiser always sees the starting value, and one made in the update sees the next turn. while loops and var share one binding.',
      'The leak comes from how V8 stores captured variables. Every variable that any inner function reads goes into one Context object per scope, and every closure made in that scope keeps the whole Context. So a short-lived function that reads the previous card, next to a long-lived share method, makes each card keep the card before it, and the chain grows one card per update.',
      'I prove it with heap snapshots: compare two after repeating the action, open the retainers of an old card, and look for previous in system / Context under a closure that never names it.',
      'I fix it structurally: move the short-lived work into a helper function, keep only the number I need, or make the long-lived function a shared method, and I add a soak test so a later closure cannot bring it back.'
    ],
    follow: [
      ['Does every engine share one Context between sibling closures?', 'The specification does not say; it only defines what a closure can read. V8 does share, as the Node 24 runs here show. I would not depend on other engines doing better, and the fixes cost nothing in any engine, so I write the code as if they all share.'],
      ['Why not let the engine work out which closure needs which variable?', 'It could, but it would need one environment object per closure or per group of variables, created and filled on every call. That costs time and memory on the common path to save memory on a rare one. One Context per scope is a reasonable engine trade-off; the cost lands on code that mixes long-lived callbacks with large data.'],
      ['How would you find this leak in a production app you do not know?', 'Reproduce the user action many times, then compare two heap snapshots for object counts that grow with each repetition. Pick one old instance and read its retainer path to a root. A `system / Context` row under a closure that does not name the variable points straight at a sibling.'],
      ['Is `setTimeout(log, 0, i)` a fix for the `var` loop?', 'Yes, because extra arguments to `setTimeout` are passed by value when the timer is created, so each call receives the number of its own turn. It works only where the API passes arguments; for event listeners `let` or a `forEach` is clearer.'],
      ['Does `const` in a `for` header give per-turn bindings?', 'In `for…of` and `for…in`, yes: each element gets a fresh `const`. In a classic three-part `for`, a `const` gets no copies, and the first `i++` throws a `TypeError` because it assigns to a constant.']
    ],
    quiz: [
      ['`for (let i = 0; i < 3; i++) setTimeout(() => log(i));` What is logged?', '`0 1 2`. Each turn has its own binding, and each timer\'s closure keeps one.'],
      ['`for (let i = 0; i < 6; i++) { fns.push(() => i); i++; }` What do the closures return?', '`1 3 5`. Each closure holds its turn\'s binding, which the body changed, and the change is copied into the next turn.'],
      ['`for (let i = 0, f = () => i; i < 3; i++) list.push(f);` What does each `f()` return?', '`0`. The initialiser\'s environment is never changed by the per-turn copies.'],
      ['`let i = 0; while (i < 3) { fns.push(() => i); i++; }` What do the closures return?', '`3 3 3`. A `while` loop makes no per-turn copies, so all closures share the outer `i`.'],
      ['`update()` creates `log = () => old` and returns `{ tick() { return n; } }`, which is kept for hours. Is `old` kept?', 'Yes, in V8. Both closures share the call\'s Context, and `log` put `old` in it.'],
      ['The closure that reads `old` is inside `if (false)`. Is `old` still kept?', 'Yes, in Node 24. The Context layout is decided at compile time from what any inner function could read.'],
      ['What row in a retainer path points to a sibling closure?', 'A `system / Context` row holding the large object, under a closure that never names that variable.']
    ],
    takeaways: [
      'A closure keeps a binding, not a value.',
      '`for (let …)` copies `i` before the first test and after each body, and runs `i++` in the new copy.',
      'Closures in the initialiser see the start value; closures in the update see the next turn.',
      '`var`, and `while` with an outer `let`, share one binding; a `const` declared in the body does not.',
      'V8 keeps one Context per scope, shared by every closure made there.',
      'A closure that is never called, or a direct `eval` that never runs, still puts variables into that Context.',
      'Prove a leak with a retainer path; look for `system / Context` under a closure that does not name the variable.',
      'Fix structurally with a helper function or a shared method, and keep it fixed with a soak test.'
    ],
    related: ['find-memory-leak', 'execution-context-tdz', 'stale-closure-countdown', 'catalog-5000-dom-gpu-heap', 'this-rules'],
    staff: [
      'Treat one Context per scope as an engine trade-off, measured in your engine, not a language guarantee.',
      'Review long-lived callbacks by asking what else lives in the scope where they were made.',
      'Add a soak test that repeats the action and fails on heap growth or object counts.',
      'Restructure only where a long-lived closure, large data and a repeating scope meet.'
    ],
    sources: [
      ['ECMAScript specification: ForBodyEvaluation', 'https://tc39.es/ecma262/#sec-forbodyevaluation'],
      ['ECMAScript specification: CreatePerIterationEnvironment', 'https://tc39.es/ecma262/#sec-createperiterationenvironment'],
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures'],
      ['MDN: for statement (lexical declarations in the initialisation block)', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for'],
      ['Meteor blog: An interesting kind of JavaScript memory leak', 'https://blog.meteor.com/an-interesting-kind-of-javascript-memory-leak-8b47d2e7f156'],
      ['Chrome DevTools: Record heap snapshots', 'https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots'],
      ['Node.js docs: v8.writeHeapSnapshot', 'https://nodejs.org/api/v8.html#v8writeheapsnapshotfilenameoptions']
    ],
    portal: {
      good: [
        '`for (let …)` copies `i` into a new environment before the first test and after each body, then runs `i++` in the copy; a closure keeps a binding, not a value.',
        'V8 keeps one Context per scope, so a long-lived closure keeps everything any sibling captured; prove it with a retainer path and fix it with a helper or a shared method.'
      ],
      code: { lang: 'js', tags: ['javascript', 'closures', 'memory', 'v8'], src: "function update(over, balls) {\n  logChange(card ? card.over : null, over); // helper: own scope\n  card = { over, balls, share: shareCard }; // no closure, no shared Context\n}" }
    }
  });
})();
