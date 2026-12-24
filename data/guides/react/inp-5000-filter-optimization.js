(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: waiting, working and drawing as one bar, with the 200 ms limit. 1 ms is 1 unit wide.
  const fr = (a, b, c, later, note, k = 'd-dim') => {
    const sum = a + b + c, X = 40;
    return `${T(X, 30, sum + ' ms until the letter is visible', (sum <= 200 ? 'd-good' : 'd-bad') + ' d-bold')}<rect class="f-yellow" x="${X}" y="44" width="${a}" height="50"/><rect class="f-red" x="${X + a}" y="44" width="${b}" height="50"/><rect class="f-purple" x="${X + a + b}" y="44" width="${c}" height="50"/>
      ${L('M240 36 V108', ' d-dash')}${T(246, 112, 'limit: 200 ms', S)}${later ? `<rect class="f-blue" x="${X + sum + 14}" y="52" width="${later[0]}" height="34" rx="4"/>${T(X + sum + 26 + later[0], 75, later[1], S)}` : ''}
      <rect class="f-yellow" x="40" y="130" width="14" height="14"/>${T(62, 142, 'waiting ' + a, S)}<rect class="f-red" x="170" y="130" width="14" height="14"/>${T(192, 142, 'working ' + b, S)}<rect class="f-purple" x="310" y="130" width="14" height="14"/>${T(332, 142, 'drawing ' + c, S)}${T(360, 176, note, k + ' d-mid')}`;
  };

  registerGuide('inp-5000-filter-optimization', {
    schema: 2,
    id: 'inp-5000-filter-optimization', track: 'react', order: 24, level: 'Hard',
    title: 'Bring INP on a 5,000-product filter from 620 ms to under 200 ms',
    concepts: ['react', 'performance', 'inp', 'concurrency'],
    verified: '2026-12-24',
    goal: 'A shop for board games has a search box above 5,000 games. On a middle-class phone, a typed letter appears after 620 milliseconds. The team has already added a debounce, and the complaints continue. By the end of this guide you will be able to split the 620 milliseconds into three parts, decide which part to attack first, shrink the work itself, and use `useDeferredValue` in the one way in which it really helps.',
    question: ['Bring INP on a 5,000-product filter from 620 ms to under 200 ms.'],
    ask: [
      'Why does **debouncing alone** often fail to fix a `620 ms` INP on a 5,000-product filter?',
      'Break the `620 ms` down into **input delay**, **processing duration** and **presentation delay**.',
      'How do **`useTransition`** and **`useDeferredValue`** keep typing quick while 5,000 items are filtered?',
      'Which changes to the data, to React and to the DOM shrink the work itself?'
    ],
    plain: 'Somebody types a letter, and the page freezes for more than half a second before the letter appears. Where does the time go, and how do you get it below a fifth of a second?',
    expects: [
      'That you **split** the number before you repair anything.',
      'That you know that INP ends with the next **picture**, not with your last line of code.',
      'That you make the work **smaller** first, and move it afterwards.',
      'That you know that `useDeferredValue` does nothing without `memo`.',
      'That you check the result with **real users**, at the 75th percentile.'
    ],
    words: [
      ['INP', 'Interaction to Next Paint. How long a page needs to show a reaction to a click, a tap or a key.'],
      ['Input delay', 'The time from the key press until your code starts. Usually something else is still running.'],
      ['Processing duration', 'The time in which the event handlers run. React\'s render for this event is included.'],
      ['Presentation delay', 'The time from the end of your code to the new picture: styles, layout, and painting.'],
      ['75th percentile', 'The value that three quarters of all visits stay below or reach.'],
      ['Main thread', 'The one worker of the page. It runs your code and also prepares the picture.'],
      ['Long task', 'A piece of work of more than 50 ms without a break.'],
      ['Debounce', 'Start only when nothing new has come for a certain time.'],
      ['Urgent update', 'A change that must be visible at once, such as the letter in the box.'],
      ['Transition', 'A change that React may prepare in the background and interrupt.'],
      ['`useDeferredValue`', 'A hook that gives you the old value at first and renders again with the new one in the background.'],
      ['Search text', 'One prepared string per product, in small letters and without accents.'],
      ['Field data', 'Measurements from real visitors.'],
      ['Long animation frame', 'A report by the browser about a frame of more than 50 ms, with the scripts that caused it.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what INP is and how it is measured'], ['react-profiler-slow-device-list', 'finding out where React spends its time'], ['memo-usememo-usecallback', 'why `memo` belongs to a deferred value']],
    analogy: {
      title: 'the post office with one counter',
      paras: [
        'A post office has one clerk. You hand over a letter and want to hear "thank you, received". That takes a second. But the clerk works strictly: after each letter, all 5,000 letters in the sack are sorted again, and only then is the "thank you" said. You wait for something that has nothing to do with you.',
        'There are three kinds of help. The clerk can sort **less**, for example only the pile that is needed today. The clerk can sort **faster**, because the postcodes are already written in large figures. And the clerk can say "thank you" **first** and sort afterwards, stopping whenever the next customer comes. What does not help is a sign saying "sorting starts after 300 ms". The sorting is as long as before, and somebody will be standing there when it begins.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 208', title: 'The 620 milliseconds have three parts',
        desc: 'A time line from the key press to the new picture. 40 milliseconds of waiting, because an analytics script is running. 380 milliseconds of working: 15 for the handler, 90 for the filter, 275 for rendering 5,000 cards. 200 milliseconds of drawing: styles, layout and painting. A dashed line shows the limit of 200 milliseconds.',
        caption: 'The limit is reached before the render is even half done. No **single** repair of a small part will be enough.',
        svg: `${T(40, 24, 'key pressed', 'd-dim')}${T(660, 24, 'letter visible', 'd-dim d-end')}${B(40, 40, 40, 64, 'f-yellow', ['40', 'd-small'])}${B(80, 40, 15, 64, 'f-red')}${B(95, 40, 90, 64, 'f-red', ['filter', 'd-small'], ['90', S])}${B(185, 40, 275, 64, 'f-red', ['render 5,000 cards', 'd-bold'], ['275', S])}${B(460, 40, 200, 64, 'f-purple', ['layout and painting', 'd-bold'], ['200', S])}
          ${L('M240 30 V126', ' d-dash')}${T(248, 126, 'limit: 200 ms', 'd-good d-small')}${L('M40 138 V148 H78 V138')}${T(40, 170, 'waiting', 'd-warn')}${L('M82 138 V148 H458 V138')}${T(270, 170, 'working: 380', 'd-bad d-mid')}${L('M462 138 V148 H660 V138')}${T(560, 170, 'drawing', 'd-accent d-mid')}${T(40, 196, 'an analytics script', S)}`
      },
      {
        id: 'debounce', viewBox: '0 0 720 224', title: 'What a debounce does, and what it does not',
        desc: 'Two time lines for somebody who types slowly. Without a debounce there is a red block after each letter. With a debounce of 200 milliseconds the block starts 200 milliseconds after a letter, is just as long, and the next letter falls into the middle of it.',
        caption: 'The block has **moved**, but it is as long as before. Whoever types slowly hits it.',
        svg: `${T(12, 24, 'without a debounce', 'd-bold')}${[60, 300, 540].map((x, i) => `${B(x, 48, 150, 34, 'f-red', ['580 ms', 'd-small'])}${T(x, 42, 'cas'[i], 'd-mono d-bold d-mid')}`).join('')}${L('M12 86 H708')}
          ${T(12, 122, 'with a debounce of 200 ms', 'd-bold')}${[60, 210, 540].map((x, i) => `${T(x, 146, 'cas'[i], 'd-mono d-bold d-mid')}`).join('')}${L('M60 168 H112', ' d-dash')}${B(112, 152, 150, 34, 'f-red', ['565 ms', 'd-small'])}${L('M262 168 H314', ' d-dash')}${B(314, 152, 150, 34, 'f-red', ['565 ms', 'd-small'])}${L('M540 168 H592', ' d-dash')}${B(592, 152, 116, 34, 'f-red', ['565 ms', 'd-small'])}${L('M12 190 H708')}${T(210, 214, 'the "a" waits until the block is over', 'd-bad d-mid')}`
      },
      {
        id: 'less', viewBox: '0 0 720 258', title: 'Less work, before moving any work',
        desc: 'Two rows. Filter: before, each game is prepared for every letter, that is name, publisher and tags put together, small letters, accents removed, 90 milliseconds. After, this has been done once, and only includes is left, 5 milliseconds. Cards: before, 5,000 cards are rendered and laid out, 475 milliseconds. After, only the first 40 plus a line saying how many there are, 38 milliseconds.',
        caption: 'These two changes save **522** of 620 milliseconds, and they need no special feature of React.',
        svg: `${T(256, 24, 'before', 'd-dim d-mid')}${T(570, 24, 'after', 'd-dim d-mid')}${T(12, 84, 'filter', 'd-bold')}${B(110, 40, 292, 82, 'f-red', ['90 ms', 'd-bold'], ['for each letter and each game:', S], ['join, lower case, remove accents', S])}${A('M402 80 H432', '-good')}${B(440, 40, 268, 82, 'f-green', ['5 ms', 'd-bold'], ['prepared once', S], ['text.includes(word)', M])}
          ${T(12, 192, 'cards', 'd-bold')}${B(110, 146, 292, 90, 'f-red', ['275 + 200 ms', 'd-bold'], ['render, layout and paint', S], ['5,000 cards', M])}${A('M402 190 H432', '-good')}${B(440, 146, 268, 90, 'f-green', ['8 + 30 ms', 'd-bold'], ['the first 40 cards', M], ['"1,213 games found, show more"', S])}`
      },
      {
        id: 'defer', viewBox: '0 0 720 270', title: 'One letter, two renders',
        desc: 'The letter s is typed. First render, urgent: query is cas, deferredQuery is still ca. The box shows cas, and the list has the same prop as before, so memo skips it. The picture appears. Second render, in the background: deferredQuery is now cas, and the list renders. If a new letter comes, React throws this render away and begins again.',
        caption: 'In the first render the list still gets the **old** word. Only `memo` turns that into saved time.',
        svg: `${B(12, 100, 90, 60, 'f-grey', ['s', 'd-mono d-bold'], ['is typed', S])}${A('M102 118 L142 80')}${A('M102 144 L142 190')}
          ${B(150, 20, 390, 100, 'f-green')}${T(166, 44, '1. urgent render', 'd-bold')}${B(166, 56, 168, 52, 'f-grey', ['box: "cas"', M], ['new', S])}${B(352, 56, 172, 52, 'f-grey', ['list: "ca"', M], ['same prop: skipped', S])}${A('M540 70 H580', '-good')}${B(588, 44, 120, 52, 'f-green', 'picture', ['the letter', S])}
          ${B(150, 150, 390, 100, 'f-blue')}${T(166, 174, '2. background render', 'd-bold')}${B(166, 186, 168, 52, 'f-grey', ['box: "cas"', M], ['nothing new', S])}${B(352, 186, 172, 52, 'f-grey', ['list: "cas"', M], ['renders now', S])}${A('M540 200 H580')}${B(588, 174, 120, 52, 'f-blue', 'picture', ['the list', S])}${T(648, 250, 'a new letter', S + ' d-mid')}${T(648, 264, 'starts it again', S + ' d-mid')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 226', title: 'Where React can stop, and where it cannot',
        desc: 'A bar of a background render. The render is divided into many small parts, one per component, and between them the browser can react to a key. A single component that filters for 90 milliseconds is one piece without a break. The commit with 5,000 new cards and the layout after it is also one piece, 200 milliseconds.',
        caption: 'React pauses **between** components. A long loop inside one component and a large commit stay in one piece.',
        svg: `${T(20, 28, 'the background render of the unrepaired list', 'd-dim')}${B(20, 46, 90, 60, 'f-red', ['filter', 'd-small'], ['90 ms', S])}${Array.from({ length: 16 }, (_, i) => `<rect class="f-green" x="${118 + i * 21}" y="46" width="16" height="60" rx="3"/>`).join('')}${B(462, 46, 220, 60, 'f-red', ['commit and layout', 'd-small'], ['over 200 ms', S])}
          ${A('M65 150 V114', '-bad')}${T(20, 172, 'one loop:', 'd-bad d-small')}${T(20, 190, 'no break', 'd-bad d-small')}${A('M286 150 V114', '-good')}${T(286, 172, 'one card after another:', 'd-good d-small d-mid')}${T(286, 190, 'a key gets its turn', 'd-good d-small d-mid')}${A('M572 150 V114', '-bad')}${T(572, 172, 'all at once:', 'd-bad d-small d-mid')}${T(572, 190, 'no break', 'd-bad d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'path', viewBox: '0 0 720 190', title: 'From 620 to 50, repair by repair',
      desc: 'Seven frames with a bar for one key press, divided into waiting, working and drawing, and a line at 200 milliseconds. It starts with 620. A debounce makes the letter quick but leaves a block of 565 behind. Showing 40 cards gives 183. Prepared search texts give 98. Deferring gives 80 with a small rest in the background. Loading the analytics script later gives 50. The last frame compares with field data.',
      svg: `<g class="step-frame" data-caption="Step 1: the state at the beginning, for one letter on a middle-class phone. The largest part is work: filtering and rendering 5,000 cards. Then the browser has to lay them out.">${fr(40, 380, 200, null, 'three times over the limit', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: the team tries a debounce. The letter itself is now quick. But 200 milliseconds later a block of 565 begins. Whoever types the next letter then waits for all of it.">${fr(40, 15, 25, [340, 'a block of 565'], 'the block has moved, not shrunk', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: back to the start, and now less work. Only the first 40 games are shown, with the number of all hits above. Rendering falls from 275 to 8, and drawing from 200 to 30.">${fr(40, 113, 30, null, 'one change, and already under the limit', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the search text of each game is prepared once, when the data arrives. The filter for one letter falls from 90 to 5 milliseconds.">${fr(40, 28, 30, null, '98 ms, without any special feature of React', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: now the list is deferred, with memo around it. The letter no longer waits for the list at all. The list follows a moment later.">${fr(40, 15, 25, [38, 'the list'], 'safe, even if the list grows', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the waiting time was caused by an analytics script that ran at every key press. It now collects its events and works when the page is idle.">${fr(10, 15, 25, [38, 'the list'], 'even the beginning is quick', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: this is one phone on one desk. The real number comes from the visitors: the 75th percentile over the next weeks, separated by page and by kind of device. It will be higher than 50, and it has to stay below 200.">${fr(10, 15, 25, [38, 'the list'], 'now watch the field data', 'd-dim')}</g>`
    }],
    bigPicture: [
      'The browser measures from the key press to the next picture. Everything in between counts: the waiting, your code, React, and the layout. For a user it is one number, and for you it is three.',
      { figure: 'parts' },
      'The order of the repairs matters. First **less** work, then **faster** work, and only then **later** work. Many answers begin with `useTransition`, which belongs to the third group. It hides a problem that might have been removed with ten lines of ordinary code.'
    ],
    stepsIntro: ['The shop is `games.example`. The page has 5,000 games in memory, and each letter filters them. The times are those of this example, measured with the processor slowed down four times. Yours will be different, but the parts are the same.'],
    steps: [
      {
        title: 'measure, and split the number',
        body: [
          'INP looks at all clicks, taps and key presses of a visit and reports roughly the slowest one. Up to 200 ms is good, and more than 500 is poor. What counts is the 75th percentile of the visits.',
          'The library `web-vitals` has a version with "attribution". It tells you which element was used and how long the three parts were. In the lab, the Performance panel shows the same thing: record, type a letter, and click on the interaction.',
          'Each part has its own repair. Much **waiting** points to other scripts. Much **working** points to your handler and to React. Much **drawing** points to too many elements or to complicated styles. If you skip this step, you may improve the filter for a week while the layout is the problem.'
        ]
      },
      {
        title: 'understand why the debounce did not help',
        body: [
          'A debounce waits until nobody has typed for 200 ms, and then does the same work. The first letters are quick, which looks good in a demonstration by somebody who types fast.',
          { figure: 'debounce' },
          'But the block is as long as before. A person on a phone types slowly, and the next letter falls into it. Then its input delay is huge. And for a click on a filter "for 2 players" a debounce is no help at all, because there is only one click.',
          'A debounce is right when it saves **requests** to a server. It is not a tool against heavy work in the browser.'
        ]
      },
      {
        title: 'show less',
        body: [
          'Nobody reads 1,213 hits. Show the first 40, the number of all of them, and a button "Show more". This has the largest effect of all, because it hits two parts at once: React has less to render, and the browser less to lay out.',
          { figure: 'less' },
          'If people really scroll through everything, use a virtual grid. For this step the effect is the same: the number of cards in the page no longer depends on the number of hits.'
        ]
      },
      {
        title: 'make the filter itself cheap',
        body: [
          'The old filter puts together name, publisher and tags for every letter and every game, turns them into small letters and removes the accents, so that "senor" finds "Señor". This is needed, but not 5,000 times per letter. The result is always the same.',
          'So do it **once**, when the data arrives, and keep a search text for each game. Then only `includes` is left for each letter.',
          'Look for objects that are created in the loop. `new Intl.Collator()` or a new regular expression for each game is expensive. And sort **once** in advance instead of after each filtering, because `filter` keeps the order.'
        ]
      },
      {
        title: 'let the letter go first',
        body: [
          { stepper: 'path' },
          'Now we are at 98 ms. Why go on? Because the shop will grow, and some phones are slower than ours. `useDeferredValue` separates the letter from the list.',
          { figure: 'defer' },
          'React renders twice. In the first render the box has the new word, and the list still has the **old** one. If the list is wrapped in `memo`, React sees the same props and skips it. The letter appears. Then React renders the list with the new word in the background.',
          'Without `memo` the list renders in the first pass as well, with the old word, and the letter waits as before. You would have paid for two renders and gained nothing. With the React Compiler this skipping can happen automatically.'
        ]
      },
      {
        title: 'know what React cannot interrupt',
        body: [
          'A background render can be interrupted. Many people conclude that the size of the work no longer matters. That is wrong.',
          { figure: 'cut' },
          'React takes breaks **between** components. A loop of 90 ms inside one component runs to its end. And when the render is ready, everything is written into the page in one go. With 5,000 new cards, that and the layout after it take over 200 ms, and a letter typed in that moment waits.',
          'This is why the order was "less" first. A deferred list with 40 cards is excellent. A deferred list with 5,000 cards has a good number for the first letter and a bad one for the second.'
        ]
      },
      {
        title: 'clear the waiting time, and check in the field',
        body: [
          'Forty milliseconds went by before our code started at all, because an analytics script listened to every key press as well. Such scripts should collect and send later. Everything that runs long at the start of the page is also a candidate, because people like to type while the page is still loading.',
          { table: { title: 'Which part is large, and what do you do?', head: ['Part', 'Typical reason', 'First repair'], rows: [['Waiting', 'Other scripts, the start of the page, the previous letter', 'Break them up, load them later, or remove them'], ['Working', 'Filter in the handler, a large render', 'Prepare the data, show less, then defer'], ['Drawing', 'Thousands of new elements, sizes read in a loop', 'Fewer elements, `content-visibility`']], note: 'The limits for INP are 200 ms for "good" and 500 ms for "poor". They are the same for phones and computers.' } },
          'At the end only the field data count. Look at the page before and after the release, on phones separately, and give it some weeks.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The short version, in the right order' },
      { ordered: ['Split the number: waiting, working, drawing.', 'Show fewer elements, for example 40 and the number of all hits.', 'Prepare the search text once, and take everything expensive out of the loop.', 'Defer the list with `useDeferredValue`, and wrap it in `memo`.', 'Show that the list is still the old one, for example by making it paler.', 'Move other scripts away from the key press.', 'Compare the 75th percentile of real visitors before and after.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: which hook fits, when a worker or the server is better, how the user experiences the waiting, and how the number stays good.',
    staffPoints: [
      { title: 'Choose between the two hooks by what you own', body: [
        '`useTransition` wraps the **setting** of a state: `startTransition(() => setPlayers(2))`. Take it when the setter is yours, for example for a click on a filter. `useDeferredValue` wraps a **value** that you receive, such as a prop from above or the text of a box.',
        { callout: { kind: 'warn', paras: ['The text in a controlled box must never be set inside a transition. The box would keep its old content while you type. Set the text urgently and defer only what depends on it.'] } }
      ] },
      { title: 'Know the way out of the main thread', body: [
        'If the filter needs 90 ms even after preparing, for example with typing errors tolerated and a ranking, move it into a **web worker**. There it blocks nobody. The price is a message in each direction and answers that can overtake each other, so give each question a number.',
        'With 50,000 games the browser is the wrong place altogether. Loading them costs more than any filter saves. Then the server searches, and with it a debounce and cancelling old requests make sense again. I would plan this move when loading the data becomes noticeable, not at a fixed number of games.'
      ] },
      { title: 'Good numbers can feel bad', body: [
        'With a deferred list the INP is excellent, even if the list follows two seconds later, because INP only measures until the next picture. The user sees a letter and an old list. If the two do not match, that is confusing.',
        { callout: { kind: 'staff', paras: ['So I measure a second value myself: the time from the letter to the right list. And I show the state in between by making the list a little paler. A metric is a tool for the experience, and not the other way round.'] } }
      ] },
      { title: 'Keep the number good', body: [
        'Browsers based on Chromium report **long animation frames** with the script and the function that caused them. Firefox and Safari did not offer this at the time of checking. Send these reports together with INP, and after a release you see at once who is responsible.',
        'In addition, a test in the pipeline: 5,000 games, a slowed-down processor, type six letters, and compare with a limit. It does not replace real phones. But it catches the pull request that takes the limit of 40 cards away.'
      ] }
    ],
    walks: [
      { label: 'SearchPage.jsx: before, everything for each letter', lang: 'jsx',
        code: `// SearchPage.jsx: before, one letter costs 620 ms
export function SearchPage({ games }) {
  const [query, setQuery] = useState('');

  const hits = games
    .filter(g =>
      \`\${g.name} \${g.publisher} \${g.tags.join(' ')}\`
        .normalize('NFD').replace(/\\p{Diacritic}/gu, '')
        .toLowerCase()
        .includes(query.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <label>
        Search <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <ul className="games">{hits.map(g => <GameCard key={g.id} game={g} />)}</ul>
    </>
  );
}`,
        notes: [
          'For each letter, 5,000 long texts are built, cleaned and thrown away.',
          '`localeCompare` runs again and again, although the order of the names never changes.',
          'All the hits are rendered. With an empty box these are all 5,000.',
          'The box and the list are in the same component. The letter cannot appear before the list is ready.'
        ] },
      { label: 'search.js: prepare once, search often', lang: 'js',
        code: `// search.js: the expensive part runs once per game
const clean = text =>
  text.normalize('NFD').replace(/\\p{Diacritic}/gu, '').toLowerCase();

export function prepare(games) {
  const byName = new Intl.Collator('en');
  return games
    .map(game => ({
      game,
      text: clean([game.name, game.publisher, ...game.tags].join(' '))
    }))
    .sort((a, b) => byName.compare(a.game.name, b.game.name));
}

export function search(prepared, query, limit) {
  const words = clean(query).split(/\\s+/).filter(Boolean);
  const hits = [];
  let total = 0;
  for (const { game, text } of prepared) {
    if (!words.every(w => text.includes(w))) continue;
    total++;
    if (hits.length < limit) hits.push(game);
  }
  return { hits, total };
}`,
        notes: [
          '`normalize("NFD")` separates a letter from its accent, and the pattern removes the accent. So "senor" finds "Señor".',
          'One `Intl.Collator` for the whole sorting is much cheaper than a `localeCompare` with a language for each pair.',
          'The search collects only as many games as will be shown, but it counts all of them.',
          'Several words are searched separately. "castle 2-player" finds a game even if the words are in different fields.'
        ] },
      { label: 'SearchPage.jsx: after, the letter first', lang: 'jsx',
        code: `// SearchPage.jsx: after, the box is urgent and the list follows
export function SearchPage({ games }) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const prepared = useMemo(() => prepare(games), [games]);

  return (
    <>
      <label>
        Search <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <div className={query === deferredQuery ? 'results' : 'results is-old'}>
        <Results key={deferredQuery} prepared={prepared} query={deferredQuery} />
      </div>
    </>
  );
}

const Results = memo(function Results({ prepared, query }) {
  const [limit, setLimit] = useState(40);
  const { hits, total } = search(prepared, query, limit);

  return (
    <>
      <p role="status">{total} games found</p>
      <ul className="games">{hits.map(g => <GameCard key={g.id} game={g} />)}</ul>
      {hits.length < total &&
        <button onClick={() => setLimit(n => n + 40)}>Show more</button>}
    </>
  );
});`,
        notes: [
          'In the urgent render `prepared` and `deferredQuery` are the same as before. So `memo` skips `Results`, and the letter appears.',
          'The search is **inside** `Results`. If it stood in `SearchPage`, it would run in both renders.',
          'The `key` starts each new search with 40 cards again. The price is that all 40 cards are built anew. With 40 that is cheap, and with 5,000 it would not be.',
          '`is-old` makes the list a little paler in CSS. Give it a short delay, or it will flicker with every letter.'
        ] },
      { label: 'report-inp.js: the three parts from real visitors', lang: 'js',
        code: `// report-inp.js: sends INP together with its three parts
import { onINP } from 'web-vitals/attribution';

onINP(({ value, rating, attribution: a }) => {
  const body = JSON.stringify({
    page: location.pathname,
    inp: Math.round(value),
    rating,
    target: a.interactionTarget,
    waiting: Math.round(a.inputDelay),
    working: Math.round(a.processingDuration),
    drawing: Math.round(a.presentationDelay)
  });
  navigator.sendBeacon('/metrics', body);
});`,
        notes: [
          'The function reports when the page is hidden, because only then is the slowest interaction known. It can report several times. The last value counts.',
          '`interactionTarget` is a selector such as `label>input`. So you see whether it was the search box or a filter.',
          'The query is not sent. What people search for is nobody\'s business here, and the path is enough.',
          '`sendBeacon` still works while the page is being closed.'
        ] }
    ],
    demos: [
      {
        title: 'Type "castle" and measure',
        intro: 'A robot types six letters, one every 180 ms. Every search blocks this page for a real 320 ms. Choose a method and compare the longest wait for a letter. You can also type yourself.',
        markup: `<div class="demo-controls"><label>Method <select class="ty-mode"><option value="now">everything with the letter</option><option value="wait">debounce of 100 ms</option><option value="slices">letter first, list in small pieces</option></select></label><button type="button" class="ty-go">Let the robot type</button><label>Search box <input type="text" class="ty-in" autocomplete="off"></label></div>
          <div class="demo-stage"><div class="ty-bars" aria-hidden="true"></div><p class="ty-list">The list is empty.</p></div><p class="demo-readout ty-read" aria-live="polite"></p>`,
        css: '.ty-bars{display:flex;align-items:flex-end;gap:8px;height:110px;border-bottom:1px solid var(--line)}.ty-bars span{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;width:46px;height:100%;font-size:.8rem;color:var(--muted)}.ty-bars i{display:block;width:100%;border-radius:4px 4px 0 0;background:#4ade80}.ty-bars i.is-slow{background:#f87171}.ty-list{margin:.8em 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.ty-in'); let timer = 0, run = 0, waits = [];
          const block = ms => { const end = performance.now() + ms; while (performance.now() < end); };
          const show = word => G.put($('.ty-list'), word ? 'The list shows the hits for "' + word + '".' : 'The list is empty.');
          function search(word) {
            clearTimeout(timer); const mode = $('.ty-mode').value;
            if (mode === 'now') { block(320); show(word); }
            else if (mode === 'wait') timer = setTimeout(() => { block(320); show(word); }, 100);
            else { let left = 32; const piece = () => { block(10); if (--left) timer = setTimeout(piece, 0); else show(word); }; timer = setTimeout(piece, 0); }
          }
          // The wait is measured from the planned moment of the key press to just after the next frame.
          function seen(planned, letter, done) { requestAnimationFrame(() => setTimeout(() => { waits.push([letter, performance.now() - planned]); done(); }, 0)); }
          function bars() { G.put($('.ty-bars'), waits.map(([l, ms]) => { const b = G.el('i', { class: ms > 200 ? 'is-slow' : null }); b.style.height = Math.min(80, Math.max(3, ms / 8)) + 'px'; return G.el('span', {}, Math.round(ms), b, l); })); }
          function result() { bars(); const max = Math.max(...waits.map(w => w[1])); G.put($('.ty-read'), 'Longest wait for a letter: ' + Math.round(max) + ' ms. ' + (max <= 200 ? 'Below the limit of 200.' : 'Above the limit of 200.')); }
          $('.ty-go').addEventListener('click', () => {
            const id = ++run, start = performance.now() + 60; waits = []; box.value = ''; show(''); clearTimeout(timer); G.put($('.ty-read'), 'The robot is typing.');
            'castle'.split('').forEach((l, i) => { const at = start + i * 180; setTimeout(() => { if (id !== run) return; box.value += l; search(box.value); seen(at, l, () => { if (id === run && waits.length === 6) result(); }); }, at - performance.now()); });
          });
          box.addEventListener('input', e => { run++; const at = e.timeStamp; search(box.value); if (waits.length > 11) waits = []; seen(at, box.value.slice(-1) || '⌫', result); });
          G.put($('.ty-read'), 'Press the button, and then change the method.');
        },
        read: 'The debounce looks clever, but the next letter runs into the block. With small pieces the total work is the same, and still no letter has to wait long. This is what React does in a background render, as long as no single piece is large.'
      },
      {
        title: 'Which repairs are enough?',
        intro: 'Tick the repairs in any order. The numbers are those of this guide. Look also at the last line, which INP for a single letter does not show.',
        markup: `<div class="demo-controls"><label><span>Show only 40 cards</span><input type="checkbox" class="ip-cap"></label><label><span>Prepared search text</span><input type="checkbox" class="ip-text"></label><label><span>useDeferredValue</span><input type="checkbox" class="ip-defer"></label><label><span>memo around the list</span><input type="checkbox" class="ip-memo"></label><label><span>Analytics runs later</span><input type="checkbox" class="ip-scripts"></label></div>
          <div class="demo-stage"><table><tbody class="ip-rows"></tbody></table></div><p class="demo-readout ip-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          function draw() {
            const filter = on('.ip-text') ? 5 : 90, render = on('.ip-cap') ? 8 : 275, paint = on('.ip-cap') ? 30 : 200, wait = on('.ip-scripts') ? 10 : 40;
            const apart = on('.ip-defer') && on('.ip-memo');
            const work = 15 + (apart ? 0 : filter + render), draws = apart ? 25 : on('.ip-defer') ? 25 : paint, sum = wait + work + draws;
            const piece = apart || on('.ip-defer') ? Math.max(filter, paint) : 0;
            G.put($('.ip-rows'), [['Waiting', wait], ['Working', work], ['Drawing', draws], ['Longest piece in the background', piece]].map(([n, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, v ? v + ' ms' : 'none'))));
            G.put($('.ip-read'), sum + ' ms for one letter: ' + (sum <= 200 ? 'good' : sum <= 500 ? 'needs improvement' : 'poor') + '. ' + (on('.ip-defer') && !on('.ip-memo') ? 'Without memo the list still renders together with the letter.' : piece >= 90 ? 'But a letter that hits the background work can wait up to ' + piece + ' ms more.' : sum <= 100 ? 'And there is room for slower phones.' : ''));
          }
          ['.ip-cap', '.ip-text', '.ip-defer', '.ip-memo', '.ip-scripts'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Tick only "Show only 40 cards", and you are already below 200. Tick only the two React repairs, and the first letter is quick while the second may still wait.'
      }
    ],
    mistakes: [
      { wrong: 'A debounce fixes the INP of a filter.', right: 'It moves the work and does not make it shorter. The next letter or tap can still fall into the block.' },
      { wrong: '`useDeferredValue` makes the list render less.', right: 'It adds a render. The gain comes from `memo`, which skips the list in the urgent one.' },
      { wrong: 'Only my event handler counts for INP.', right: 'The waiting before it and the layout after it count too. In our example they are 240 of 620 ms.' },
      { wrong: 'A transition can always be interrupted, so the size does not matter.', right: 'React pauses only between components. One long loop, and the commit with its layout, run without a break.' },
      { wrong: 'I set the text of the box in `startTransition`.', right: 'Then the box lags behind the typing. The text is urgent, and only the list may wait.' },
      { wrong: 'I put the filter into `useMemo`, so it is fast.', right: 'With each letter the query is new, so it is calculated again. Prepare the texts, which do not depend on the query.' },
      { wrong: 'My laptop shows 60 ms, so the job is done.', right: 'Look at the 75th percentile of real phones for some weeks after the release, with the three parts separately.' }
    ],
    say: [
      'I start by splitting the 620 milliseconds into input delay, processing and presentation. The attribution build of web-vitals gives me this from real users, and the Performance panel shows it in the lab. Let me assume 40, 380 and 200.',
      'A debounce does not shorten anything. The same block comes later, and a slow typist runs into it. So first I reduce the work. I show 40 cards and the number of all hits, which helps React and the layout at the same time. Then I prepare one clean search text for each product, so that a letter needs only includes.',
      'That brings us to about 100 milliseconds. Then I separate the letter from the list with useDeferredValue, and wrap the list in memo. Without memo the list would render in the urgent pass as well. While the values differ, I make the old list a little paler.',
      'I would not start with this hook, because React cannot interrupt a long loop in one component or a large commit. At the end I look at other scripts for the input delay, and I check the 75th percentile in the field. If the data grows a lot, the search moves to a worker or to the server.'
    ],
    follow: [
      ['What is the difference between `useTransition` and `useDeferredValue`?', 'With `useTransition` I mark the setting of a state as not urgent, so I need access to the setter. It also gives me `isPending`. With `useDeferredValue` I receive a value and let my part of the page lag behind it. For a click on a filter I take the first, for a text box the second. The machinery behind them is the same.'],
      ['Does a transition work without splitting the list into components?', 'Only partly. The letter still appears first, because the urgent render is separate. But the background render of one huge component is a single piece, and a second letter has to wait for it. With one component per card, React can pause between the cards. The commit stays one piece in both cases, so I limit the number of cards anyway.'],
      ['When would you use `scheduler.yield()` instead?', 'For long work outside React, for example preparing the 5,000 texts at the start. I would do it in portions and give the browser a chance after each one. At the time of checking, Safari did not support it, so I would test for it and fall back to `setTimeout`. Inside a React render I would not use it, since React has its own way of pausing.'],
      ['INP is good in the lab and poor in the field. What could be the reason?', 'Several things: slower phones, more data for some users, typing while the page is still starting, or a completely different element. The attribution tells me the element and the largest part. If it is the input delay, I look at the load phase. In the lab I had probably waited politely until everything was ready.'],
      ['Would you filter on the server from the beginning?', 'If the products have to be loaded only for the search, yes. 5,000 small objects are acceptable, and searching locally feels immediate and works without a connection. With 50,000, or with ranking and tolerance for typing errors, the server is better. Then I need a debounce, cancelling, and a good loading state, and every letter depends on the network. It is a trade, not a pure gain.']
    ],
    quiz: [
      ['INP is 480 ms: waiting 20, working 60, drawing 400. Is `useMemo` for the filter a good idea?', 'No, the filter is at most a part of 60. The browser needs the time for layout and painting. Reduce the number of elements.'],
      ['A colleague adds `useDeferredValue`, and nothing changes. What do you look for?', '`memo` around the list, and then a prop that is new in each render, such as an inline function. Either one makes the list render in the urgent pass.'],
      ['Why is the call of `search` inside the deferred component, not in the page?', 'The page renders in both passes. There the search would run together with the letter, and that is exactly what we want to avoid.'],
      ['A tap on "2 players" takes 500 ms. Does a debounce help?', 'No, there is only one tap, so the work would only start later. Make it smaller, and set the filter in a transition while the button changes at once.'],
      ['The input delay is 250 ms, but only in the first five seconds of a visit. What is happening?', 'The page is still starting: hydration and other scripts occupy the main thread. Send less JavaScript and load the unimportant parts later.'],
      ['The list appears 1.5 seconds after the letter, and INP is 60 ms. Is everything fine?', 'By the metric, yes. For the user, no. Measure the time until the right list appears as well, and shrink the background work.'],
      ['After the repair one letter needs 98 ms on your test phone. Why would you still defer the list?', 'As a reserve for slower phones and more products. The letter then no longer depends on the size of the list.']
    ],
    takeaways: [
      'INP consists of waiting, working and drawing, and each part has its own repairs.',
      'Make the work smaller first, then faster, and move it only at the end.',
      'Forty cards and a number help rendering and layout at the same time.',
      'Prepare search texts and the order once, and not for each letter.',
      'A debounce saves requests, but it does not shorten heavy work.',
      '`useDeferredValue` needs `memo` around the slow part, or it achieves nothing.',
      'React cannot interrupt a long loop in one component or a large commit.',
      'The 75th percentile of real visitors decides, not your laptop.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'catalog-5000-dom-gpu-heap', 'react-profiler-slow-device-list', 'custom-hooks-debounce-fetch', 'tame-third-party-scripts'],
    staff: [
      'Choose `useTransition` when you own the setter, and `useDeferredValue` when you only receive the value.',
      'Name the next stations in advance: a worker for heavy searching, the server for large data.',
      'Measure the time until the right list as well, because INP does not see it.',
      'Collect long animation frames where they exist, so that a release with a slow script is found at once.'
    ],
    sources: [
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp'],
      ['web.dev: How to improve INP', 'https://web.dev/articles/optimize-inp'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['React Docs: useTransition', 'https://react.dev/reference/react/useTransition'],
      ['MDN: Long animation frame timing', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing']
    ],
    portal: {
      good: [
        'Split INP into waiting, working and drawing. A debounce only moves the block. First show fewer cards and prepare the search text.',
        'Then `useDeferredValue` plus `memo`, so that the letter does not wait for the list. Check the 75th percentile in the field.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'inp'], src: "const deferredQuery = useDeferredValue(query);\n<Results prepared={prepared} query={deferredQuery} /> // Results must be in memo" }
    }
  });
})();
