(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what React does, the listeners attached to the page, and the score.
  const fr = (react, rc, count, lc, score, sc) => `${T(120, 28, 'React', 'd-dim d-mid')}${T(360, 28, 'listeners on the page', 'd-dim d-mid')}${T(600, 28, 'score', 'd-dim d-mid')}${B(20, 44, 200, 84, rc, ...react)}${B(260, 44, 200, 84, lc, ...count)}${B(500, 44, 200, 84, sc, [score, 'd-title'])}`;

  registerGuide('strictmode-double-effects', {
    schema: 2,
    id: 'strictmode-double-effects', track: 'react', order: 7, level: 'Easy',
    title: 'Why StrictMode runs effects twice in development, and what it is telling you',
    concepts: ['react', 'hooks', 'debugging', 'strictmode'],
    verified: '2026-12-24',
    goal: 'You write a quiz page. A player presses the buzzer once, and the score goes up by two. You remove `<StrictMode>`, the score is right again, and the bug seems to be gone. It is not. By the end of this guide you will know what StrictMode repeats and what it leaves alone, why one press counted twice, which real situations cause the same bug for your users, and which fix belongs to which kind of code.',
    question: ['Why StrictMode runs effects twice in development, and what it is telling you.'],
    ask: [
      'Why does `useEffect(() => ..., [])` run twice in development in React 18+?',
      'Does `<StrictMode>` double-run effects in **production** builds?',
      'What exact real-world bugs is `<StrictMode>` trying to catch?',
      'What should you do when StrictMode exposes a duplicate `fetch` or duplicate `WebSocket`?'
    ],
    plain: 'While you develop, React deliberately does some things twice. Why would a tool do that on purpose, and what should you change when it causes trouble?',
    expects: [
      'That you say **development only**, straight away and without hesitation.',
      'That you describe the exact order: **setup, cleanup, setup**, and not simply "it runs twice".',
      'That you know it also calls **component functions, updaters and initialisers** a second time.',
      'That you name a situation in which **real users** meet the same bug.',
      'That you choose a fix by asking **what the code does**, and do not reach for a "has run" ref.'
    ],
    words: [
      ['StrictMode', 'A component, `<StrictMode>`, that you wrap around part or all of an app. It switches on extra checks during development and shows nothing on the page.'],
      ['Development build', 'The version of React you use while writing code. It contains warnings and checks, and it is slower.'],
      ['Production build', 'The version your users receive. The checks are not in it.'],
      ['Effect', 'Code passed to `useEffect`, which connects the component to something outside React.'],
      ['Setup and cleanup', 'Setup starts something. Cleanup, the function that setup returns, stops it again.'],
      ['Mount', 'The moment when a component first appears on the page. Unmount is the moment when it is removed.'],
      ['Pure function', 'A function that gives the same result for the same input and changes nothing outside itself.'],
      ['Mutation', 'Changing an existing object or array, as in `teams.push(team)`.'],
      ['Updater function', 'The function form of a setter, as in `setScore(s => s + 1)`.'],
      ['Event listener', 'A function that the browser calls when something happens, such as a key press.'],
      ['Leak', 'Something that goes on running or using memory after nobody needs it.'],
      ['Fast Refresh', 'The feature that updates a running page when you save a file. It runs effects again.'],
      ['`<Activity>`', 'A React component that can hide part of a page and keep its state. Its effects are cleaned up while it is hidden.'],
      ['Idempotent', 'Safe to repeat. Doing it twice leaves the same result as doing it once.']
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['useeffect-deps-cleanup', 'what setup and cleanup are for'], ['what-causes-rerender', 'what a render is']],
    analogy: {
      title: 'the fire drill',
      paras: [
        'A company holds a fire drill on a quiet morning. Everybody leaves the building, and then everybody comes back in and carries on. Nobody believes that there is a fire. The point is to find the locked door **now**, while it is only annoying. If the drill goes well, nobody remembers it an hour later.',
        'StrictMode holds a drill for each new component. It starts the effects, stops them and starts them again. If stopping works, you see nothing unusual. If one door is locked, which means that a cleanup is missing, you end up with two of something. You could cancel all future drills, and the building would feel calmer. The door would still be locked. The useful reaction is to fix the door.'
      ]
    },
    figures: [
      {
        id: 'what', viewBox: '0 0 720 290', title: 'What StrictMode repeats',
        desc: 'Three columns. The first, in orange, lists functions that are called twice: the component body, updater functions, and the functions given to useState and useMemo. The second, in yellow, lists things that are started, stopped and started again: effects and ref callbacks. The third, in grey, lists things that are left alone: event handlers, timers that you started, and everything in the production build.',
        caption: 'React repeats what **must be safe to repeat**. A click is a real event, so its handler runs once.',
        svg: `${T(125, 26, 'called twice', 'd-bold d-mid')}${T(360, 26, 'on, off, on', 'd-bold d-mid')}${T(595, 26, 'left alone', 'd-bold d-mid')}
          ${[['the component body', ''], ['updater functions', 'setN(n =&gt; n + 1)'], ['initialisers', 'useState(() =&gt; …)']].map(([a, b], i) => b ? B(15, 44 + i * 78, 220, 64, 'f-orange', a, [b, 'd-mono d-dim']) : B(15, 44 + i * 78, 220, 64, 'f-orange', a)).join('')}
          ${[['effects', 'setup, cleanup, setup'], ['ref callbacks', 'on first appearance']].map(([a, b], i) => B(250, 44 + i * 78, 220, 64, 'f-yellow', a, [b, S])).join('')}
          ${[['event handlers', 'onClick, onSubmit'], ['your timers', 'one start, one timer'], ['production builds', 'nothing is repeated']].map(([a, b], i) => B(485, 44 + i * 78, 220, 64, 'f-grey', a, [b, S])).join('')}`
      },
      {
        id: 'cycle', viewBox: '0 0 720 260', title: 'The same drill, with and without cleanup',
        desc: 'Two rows of three events. In the top row cleanup exists: setup makes one listener, cleanup brings the count to zero, and setup makes it one again, shown in green. In the bottom row there is no cleanup: setup makes one, the cleanup step does nothing, and the second setup makes two, shown in red.',
        caption: 'With a working cleanup, the drill leaves **exactly one** listener. Two means that nothing took the first one away.',
        svg: `${T(12, 72, 'with', 'd-good')}${T(12, 90, 'cleanup', 'd-good')}${T(12, 192, 'without', 'd-bad')}${T(12, 210, 'cleanup', 'd-bad')}
          ${[['setup', '1 listener', 'f-green'], ['cleanup', '0 listeners', 'f-grey'], ['setup', '1 listener', 'f-green']].map(([a, b, k], i) => `${B(110 + i * 206, 42, 180, 68, k, [a, 'd-bold'], b)}${i < 2 ? A(`M${290 + i * 206} 76 H${310 + i * 206}`) : ''}`).join('')}
          ${L('M12 134 H708')}
          ${[['setup', '1 listener', 'f-yellow'], ['nothing to call', '1 listener', 'f-grey'], ['setup', '2 listeners', 'f-red']].map(([a, b, k], i) => `${B(110 + i * 206, 162, 180, 68, k, [a, 'd-bold'], b)}${i < 2 ? A(`M${290 + i * 206} 196 H${310 + i * 206}`, '-bad') : ''}`).join('')}`
      },
      {
        id: 'impure', viewBox: '0 0 720 270', title: 'Calling a component twice finds hidden changes',
        desc: 'Two rows. In the top row the component pushes a team called Guests into the array from props. After the first call the array has 3 teams and after the second it has 4, with Guests twice, shown in red. In the bottom row the component builds a new array. Both calls return 3 teams, shown in green.',
        caption: 'A pure component gives **the same answer** both times. An impure one leaves a trace, and the second call makes it visible.',
        svg: `${T(12, 28, 'teams.push(guests)', M)}${B(12, 44, 180, 64, 'f-blue', ['teams from props', 'd-bold'], ['2 teams', S])}${A('M192 76 H234', '-bad')}${B(240, 44, 200, 64, 'f-yellow', ['first call', 'd-bold'], ['3 teams', S])}${A('M440 76 H482', '-bad')}${B(488, 44, 220, 64, 'f-red', ['second call', 'd-bold'], ['4 teams, Guests twice', 'd-bad d-small'])}
          ${L('M12 132 H708')}
          ${T(12, 164, '[...teams, guests]', M)}${B(12, 180, 180, 64, 'f-blue', ['teams from props', 'd-bold'], ['2 teams', S])}${A('M192 212 H234', '-good')}${B(240, 180, 200, 64, 'f-green', ['first call', 'd-bold'], ['3 teams', S])}${A('M440 212 H482', '-good')}${B(488, 180, 220, 64, 'f-green', ['second call', 'd-bold'], ['3 teams', S])}`
      },
      {
        id: 'real', viewBox: '0 0 720 270', title: 'Where real users meet the same sequence',
        desc: 'On the left, in yellow, is the StrictMode drill: setup, cleanup, setup within a moment. On the right are three real situations with the same sequence spread over time: leaving a page and coming back, a changed dependency, and a tab hidden and shown again with Activity. All three lead to a box saying that a missing cleanup hurts here too.',
        caption: 'The drill is **not artificial**. It is a normal visit to your page, played very fast.',
        svg: `${B(16, 84, 190, 96, 'f-yellow', ['StrictMode', 'd-bold'], ['setup, cleanup, setup', S], ['in a moment', S])}${T(238, 137, 'is like', 'd-dim d-mid')}
          ${[['leave the page and come back', 'minutes apart'], ['a dependency changes', 'on each change'], ['a tab is hidden and shown', 'with &lt;Activity&gt;']].map(([a, b], i) => `${B(272, 16 + i * 82, 230, 66, 'f-blue', a, [b, S])}`).join('')}
          ${A('M502 49 L556 108', '-bad')}${A('M502 131 H556', '-bad')}${A('M502 213 L556 154', '-bad')}${B(562, 92, 146, 78, 'f-red', ['no cleanup:', 'd-bold'], ['a second copy', 'd-bad d-small'], ['for real users', 'd-bad d-small'])}`
      },
      {
        id: 'fix', viewBox: '0 0 720 330', title: 'Which fix belongs to which code?',
        desc: 'Four rows, each with a kind of code on the left and its fix on the right. A listener, timer or connection needs a cleanup. Loading data needs an ignore flag or an abort. Something the user did, such as buying, belongs in the event handler. Setup for the whole app belongs outside components.',
        caption: 'Ask **what the code does**, and the fix follows. None of the four is "remove StrictMode".',
        svg: `${[['listener, timer, connection', 'keeps running', 'return a cleanup', 'remove, clear, close', 'f-green'], ['loading data', 'answers later', 'ignore or abort the old one', 'or use a query library', 'f-green'], ['something the user did', 'buy, send, delete', 'move it to the event handler', 'it is not an effect', 'f-orange'], ['once for the whole app', 'error reporting', 'move it out of the component', 'to the entry file', 'f-orange']].map(([a, b, c, d, k], i) => `${B(16, 12 + i * 79, 270, 64, 'f-blue', [a, 'd-bold'], [b, S])}${A(`M286 ${44 + i * 79} H404`, '-good')}${B(410, 12 + i * 79, 294, 64, k, [c, 'd-bold'], [d, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'buzzer', viewBox: '0 0 720 160', title: 'How one press became two points',
      desc: 'Seven frames follow a quiz page without a cleanup. The component appears, setup adds a listener, the drill finds no cleanup, setup adds a second listener, one key press calls both, and the score is 2. In the last frame a cleanup exists, one listener is left, and the score is 1.',
      svg: `<g class="step-frame" data-caption="Step 1: the quiz page appears for the first time. React has called the component and updated the page. No listener is attached yet, and the score is 0.">${fr([['mount', 'd-bold']], 'f-blue', [['0', 'd-title']], 'f-grey', '0', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: React runs the effect. Setup calls addEventListener, so the page now has one listener for the buzzer key. It returns nothing.">${fr([['setup', 'd-bold'], ['addEventListener', 'd-mono d-small']], 'f-green', [['1', 'd-title']], 'f-green', '0', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: the drill begins. React wants to stop the effect and looks for the cleanup function. There is none, so nothing is removed.">${fr([['cleanup?', 'd-bold'], ['there is none', 'd-bad d-small']], 'f-red', [['1', 'd-title']], 'f-yellow', '0', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 4: React runs setup again. It adds a new listener beside the old one. Because each run created its own function, the browser treats them as two different listeners.">${fr([['setup', 'd-bold'], ['addEventListener', 'd-mono d-small']], 'f-green', [['2', 'd-title d-bad']], 'f-red', '0', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 5: a player presses the buzzer once. The browser calls both listeners, one after the other.">${fr([['idle', 'd-dim']], 'f-grey', [['2 are called', 'd-bold d-bad'], ['for one key press', S]], 'f-red', '0', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 6: each listener adds one point, so the score is 2. This is the bug that you see. Its cause happened three steps earlier.">${fr([['render', 'd-bold']], 'f-blue', [['2', 'd-title d-bad']], 'f-red', '2', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: the same page with a cleanup that calls removeEventListener. The drill removed the first listener before the second was added. One press gives one point.">${fr([['with a cleanup', 'd-bold']], 'f-green', [['1', 'd-title']], 'f-green', '1', 'f-green')}</g>`
    }],
    bigPicture: [
      'React wants the freedom to call your component again, to throw a render away, and to stop and restart effects. That is only possible if your code does not mind. Unfortunately, code that does mind often looks fine, because on a quiet page everything happens once.',
      'StrictMode makes such code show itself. During development it repeats certain things on purpose. Code that is safe to repeat behaves as before, and code that is not misbehaves immediately, on your own screen.',
      { figure: 'what' }
    ],
    stepsIntro: ['The example is a pub quiz page on `quiz.example`. It lists the teams, listens for the buzzer key, and saves the result at the end of the evening.'],
    steps: [
      {
        title: 'StrictMode only does this while you develop',
        body: [
          'Let us start with the question that matters most to a worried team. Users never see any of this. In a production build, components and effects run as often as they normally would, and `<StrictMode>` does nothing at all.',
          'You can check it yourself. Build the app, open the result and look at the console. The message that came twice in development now comes once.',
          'You also decide where it applies. Most projects wrap the whole app in the entry file. For an old code base you can wrap one part, clean that up, and then move on to the next.'
        ]
      },
      {
        title: 'effects are switched on, off and on again',
        body: [
          '"The effect runs twice" is the usual description, and it leaves out the important part. When a component first appears, React runs setup, then **cleanup**, then setup. It does not call setup twice in a row.',
          { figure: 'cycle' },
          'If your cleanup undoes what setup did, the second setup starts from a clean state and the result is one listener. If the cleanup is missing, the first listener stays, and you have two.',
          'So the drill asks a precise question: "Does stopping this effect really stop it?" That is the only thing it tests. It is also the thing that is nearly always forgotten, because a missing cleanup causes no error.'
        ]
      },
      {
        title: 'follow the double point back to its cause',
        body: [
          'Our quiz page adds a key listener in an effect and returns nothing. Watch what happens during the first second.',
          { stepper: 'buzzer' },
          'Look at the distance between cause and effect. The listener was added twice when the page opened. The score goes wrong when somebody presses a key, perhaps minutes later. Without StrictMode you would search for the error in the scoring code, where everything is fine.',
          'The cleanup has to receive the **same function** that was added. `removeEventListener("keydown", () => buzz())` creates a new function and removes nothing.'
        ]
      },
      {
        title: 'components and updaters are called twice as well',
        body: [
          'StrictMode also calls the component function a second time in each render and uses only one of the results. It does the same with updater functions, with reducers, and with the functions you pass to `useState` and `useMemo`.',
          { figure: 'impure' },
          'These functions are supposed to be pure. A second call then costs a little time in development and changes nothing. If the function pushes into an array from props, the array grows with each call, and you see the guest team twice.',
          'The same happens in an updater. `setTeams(list => { list.push(team); return list; })` changes the old array, and the second call adds the team again. `list => [...list, team]` can be called a hundred times without harm.',
          { callout: { kind: 'tip', paras: ['React DevTools can dim the console messages of the second call. If you see a grey copy of a message, that is why. It does not mean that the component rendered for another reason.'] } }
        ]
      },
      {
        title: 'the same bug reaches real users by another road',
        body: [
          'It is tempting to say: "Users do not have StrictMode, so users do not have this problem." Look at what a user does. They open the quiz, go back to the menu, and open the quiz again. For the component that is setup, removal, setup. Without a cleanup there are now two listeners, in production.',
          { figure: 'real' },
          'After five visits there are five listeners, and each press gives five points. If the page opens a connection each time, the server sees five connections. These bugs are reported as "it gets strange after a while", and they are very hard to repeat.',
          'React itself makes restarts more common. With `<Activity>`, a hidden part of the page keeps its state while its effects are cleaned up, and they are set up again when it is shown.'
        ]
      },
      {
        title: 'choose the fix by asking what the code does',
        body: [
          { figure: 'fix' },
          '**It keeps something running.** Return a cleanup. Every `addEventListener` has its `removeEventListener`, every `setInterval` its `clearInterval`, every `connect` its `close`.',
          '**It loads data.** Two requests in the development tools are normal and harmless, as long as the first answer is ignored or the first request is aborted. Reading twice changes nothing on the server.',
          '**It does something because of the user.** Saving the final result is caused by pressing "Finish". It belongs in that click handler, which runs once. If it is in an effect, StrictMode saves two results, and so does every user who comes back to the page.',
          '**It prepares the whole app.** Error reporting should start once per page load. Put it in the entry file, outside every component.',
          { table: { title: 'Two of something in development', head: ['You see', 'Usual cause', 'Fix'], rows: [['Two points per key press', 'A listener is never removed', '`removeEventListener` in the cleanup'], ['Two rows in the database', 'A write inside an effect', 'Move it to the event handler'], ['Two requests, one cancelled', 'Nothing is wrong', 'Leave it, the cleanup works'], ['A team appears twice', 'The render or an updater changes data', 'Create a new array'], ['Two log lines, one grey', 'The second call of the component', 'Nothing to fix']], note: 'The third and the fifth row are the drill working as intended.' } }
        ]
      },
      {
        title: 'do not hide the drill with a ref',
        body: [
          'A search for this problem quickly finds the following idea: keep a ref called `hasRun`, set it to true in the first setup, and return early in the second. The double run disappears, and the page looks correct.',
          'Think about what is left. If the effect has a cleanup, the sequence is now setup, cleanup and then an early return. The listener has been removed and is never added again, so the buzzer is dead in development. If the effect has no cleanup, the leak is still there and you can no longer see it.',
          { callout: { kind: 'bad', paras: ['A `hasRun` ref tests whether the code ran before. The drill tests whether the code can be **stopped**. Skipping the test does not make the answer yes.'] } },
          'Removing `<StrictMode>` has the same weakness on a larger scale. It switches the test off for every component, including the ones your colleagues will write next year.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When something happens twice' },
      { ordered: ['Build for production and look again. If it still happens twice, StrictMode is not the cause, so check whether the component is on the page two times.', 'Find out what is repeated: a render, an effect or a request.', 'For an effect, name what setup starts, and check that cleanup stops exactly that.', 'For a render or an updater, look for `push`, `sort`, `splice` or an assignment to an existing object.', 'For a write to the server, ask what the user did, and move the code to that handler.', 'Test the fix by leaving the page and coming back, with a production build.'] },
      { callout: { kind: 'version', paras: ['The extra setup and cleanup of effects came with React 18. React 19 changed two details: the second call in a render reuses the results that `useMemo` and `useCallback` stored in the first one, and ref callbacks take part in the drill as well (verify on your React version).'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: the drill protects future React features, a server has to survive repeated writes anyway, a large old code base needs a plan, and the drill does not find everything.',
    staffPoints: [
      { title: 'See it as a contract, not as a debugging tool', body: [
        'React promises to keep your page correct while it pauses, repeats and restarts work. In return, your components must be pure and your effects must be reversible. StrictMode checks your half of the agreement.',
        { callout: { kind: 'staff', paras: ['When someone proposes to remove StrictMode, ask which component fails the drill. The answer is a list of real defects. Fixing three effects is nearly always less work than explaining a leak in production.'] } }
      ] },
      { title: 'Make important writes safe to repeat on the server too', body: [
        'Moving a write into a click handler solves the StrictMode case. Users can still press twice, and a phone can send a request again after a lost connection. The interface cannot rule this out.',
        'For orders and payments, create a unique key for each attempt in the browser and send it along. The server stores the key and answers a repeated request with the first result. Disabling the button is still good for the user, but correctness comes from the server.'
      ] },
      { title: 'Introduce it into an old code base in slices', body: [
        'Wrapping a large old app in `<StrictMode>` on a Friday produces hundreds of odd effects at once, and somebody will switch it off on Monday. Start with one route instead, and choose the one that changes most often. Fix it, keep the wrapper, and take the next.',
        'Put new routes under StrictMode from the first day. Then the unprotected part can only become smaller.'
      ] },
      { title: 'Know what the drill cannot find', body: [
        'It runs when a component first appears. A cleanup that fails only when a dependency changes may pass. A slow leak in a cache does not show at all, and neither does a listener added inside a click handler.',
        { callout: { kind: 'staff', paras: ['Add a test that mounts, unmounts and mounts the component again, and count what is left. For long-running screens, watch memory over a few hours of realistic use. The drill is a cheap first filter, not a proof.'] } }
      ] }
    ],
    walks: [
      { label: 'Buzzer.jsx: a listener that comes off again', lang: 'jsx',
        code: `// Buzzer.jsx: before, two points for each press
useEffect(() => {
  window.addEventListener('keydown', event => {
    if (event.key === 'b') setScore(s => s + 1);
  });
}, []);

// Buzzer.jsx: after, one point in every situation
useEffect(() => {
  function onKeyDown(event) {
    if (event.key === 'b') setScore(s => s + 1);
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, []);`,
        notes: [
          'The first version gives the browser a function without a name. Nobody keeps a reference to it, so nobody can remove it.',
          'The second version names the function. Setup and cleanup use the same `onKeyDown`, because both were created in the same run of the effect.',
          'Both versions have an empty array, and it is correct in both. The array was never the problem.'
        ] },
      { label: 'TeamList.jsx: a render that leaves no trace', lang: 'jsx',
        code: `// TeamList.jsx: before, "Guests" is added on every call
function TeamList({ teams }) {
  teams.push({ id: 'guests', name: 'Guests' });
  teams.sort((a, b) => a.name.localeCompare(b.name));
  return <ul>{teams.map(t => <li key={t.id}>{t.name}</li>)}</ul>;
}

// TeamList.jsx: after, the props are only read
function TeamList({ teams }) {
  const shown = [...teams, { id: 'guests', name: 'Guests' }]
    .sort((a, b) => a.name.localeCompare(b.name));
  return <ul>{shown.map(t => <li key={t.id}>{t.name}</li>)}</ul>;
}`,
        notes: [
          '`push` and `sort` both change the array they are called on. That array belongs to the parent, which does not know that its data has been edited.',
          'In production the first version also fails, only later: every further render adds another "Guests". StrictMode shows it in the first render.',
          'The spread creates a new array, and `sort` then works on that copy. The function can now be called any number of times.'
        ] },
      { label: 'FinishButton.jsx: a write belongs to the click', lang: 'jsx',
        code: `// FinishButton.jsx: before, the effect saves when finished is true
useEffect(() => {
  if (finished) saveResult(quizId, score);
}, [finished, quizId, score]);

// FinishButton.jsx: after, the click saves
function FinishButton({ quizId, score }) {
  const [status, setStatus] = useState('idle');

  async function finish() {
    setStatus('saving');
    try {
      await saveResult(quizId, score);
      setStatus('saved');
    } catch {
      setStatus('failed');
    }
  }
  return (
    <button onClick={finish} disabled={status === 'saving' || status === 'saved'}>
      {status === 'failed' ? 'Try again' : 'Finish'}
    </button>
  );
}`,
        notes: [
          'The effect saves whenever one of its three values changes while `finished` is true. A late correction of the score saves a second result, even without StrictMode.',
          'The handler runs once for each click. StrictMode does not repeat it, because a click is a real event.',
          'The button is disabled during saving, so an impatient second click does nothing. After an error it becomes available again.'
        ] },
      { label: 'main.jsx: once per page load', lang: 'jsx',
        code: `// main.jsx: work for the whole app happens outside components
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { startErrorReporting } from './errors.js';
import { App } from './App.jsx';

startErrorReporting();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);`,
        notes: [
          'A module runs once when the page loads. `startErrorReporting` therefore needs neither an effect nor a ref to protect it.',
          'It also runs before the first render, so an error in that render is reported. An effect would start too late for that.',
          '`<StrictMode>` wraps everything here. You could also place it around a single route while you repair an older app.'
        ] }
    ],
    demos: [
      {
        title: 'Buzzer lab',
        intro: 'The Buzz button has real event listeners. Open the page, press the buzzer once and read the score. Then add the cleanup, or switch StrictMode off and visit the page twice.',
        markup: `<div class="demo-controls"><label><span><input class="sm-strict" type="checkbox" checked> StrictMode (development)</span></label><label><span><input class="sm-clean" type="checkbox"> The effect has a cleanup</span></label></div>
          <div class="demo-controls"><button type="button" class="sm-open">Open the quiz page</button><button type="button" class="sm-leave">Leave the page</button><button type="button" class="sm-reset">Reset</button></div>
          <div class="demo-stage"><p><button type="button" class="sm-buzz">Buzz!</button></p><p>Score: <strong class="sm-score"></strong></p><p>Listeners attached: <strong class="sm-count"></strong></p><ol class="sm-log"></ol></div><p class="demo-readout sm-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), buzz = $('.sm-buzz');
          let score, live = [], cleanup, open, log, before;
          function setup() {
            const onBuzz = () => { score++; };
            buzz.addEventListener('click', onBuzz); live.push(onBuzz); log.push('setup: addEventListener');
            return $('.sm-clean').checked ? () => { buzz.removeEventListener('click', onBuzz); live.splice(live.indexOf(onBuzz), 1); log.push('cleanup: removeEventListener'); } : null;
          }
          const stop = () => { if (cleanup) cleanup(); else log.push('cleanup: there is none'); cleanup = null; };
          function draw(note) {
            G.put($('.sm-score'), score); G.put($('.sm-count'), live.length); G.put($('.sm-log'), log.slice(-6).map(t => G.el('li', {}, t))); $('.sm-log').start = Math.max(1, log.length - 5);
            $('.sm-open').disabled = open; $('.sm-leave').disabled = !open; buzz.disabled = !open; G.put($('.sm-read'), note);
          }
          function mount() {
            open = true; score = 0; log.push('the page opens'); cleanup = setup();
            if ($('.sm-strict').checked) { log.push('StrictMode drill'); stop(); cleanup = setup(); }
            draw(live.length === 1 ? 'One listener is attached. Press the buzzer.' : live.length + ' listeners are attached. Press the buzzer once.');
          }
          // The first listener remembers the score, the last one reports what the press did.
          function first() { before = score; }
          function last() { const n = score - before; draw(n === 1 ? 'One press, one point. Correct.' : 'One press, ' + n + ' points. ' + live.length + ' listeners were called.'); }
          root.addEventListener('click', e => { if (e.target === buzz) first(); }, true);
          root.addEventListener('click', e => { if (e.target === buzz) last(); });
          function reset() { live.forEach(f => buzz.removeEventListener('click', f)); live = []; cleanup = null; open = false; score = 0; log = []; draw('The page is closed. Open it to run the effect.'); }
          $('.sm-open').addEventListener('click', mount);
          $('.sm-leave').addEventListener('click', () => { open = false; log.push('the page closes'); stop(); draw(live.length ? 'The page is gone, and ' + live.length + (live.length === 1 ? ' listener is' : ' listeners are') + ' still attached.' : 'Nothing is left behind.'); });
          $('.sm-reset').addEventListener('click', reset); ['.sm-strict', '.sm-clean'].forEach(s => $(s).addEventListener('change', reset));
          reset();
        },
        read: 'Try StrictMode off and cleanup off, and open the page, leave it and open it again. You get the same two points, this time in the way a real user would.'
      },
      {
        title: 'Call it twice',
        intro: 'These three functions really run in your browser. Each should return the two teams plus "Guests". Call one of them once or twice with the same input, as StrictMode does.',
        markup: `<div class="demo-controls"><label>Function <select class="sp-fn"><option value="push">teams.push(guests); return teams</option><option value="spread">return [...teams, guests]</option><option value="random">return [...teams, guests with a random id]</option></select></label><button type="button" class="sp-once">Call once</button><button type="button" class="sp-twice">Call twice</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Call</th><th scope="col">Returned</th><th scope="col">Props afterwards</th></tr></thead><tbody class="sp-rows"></tbody></table></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fns = {
            push: teams => { teams.push('Guests'); return teams; },
            spread: teams => [...teams, 'Guests'],
            random: teams => [...teams, 'Guests #' + Math.floor(Math.random() * 9000 + 1000)]
          };
          function run(times) {
            const teams = ['Owls', 'Foxes'], f = fns[$('.sp-fn').value], results = [];
            G.put($('.sp-rows'));
            for (let i = 1; i <= times; i++) {
              const text = f(teams).join(', '); results.push(text);
              $('.sp-rows').append(G.el('tr', {}, G.el('th', { scope: 'row' }, i), G.el('td', {}, text), G.el('td', {}, teams.join(', '))));
            }
            const changed = teams.length > 2, same = results.every(r => r === results[0]);
            G.put($('.sp-read'), times === 1 ? 'One call looks fine' + (changed ? ', but look at the props: the function changed them.' : '. Now call it twice.') : same && !changed ? 'Pure: both calls agree and the props are untouched.' : changed ? 'Not pure: the second call started from changed props.' : 'Not pure: the same input gave two different results.');
          }
          $('.sp-once').addEventListener('click', () => run(1)); $('.sp-twice').addEventListener('click', () => run(2)); $('.sp-fn').addEventListener('change', () => run(1));
          run(1);
        },
        read: 'The random version changes nothing outside itself, and it is still not pure. In a real list, a new id on every render would also make React rebuild the row.'
      }
    ],
    mistakes: [
      { wrong: 'My users get double requests because of StrictMode.', right: 'The production build does not repeat anything. If you see doubles there, look for a component that is on the page twice or an effect whose dependency changes.' },
      { wrong: 'I will remove `<StrictMode>`, because it causes the bug.', right: 'It shows the bug. The same double listener appears when a user leaves the page and comes back.' },
      { wrong: '`if (hasRun.current) return;` is the proper fix.', right: 'It skips the test. A page with a cleanup then stops working after the drill, and a page without one still leaks.' },
      { wrong: 'StrictMode only affects `useEffect`.', right: 'It also calls component functions, updaters, reducers and initialisers twice, in order to find code that changes existing data.' },
      { wrong: 'A cancelled request in the network panel means that something is broken.', right: 'It means that your cleanup aborted the first request, as it should. The second one supplies the data.' },
      { wrong: 'The second listener does no harm, since both do the same thing.', right: 'Both run on each event. The user gets two points, two messages or two orders, and one more after every visit.' },
      { wrong: 'The doubles are gone, so the effect is correct.', right: 'Open the page, leave and come back several times in a production build, and count listeners or connections. Add that as a test, so that the next change cannot undo the fix.' }
    ],
    say: [
      'In development, StrictMode runs each new effect as setup, cleanup, setup. It checks that the cleanup really undoes the setup. In production it does nothing, so users never get the extra run.',
      'It also calls component functions, updaters and initialisers twice, to find functions that are not pure. If a component pushes into an array from props, the item appears twice, and I notice it immediately.',
      'The bug it finds is real. If my effect adds a listener and never removes it, a user who leaves the page and returns has two listeners as well. StrictMode only shows it to me earlier.',
      'The fix depends on the code. A listener or a socket needs a cleanup. A fetch needs an abort or an ignore flag, and two requests in development are fine then. A write such as placing an order goes into the click handler, and setup for the whole app goes into the entry file. I do not use a "has run" ref, because it hides the question instead of answering it.'
    ],
    follow: [
      ['How would you prove that a double request comes from StrictMode?', 'I would run the production build and repeat the action. If there is one request, it was the drill. I could also remove the wrapper for a minute on my machine, as an experiment and not as a fix. If the request is still doubled, I look for two copies of the component or for a dependency that is a new object on each render.'],
      ['Two requests in development annoy the team. What can you offer?', 'First the explanation: the second one is harmless if the first is cancelled. A query library also helps, because it shares one request between identical reads that happen close together, so usually only one is sent. That is a good reason among others to use one, but I would not add a library only for a quieter network panel.'],
      ['Why does React not warn about a missing cleanup instead?', 'It cannot know whether one is needed. Setting the page title needs no cleanup, and opening a socket does. Both look the same from outside, as a function that returns nothing. Running the sequence shows the consequence, which works for every kind of effect. The price is that you have to interpret what you see.'],
      ['What about an analytics event that is sent when a page opens?', 'In development it is sent twice, and I would leave it, because development data should not reach the real reports anyway. In production it is sent once per visit, and that is what I want. If each visit must be counted exactly once, I send it from the router or remove duplicates on the server. A ref in the component is the weakest option.'],
      ['Does the double call make development slow?', 'It adds some time, since each component function runs twice, and a heavy calculation is noticeable. That is one reason why I never measure performance in a development build. If a component is unpleasantly slow because of it, it is probably slow in production on a cheap phone too, so I would look at the calculation first.']
    ],
    quiz: [
      ['An effect logs "on" in setup and "off" in cleanup. What does the console show when the component first appears under StrictMode?', '`on`, `off`, `on`. In production it shows only `on`.'],
      ['A component calls `items.reverse()` on its props and renders them. In development the order looks normal. Why is that worrying?', 'It was reversed twice, so the second call cancelled the first. `reverse` changes the array in place. In production it runs once per render, and the order flips with each render. Use `[...items].reverse()`.'],
      ['You add a `hasRun` ref to an effect that opens a socket and closes it in cleanup. What happens in development?', 'The socket opens, the drill closes it, and the second setup returns early. The page has no connection, although the code looks careful.'],
      ['A "Welcome" email is sent from an effect when the profile page opens. How many are sent in production, and what is wrong?', 'One for each visit, so a returning user gets it again. It belongs on the server, at the moment the account is created.'],
      ['`setCart(cart => { cart.items.push(item); return { ...cart }; })` adds the item twice in development. The code does create a new object. Why does it fail?', 'The outer object is new, but `items` is still the old array, and both calls push into it. Use `{ ...cart, items: [...cart.items, item] }`.'],
      ['An interval is started in an effect and cleared in the cleanup. How many intervals are running after the drill?', 'One. The first was cleared before the second was started. That is what a passed drill looks like.'],
      ['A teammate reports that a list renders twice in production. Can StrictMode be the reason?', 'No, it does nothing there. Look for a parent that renders twice, for state set in an effect, or for the list being placed on the page two times.']
    ],
    takeaways: [
      'StrictMode repeats work only in development, and the production build runs everything as often as normal.',
      'For each new component it runs effects as setup, cleanup, setup, which tests whether the cleanup really works.',
      'It calls component functions, updaters and initialisers twice, which reveals code that changes existing data.',
      'A double listener or connection means that a cleanup is missing, and users who leave and return get the same bug.',
      'Loading data twice in development is harmless when the first answer is ignored or aborted.',
      'Writes belong in event handlers, and setup for the whole app belongs in the entry file.',
      'A "has run" ref and removing `<StrictMode>` both hide the test and leave the defect in place.'
    ],
    related: ['useeffect-deps-cleanup', 'fix-fetch-race', 'usestate-vs-useref', 'memory-leak-8hr-retail-session', 'react-19-2-activity-compiler'],
    staff: [
      'StrictMode checks your half of a contract: pure components and effects that can be stopped and started again.',
      'Important writes need a unique key that the server recognises, because users and networks repeat requests too.',
      'Bring StrictMode into an old app route by route, and put all new routes under it from the start.',
      'It tests only the first appearance, so add a mount, unmount, mount test and watch memory on long-running screens.'
    ],
    sources: [
      ['React Docs: StrictMode', 'https://react.dev/reference/react/StrictMode'],
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['React Docs: Keeping Components Pure', 'https://react.dev/learn/keeping-components-pure']
    ],
    portal: {
      good: [
        'Development only: effects run setup, cleanup, setup, and components and updaters are called twice. Production repeats nothing.',
        'Fix the cause: add a cleanup, abort old reads, move writes to handlers. Do not remove `<StrictMode>` or add a "has run" ref.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'debugging'], src: "useEffect(() => {\n  window.addEventListener('keydown', onKeyDown);\n  return () => window.removeEventListener('keydown', onKeyDown); // same function\n}, []);" }
    }
  });
})();
