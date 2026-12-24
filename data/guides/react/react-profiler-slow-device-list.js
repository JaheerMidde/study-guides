(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: commit bars on the left, the flame chart on the right, a note below.
  const fr = (bars, hot, app, page, rows, note, k = 'd-dim') => `${T(110, 22, 'commits', 'd-dim d-mid')}${T(460, 22, 'the chosen commit', 'd-dim d-mid')}${L('M20 150 H210')}${bars.map((h, i) => `<rect class="${i === hot ? (h > 60 ? 'f-red' : 'f-green') : 'f-grey'}" x="${32 + i * 44}" y="${150 - h}" width="32" height="${h}" rx="3"/>`).join('')}
    ${B(240, 34, 466, 30, app[0], [app[1], 'd-small'])}${B(240, 70, 466, 30, page[0], [page[1], 'd-small'])}${[0, 1, 2, 3, 4, 5].map(i => B(240 + i * 78, 106, 76, 44, rows[i % rows.length][0], [rows[i % rows.length][1], 'd-small'])).join('')}${T(360, 182, note, k + ' d-mid')}`;

  registerGuide('react-profiler-slow-device-list', {
    schema: 2,
    id: 'react-profiler-slow-device-list', track: 'react', order: 22, level: 'Medium',
    title: 'Use the React Profiler to find and fix a slow, re-rendering device list',
    concepts: ['react', 'performance', 'devtools', 'profiling'],
    verified: '2026-12-24',
    goal: 'A school manages 500 tablets on one page. When the caretaker ticks a single box, the tick appears a fifth of a second later. A colleague has already put `memo` around the rows, and nothing has changed. By the end of this guide you will be able to record one click with the React Profiler, read its two charts, tell a component that renders too **often** from one that renders too **slowly**, find the exact prop that defeats `memo`, and prove with numbers that the repair works.',
    question: ['Use the React Profiler to find and fix a slow, re-rendering device list.'],
    ask: [
      'Walk through how you use the **React DevTools Profiler** to debug a slow device list.',
      'How do you tell the difference between **\'rendered needlessly\'** and **\'actually slow to render\'**?',
      'Why should you profile in a **production profiling build** (not `vite dev`)?',
      'What are the top 4 root causes you usually find in a slow re-rendering list?'
    ],
    plain: 'The page hesitates when you tick a box. Instead of guessing, can you film what React does during that click, find the part that wastes the time, and film it again afterwards?',
    expects: [
      'That you record **one** action and look at it, before you change a single line.',
      'That you separate **how many** components rendered from **how long** each one took.',
      'That you read the **reason** for a render, and do not guess it.',
      'That you know why numbers from a **development build** mislead.',
      'That you **record again** afterwards and compare.'
    ],
    words: [
      ['Profiler', 'A tab of React DevTools. It records which components rendered, how long it took, and why.'],
      ['React DevTools', 'A browser extension that shows the React components of a page.'],
      ['Commit', 'The moment when React writes a finished result into the page. One click can cause several.'],
      ['Flame graph', 'A chart that shows the component tree. A bar is as wide as the time for the component and everything in it.'],
      ['Ranked chart', 'The same data as a list, with the slowest component at the top.'],
      ['Self time', 'The time for the component alone, without its children.'],
      ['Total time', 'The time for the component together with everything below it.'],
      ['Frame', 'One picture on the screen. At 60 per second there are about 16 ms for each.'],
      ['Development build', 'React with many extra checks. It is slower, on purpose.'],
      ['Profiling build', 'The fast production version of React with the measuring built in.'],
      ['`memo`', 'A wrapper that lets React skip a component whose props are the same as before.'],
      ['Shallow comparison', 'Comparing each prop with `Object.is`, without looking inside objects.'],
      ['Cascading update', 'A render causes a state change, which causes another render, and so on.'],
      ['Throttling', 'Making your fast computer slower on purpose, to see what others experience.']
    ],
    prereqs: [['what-causes-rerender', 'the four causes of a render'], ['memo-usememo-usecallback', 'how `memo` compares props'], ['devtools', 'recording in the browser tools']],
    analogy: {
      title: 'the restaurant that is too slow',
      paras: [
        'The guests of a restaurant complain that a coffee takes twenty minutes. The owner guesses: "The coffee machine is old." He buys a new one. A coffee still takes twenty minutes. Then he stands in the corner with a stopwatch for one single order. The machine needs forty seconds. But for each coffee, the waiter walks through the whole restaurant and asks all fifty tables whether **their** order has changed.',
        'With the stopwatch he learned two different things: how long **one** walk takes, and how **many** walks there are. A slow machine and too many walks look the same to the guest. The repairs have nothing in common. The React Profiler is this stopwatch. And the owner must do one more thing that many forget: after the change, stand in the corner again and measure.'
      ]
    },
    figures: [
      {
        id: 'loop', viewBox: '0 0 720 200', title: 'The five moves of every investigation',
        desc: 'Five boxes in a row: reproduce, record, read, change one thing, record again. An arrow leads from the last box back to read. Under each box is a short note.',
        caption: 'The most important box is the last one. Without it, a repair is only an **opinion**.',
        svg: `${[['reproduce', 'one action', 'f-grey'], ['record', 'two seconds', 'f-blue'], ['read', 'who, how long, why', 'f-purple'], ['change', 'one thing only', 'f-orange'], ['record again', 'compare', 'f-green']].map(([a, b, k], i) => `${B(12 + i * 142, 40, 126, 70, k, [a, 'd-bold'], [b, S])}${i < 4 ? A(`M${138 + i * 142} 75 H${150 + i * 142}`) : ''}`).join('')}${A('M643 110 V160 H359 V116')}${T(500, 180, 'not fast enough yet', 'd-dim d-mid')}`
      },
      {
        id: 'self', viewBox: '0 0 720 272', title: 'Total time blames the parent, self time finds the culprit',
        desc: 'A flame graph. App is the widest bar with 180 milliseconds in total and 1 on its own. Below it DevicePage with 178 total and 2 on its own. Below that DeviceList with 175 total and 3 on its own, and a small Search bar. At the bottom are many DeviceRow bars with 0.34 milliseconds each, 172 together, shown in red.',
        caption: 'The top bar is **always** the widest. Look for the place where the time is really spent.',
        svg: `${B(12, 20, 694, 44, 'f-grey', ['App', 'd-bold'], ['180 ms in total, 1 ms on its own', S])}${B(12, 72, 694, 44, 'f-grey', ['DevicePage', 'd-bold'], ['178 ms in total, 2 ms on its own', S])}${B(12, 124, 640, 44, 'f-yellow', ['DeviceList', 'd-bold'], ['175 ms in total, 3 ms on its own', S])}${B(658, 124, 48, 44, 'f-grey', ['Search', 'd-small'])}
          ${Array.from({ length: 20 }, (_, i) => `<rect class="f-red" x="${12 + i * 32}" y="176" width="29" height="36" rx="3"/>`).join('')}${T(332, 236, '500 × DeviceRow, 0.34 ms each, 172 ms together', 'd-bad d-mid')}${T(332, 258, 'the picture shows 20 of them', S + ' d-mid')}`
      },
      {
        id: 'two', viewBox: '0 0 720 262', title: 'Too often, or too slow?',
        desc: 'A grid with two axes. Across: few renders or many. Up: each one quick or slow. Few and quick is green, nothing to do. Many and quick is orange: 500 rows of 0.34 milliseconds, stop the needless renders. Few and slow is orange: one chart of 160 milliseconds, make the work cheaper. Many and slow is red: first fewer, then cheaper.',
        caption: 'Both feel the same to the user. `memo` helps only against **too often**.',
        svg: `${T(280, 22, 'few components rendered', 'd-dim d-mid')}${T(560, 22, 'many rendered', 'd-dim d-mid')}${T(12, 86, 'each one', 'd-dim')}${T(12, 104, 'is quick', 'd-dim')}${T(12, 186, 'each one', 'd-dim')}${T(12, 204, 'is slow', 'd-dim')}
          ${B(146, 36, 268, 92, 'f-green', ['nothing to do', 'd-bold'], ['look somewhere else', S])}${B(426, 36, 280, 92, 'f-orange', ['too often', 'd-bold'], ['500 rows × 0.34 ms', M], ['stop the needless renders', S])}
          ${B(146, 138, 268, 92, 'f-orange', ['too slow', 'd-bold'], ['1 chart × 160 ms', M], ['make the work cheaper', S])}${B(426, 138, 280, 92, 'f-red', ['both', 'd-bold'], ['first fewer, then cheaper', S])}`
      },
      {
        id: 'props', viewBox: '0 0 720 290', title: 'Why memo does nothing here',
        desc: 'A table of the props of one row in two renders. name is the same text, green. online is the same, green. style is a new object, red. onToggle is a new function, red. The conclusion: one different prop is enough, so the row renders. On the right the repaired version: style is a class name, and onToggle is a stable function plus the id. All are green, and the row is skipped.',
        caption: '`memo` skips a row only if **every** prop is the same. A single new function is enough to defeat it.',
        svg: `${T(170, 24, 'before', 'd-title d-mid')}${T(550, 24, 'after', 'd-title d-mid')}${L('M360 10 V280')}
          ${[['name="iPad 12"', 'same', 1], ['online={true}', 'same', 1], ['style={{ padding: 8 }}', 'new object', 0], ['onToggle={() =&gt; …}', 'new function', 0]].map(([p, r, ok], i) => `${B(12, 38 + i * 44, 206, 36, ok ? 'f-green' : 'f-red', [p, M])}${T(228, 61 + i * 44, r, (ok ? 'd-good' : 'd-bad') + ' d-small')}`).join('')}${B(12, 222, 330, 46, 'f-red', ['one is new: the row renders', 'd-bold'])}
          ${[['name="iPad 12"', 'same'], ['online={true}', 'same'], ['className="row"', 'same text'], ['id, onToggle', 'same function']].map(([p, r], i) => `${B(378, 38 + i * 44, 206, 36, 'f-green', [p, M])}${T(594, 61 + i * 44, r, 'd-good d-small')}`).join('')}${B(378, 222, 330, 46, 'f-green', ['all the same: the row is skipped', 'd-bold'])}`
      },
      {
        id: 'blind', viewBox: '0 0 720 224', title: 'What React measures, and what the user waits for',
        desc: 'A time line from the click to the new picture, 240 milliseconds. The React Profiler covers only the middle part, render and commit, 180 milliseconds. Before it are 10 milliseconds of other scripts, and after it are 50 milliseconds for style, layout and paint, which the Profiler does not show. The Performance panel of the browser covers everything.',
        caption: 'If the Profiler is quiet and the page is still slow, the time is lost in the **grey** parts.',
        svg: `${T(12, 26, 'from the click to the new picture', 'd-dim')}${B(12, 38, 70, 56, 'f-grey', ['other', 'd-small'], ['10 ms', S])}${B(86, 38, 440, 56, 'f-blue', ['React: render and commit', 'd-bold'], ['180 ms', S])}${B(530, 38, 176, 56, 'f-grey', ['style, layout, paint', 'd-small'], ['50 ms', S])}
          ${L('M86 112 V124 H526 V112')}${T(306, 146, 'the React Profiler sees this', 'd-accent d-mid')}${L('M12 166 V178 H706 V166')}${T(360, 202, 'the Performance panel of the browser sees all of it', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'case', viewBox: '0 0 720 196', title: 'The investigation of one tick',
      desc: 'Seven frames. On the left are bars for the commits of the recording, on the right the flame graph of the chosen commit. First there are two commits, a high one and another high one. The first shows all rows rendered. The reason is a new function for onToggle. After repairing the props only one row is coloured, and the others are grey. A second commit remains, caused by an effect that counts the selected devices. After removing the effect there is one small commit.',
      svg: `<g class="step-frame" data-caption="Step 1: start recording, tick one box, stop. The bars at the top show two commits for one single tick. That is already a clue. Choose the first bar.">${fr([116, 112], 0, ['f-grey', 'App, 180 ms'], ['f-grey', 'DevicePage'], [['f-grey', '…']], 'one tick, two commits', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: the flame graph shows the whole tree. All 500 rows are coloured, which means that they rendered. The caretaker changed one of them.">${fr([116, 112], 0, ['f-orange', 'App, 180 ms'], ['f-orange', 'DevicePage'], [['f-red', 'Row']], '500 of 500 rows rendered', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: click on a row that nobody touched. The panel on the right says: props changed, onToggle and style. The rows are wrapped in memo, but two of the props are new each time.">${fr([116, 112], 0, ['f-grey', 'App'], ['f-grey', 'DevicePage'], [['f-red', 'onToggle'], ['f-red', 'style']], 'why did this render? props changed: onToggle, style', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: change exactly this. The style becomes a class name, and the rows get their id together with one stable function. Record the same tick again.">${fr([20, 18], 0, ['f-orange', 'App, 9 ms'], ['f-orange', 'DevicePage'], [['f-green', 'Row'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped']], '1 of 500 rows rendered', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: there is still a second commit. Its cause is a state called selectedCount in DevicePage. An effect counts the ticks after each change and calls a setter, and so everything runs twice.">${fr([20, 18], 1, ['f-grey', 'App'], ['f-orange', 'DevicePage: hook changed'], [['f-grey', 'skipped']], 'an effect sets a state after every tick', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the number can be worked out while rendering, so the state and the effect are deleted. One tick now leads to one commit.">${fr([18], 0, ['f-orange', 'App, 8 ms'], ['f-orange', 'DevicePage'], [['f-green', 'Row'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped'], ['f-grey', 'skipped']], 'one tick, one commit', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: write the numbers down. Before: two commits of about 180 milliseconds each. After: one commit of 8. Keep both recordings and attach them to the change, so that others can check it.">${fr([18], 0, ['f-green', '360 ms before, 8 ms after'], ['f-green', 'the same device, the same tick'], [['f-grey', 'skipped']], 'both recordings are saved', 'd-good')}</g>`
    }],
    bigPicture: [
      'Slowness invites guessing. Everybody has a favourite suspect, and `memo` is usually the first. But an app has hundreds of components, and a guess hits the right one only by luck.',
      { figure: 'loop' },
      'The Profiler answers three questions about a recorded action: **which** components rendered, **how long** each one took, and **why** it rendered. With these three answers the repair is mostly a matter of a few lines. The work lies in the reading.'
    ],
    stepsIntro: ['The page is `school.example/devices` with 500 rows. `DevicePage` holds the ids of the ticked devices. `DeviceRow` shows the name, the battery, and a box. All times come from this example, on a computer that was slowed down four times.'],
    steps: [
      {
        title: 'record in a build that tells the truth',
        body: [
          'The development build of React checks much more than the one your users get. In StrictMode it also calls each component twice. The times are several times too long, and not evenly: what is slow in development may be harmless in production.',
          'For questions such as **who** renders and **why**, development is fine. For the question **how long**, you need the profiling build. It is the production build with the measuring switched on. You get it by replacing `react-dom/client` with `react-dom/profiling` in the build tool. Some frameworks have a switch for it.',
          'Slow the processor down in the Performance panel of the browser, four times for example. Your computer is not the caretaker\'s. And close other extensions, because they take part in every recording.'
        ]
      },
      {
        title: 'record one action',
        body: [
          'Open the tab Profiler, press the round button, tick one box, and stop. Two seconds are enough. If you record for a minute, you get a hundred commits and no answer.',
          'Before that, switch on two options in the settings: "Record why each component rendered while profiling", and in the general part, "Highlight updates when components render". The second one draws a frame around everything that renders. Often you see the whole problem before you have recorded anything.',
          'At the top right you see one bar for each commit. The higher, the slower. Choose the highest first, and count them as well. One tick should not cause four commits.'
        ]
      },
      {
        title: 'read the two charts',
        body: [
          'The **flame graph** shows the tree. Grey components did not render. Coloured ones did, and yellow means slower than green. It answers the question "who rendered?" at a glance.',
          { figure: 'self' },
          'The **ranked chart** sorts by self time and answers the question "who needed the time?". Use it to avoid the most common mistake: blaming `App` because its bar is the widest. A bar contains everything below it, so the top one is always the widest.',
          'With a list there is one more trap. No single row stands out, because 0.34 milliseconds is nothing. The problem is the number. So always look at the **sum** of equal components.'
        ]
      },
      {
        title: 'decide: too often or too slow?',
        body: [
          'Now comes the most important fork in the road.',
          { figure: 'two' },
          '**Too often** means: the component rendered although nothing in it has changed. You see it in the reason, for example "the parent component rendered". The repair prevents the render.',
          '**Too slow** means: the component had a reason to render, but took too long. A chart that sorts 50,000 values each time is slow even if it renders only once. `memo` does not help there. Do less work, keep the result with `useMemo`, or show less.',
          'For our list the matter is clear: 499 rows had no reason. Whether a row could also be cheaper is a question for later.'
        ]
      },
      {
        title: 'read the reason, and repair exactly that',
        body: [
          { stepper: 'case' },
          'The panel shows for every component why it rendered: "This is the first time", "Props changed", "Hooks changed", "Context changed", or "The parent component rendered".',
          { figure: 'props' },
          'In our case it says "Props changed: (onToggle, style)". This is worth a lot, because it names the guilty line. The colleague had been right about `memo`. He had only not checked whether it worked.'
        ]
      },
      {
        title: 'know the four usual suspects',
        body: [
          'In lists it is nearly always one of these four. The table is no replacement for the recording, but it tells you what to expect.',
          { table: { title: 'Four causes and how they show themselves', head: ['Cause', 'In the Profiler', 'Repair'], rows: [['State sits too high', '"The parent component rendered" everywhere', 'Move it down, or pass the list as `children`'], ['New objects or functions as props', '"Props changed: onToggle, style"', 'Stable function plus id, class instead of `style`'], ['A context with a new value', '"Context changed" in every row', 'Stable value, or split the context'], ['An effect that sets state', 'Two or more commits for one click', 'Work the value out while rendering']], note: 'The React Compiler takes care of the second cause in many cases. It does not move state, split a context or delete an effect.' } },
          'And if all rows really have changed, for example after sorting? Then no trick with `memo` helps. Show fewer rows at a time: pages, or a virtual list.'
        ]
      },
      {
        title: 'record again, and look beyond React',
        body: [
          'Repeat exactly the same action under the same conditions. The rows should be grey, and there should be one short commit. If they are not grey, something else is still new.',
          { figure: 'blind' },
          'The Profiler sees only React. Layout, paint, images and other scripts are missing. If React needs 8 milliseconds and the tick is still late, change to the **Performance** panel. Recent versions of React even draw their own tracks there, so you see both on one time line.',
          'At the end the user counts, not the bar. For the tick this means the INP of this page, measured on real devices.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The short version, for next to the keyboard' },
      { ordered: ['Slow the processor down and choose a build whose times you can trust.', 'Record one action, about two seconds.', 'Count the commits. More than one for a click? Look for effects that set state.', 'Flame graph: which coloured components had no reason?', 'Ranked chart: which component, or which group of equal ones, needs the time?', 'Click on it, read the reason, change that one thing.', 'Record again. Keep both recordings.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: agree on a goal first, bring evidence into the review, measure in production, and know when to stop.',
    staffPoints: [
      { title: 'Start with the complaint, not with the tool', body: [
        'A Profiler always finds something. In every app there are components that render needlessly, and most of them do not matter. So begin with a sentence such as: "Ticking a device should be visible within 100 ms on the school\'s laptops." Then you know when you have finished.',
        { callout: { kind: 'staff', paras: ['Rank findings by time saved for users, not by the number of prevented renders. Forty components of 0.02 ms are not worth a pull request. An interviewer likes to hear what you would deliberately **leave alone**.'] } }
      ] },
      { title: 'Put the recording into the review', body: [
        'The Profiler can export a recording as a file. Attach one from before and one from after. The reviewer can open both, and the discussion is about facts.',
        'This also uncovers changes that achieve nothing. If a `memo` is added and the second recording looks like the first, the change should not go in. It costs a comparison on every render and makes the code harder to read.'
      ] },
      { title: 'Measure where the users are', body: [
        'The component `<Profiler id="devices" onRender={…}>` calls your function after each commit with `actualDuration`, the time that was really needed, and `baseDuration`, an estimate without any skipping. If both are almost the same on a small change, your memoisation is not working.',
        { callout: { kind: 'version', paras: ['It works only in a development or profiling build. The normal production build ignores it, because measuring costs time itself. For all users, INP from the browser is the better number. A profiling build can go to a small share of them if you need to know more.'] } }
      ] },
      { title: 'Know when to stop polishing', body: [
        'If 500 rows are on the page, then the first load, sorting and filtering still cost 500 renders. With 5,000 devices the page is slow again. At some point the structure is the topic: pages, a search on the server, or a virtual list.',
        'Say this openly: "With these two changes we reach 8 ms and are safe up to about 2,000 devices. After that we should show fewer rows." That is a plan with a limit, and it is worth more than a promise.'
      ] }
    ],
    walks: [
      { label: 'DevicePage.jsx: before, with three problems', lang: 'jsx',
        code: `// DevicePage.jsx: before, memo is there and has no effect
const DeviceRow = memo(function DeviceRow({ device, checked, style, onToggle }) {
  return (
    <li style={style}>
      <label><input type="checkbox" checked={checked} onChange={onToggle} /> {device.name}</label>
      <Battery level={device.battery} />
    </li>
  );
});

export function DevicePage({ devices }) {
  const [checkedIds, setCheckedIds] = useState(() => new Set());
  const [selectedCount, setSelectedCount] = useState(0);
  useEffect(() => { setSelectedCount(checkedIds.size); }, [checkedIds]);

  function toggle(id) {
    const next = new Set(checkedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setCheckedIds(next);
  }

  return (
    <>
      <h1>Devices ({selectedCount} selected)</h1>
      <ul>{devices.map(d => (
        <DeviceRow key={d.id} device={d} checked={checkedIds.has(d.id)}
          style={{ padding: 8 }} onToggle={() => toggle(d.id)} />
      ))}</ul>
    </>
  );
}`,
        notes: [
          '`style={{ padding: 8 }}` and `() => toggle(d.id)` are new in every render. For 500 rows these are 1,000 new objects, and `memo` finds a difference in each row.',
          'The effect copies `checkedIds.size` into a second state. That is the second commit. It shows the right number, but one render too late.',
          '`toggle` reads `checkedIds` from the render. If you simply made it stable, it would work with an old set. So this has to be repaired at the same time.'
        ] },
      { label: 'DevicePage.jsx: after, each change answers one finding', lang: 'jsx',
        code: `// DevicePage.jsx: after, only the ticked row renders
const DeviceRow = memo(function DeviceRow({ device, checked, onToggle }) {
  return (
    <li className="device-row">
      <label>
        <input type="checkbox" checked={checked} onChange={() => onToggle(device.id)} />
        {' '}{device.name}
      </label>
      <Battery level={device.battery} />
    </li>
  );
});

export function DevicePage({ devices }) {
  const [checkedIds, setCheckedIds] = useState(() => new Set());

  const toggle = useCallback(id => {
    setCheckedIds(old => {
      const next = new Set(old);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  return (
    <>
      <h1>Devices ({checkedIds.size} selected)</h1>
      <ul>{devices.map(d => (
        <DeviceRow key={d.id} device={d} checked={checkedIds.has(d.id)} onToggle={toggle} />
      ))}</ul>
    </>
  );
}`,
        notes: [
          'All rows get the same function. The row itself puts its id in when the box is ticked. The arrow function inside the row does no harm, because it goes to a plain `<input>`.',
          '`setCheckedIds(old => …)` always receives the newest set. So `toggle` does not need `checkedIds`, and its list can be empty.',
          'The padding has moved into a class. The number of selected devices is worked out while rendering, and the effect is gone.',
          '`checked` is `true` or `false`. For 499 rows it stays the same, and they are skipped. Had you passed the whole set, every row would have rendered.'
        ] },
      { label: 'vite.config.js: a build whose times you can trust', lang: 'js',
        code: `// vite.config.js: "vite build --mode profile" gives a profiling build
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: mode === 'profile'
      ? [{ find: /^react-dom\\/client$/, replacement: 'react-dom/profiling' }]
      : []
  }
}));`,
        notes: [
          'The alias replaces the start file of React DOM at build time. Your own code does not change.',
          'The pattern with `^` and `$` hits only exactly this import. An alias without it might also catch other paths.',
          'Look at the result with `vite preview`. The Profiler tab works there, while a normal production build shows that profiling is not supported.',
          'Do not send this build to all users. It is a little slower than the normal one.'
        ] },
      { label: 'commit-log.jsx: measuring in a test environment', lang: 'jsx',
        code: `// commit-log.jsx: reports slow commits of one part of the page
import { Profiler } from 'react';

function onRender(id, phase, actualDuration, baseDuration) {
  if (phase === 'mount' || actualDuration < 16) return;
  console.warn(id + ': ' + actualDuration.toFixed(1) + ' ms of ' +
    baseDuration.toFixed(1) + ' ms possible (' + phase + ')');
}

export const DeviceSection = props => (
  <Profiler id="devices" onRender={onRender}>
    <DevicePage {...props} />
  </Profiler>
);`,
        notes: [
          '`actualDuration` is the time for this update. `baseDuration` estimates what it would cost if nothing were skipped. "8 of 172 possible" means that `memo` is working.',
          'The first render is left out, because there everything is new.',
          'The phase `nested-update` stands for an update that was caused during the commit, for example by a layout effect that sets state.',
          'One such wrapper around an important area is enough. Around each row it would falsify the measurement.'
        ] }
    ],
    demos: [
      {
        title: 'A small profiler for the device page',
        intro: 'Switch the repairs on and off, and record one tick. The bars show each commit, and the table says who rendered and why. The times are calculated from 0.34 ms per row.',
        markup: `<div class="demo-controls"><label><span>Rows are in memo</span><input type="checkbox" class="pf-memo" checked></label><label><span>Class instead of style object</span><input type="checkbox" class="pf-style"></label><label><span>One stable onToggle</span><input type="checkbox" class="pf-fn"></label><label><span>Count without an effect</span><input type="checkbox" class="pf-count"></label><button type="button" class="pf-go">Record one tick</button></div>
          <div class="demo-stage"><div class="pf-bars" aria-hidden="true"></div><table><thead><tr><th scope="col">Commit</th><th scope="col">Rows rendered</th><th scope="col">Time</th><th scope="col">Reason in the 499 other rows</th></tr></thead><tbody class="pf-rows"></tbody></table></div><p class="demo-readout pf-read" aria-live="polite"></p>`,
        css: '.pf-bars{display:flex;align-items:flex-end;gap:8px;height:90px;border-bottom:1px solid var(--line);margin-bottom:10px}.pf-bars i{display:block;width:34px;border-radius:4px 4px 0 0;background:#4ade80}.pf-bars i.is-slow{background:#f87171}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          $('.pf-go').addEventListener('click', () => {
            const bad = [on('.pf-fn') ? null : 'onToggle', on('.pf-style') ? null : 'style'].filter(Boolean), all = !on('.pf-memo') || bad.length > 0;
            const why = !on('.pf-memo') ? 'the parent component rendered' : bad.length ? 'props changed: ' + bad.join(', ') : 'did not render';
            const commits = [{ rows: all ? 500 : 1, why }];
            if (!on('.pf-count')) commits.push({ rows: all ? 500 : 0, why });
            commits.forEach(c => { c.ms = c.rows * 0.34 + 8; });
            G.put($('.pf-bars'), commits.map(c => { const b = G.el('i', { class: c.ms > 16 ? 'is-slow' : null }); b.style.height = Math.max(4, c.ms / 2) + 'px'; return b; }));
            G.put($('.pf-rows'), commits.map((c, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, c.rows + ' of 500'), G.el('td', {}, c.ms.toFixed(0) + ' ms'), G.el('td', {}, c.why))));
            const sum = commits.reduce((a, c) => a + c.ms, 0);
            G.put($('.pf-read'), sum.toFixed(0) + ' ms in ' + commits.length + (commits.length === 1 ? ' commit. ' : ' commits. ') + (all ? 'Read the last column: it names the next repair.' : commits.length > 1 ? 'The rows are quiet. One commit too many is left.' : 'One tick, one row, one commit.'));
          });
          G.put($('.pf-read'), 'Press "Record one tick".');
        },
        read: 'Repair only one of the two props and record again. The time does not change at all. Half a repair of the props is no repair.'
      },
      {
        title: 'Which bar is guilty?',
        intro: 'The same recording of a page, sorted in two ways. Decide which component you would look at first, and press its name.',
        markup: `<div class="demo-controls"><label>Recording <select class="pg-case"><option value="chart">opening the battery report</option><option value="list">ticking one box</option></select></label><label>Sort by <select class="pg-sort"><option value="total">total time (with children)</option><option value="self">self time</option></select></label></div>
          <div class="demo-stage"><div class="pg-bars"></div></div><p class="demo-readout pg-read" aria-live="polite"></p>`,
        css: '.pg-row{display:grid;grid-template-columns:minmax(130px,190px) 1fr 62px;gap:8px;align-items:center;margin:6px 0}.pg-row button{text-align:left}.pg-row i{display:block;height:16px;border-radius:4px;background:var(--accent)}.pg-row span{font-size:.85rem;color:var(--muted)}',
        js(root, G) {
          const $ = s => root.querySelector(s), cases = {
            chart: { hit: 'BatteryChart', text: 'It rendered only once, but needed 160 ms on its own. That is "too slow". memo would not help. Do less work in it, or keep the result.', rows: [['App', 178, 1], ['ReportPage', 177, 3], ['BatteryChart', 160, 160], ['Legend', 9, 9], ['Menu', 5, 5]] },
            list: { hit: 'DeviceRow × 500', text: 'Each one needs 0.34 ms, together 170 ms. That is "too often". Ask why 499 of them rendered at all.', rows: [['App', 180, 1], ['DevicePage', 178, 2], ['DeviceList', 175, 5], ['DeviceRow × 500', 170, 170], ['Search', 1, 1]] }
          };
          function draw(note) {
            const c = cases[$('.pg-case').value], k = $('.pg-sort').value === 'self' ? 2 : 1;
            G.put($('.pg-bars'), c.rows.slice().sort((a, b) => b[k] - a[k]).map(r => {
              const bar = G.el('i', { 'aria-hidden': 'true' }); bar.style.width = Math.max(1, r[k] / 1.8) + '%';
              return G.el('div', { class: 'pg-row' }, G.el('button', { type: 'button', onclick: () => draw(r[0] === c.hit ? 'Right. ' + c.text : r[0] + ' needs only ' + r[2] + ' ms on its own. ' + (r[1] - r[2] > 20 ? 'Its bar is wide because of what is inside it.' : 'It does not matter here.')) }, r[0]), bar, G.el('span', {}, r[k] + ' ms'));
            }));
            G.put($('.pg-read'), note || 'Which one would you open first?');
          }
          ['.pg-case', '.pg-sort'].forEach(s => $(s).addEventListener('change', () => draw())); draw();
        },
        read: 'Sorted by total time, App is always at the top. Sorted by self time, the guilty one is.'
      }
    ],
    mistakes: [
      { wrong: 'The Profiler shows `App` with 180 ms, so `App` is slow.', right: 'That is the time with everything inside it. Look at the self time, or at the ranked chart.' },
      { wrong: 'I profile in development, because there I get the most details.', right: 'For "who" and "why" that is fine. The times are inflated by extra checks and StrictMode. Use the profiling build for "how long".' },
      { wrong: 'The rows are wrapped in `memo`, so they cannot be the reason.', right: 'One new function or object as a prop is enough to defeat it. Read which prop has changed.' },
      { wrong: 'A row needs 0.3 ms, that does not matter.', right: 'With 500 rows it is 150 ms, more than nine frames. Always multiply by the number.' },
      { wrong: 'React needs only 8 ms, so the page is fast.', right: 'The Profiler does not see layout, paint or other scripts. Look at the Performance panel as well.' },
      { wrong: 'I add `useMemo` and `useCallback` everywhere, that cannot be wrong.', right: 'Each one costs a comparison and makes the code harder to read. Repair what the recording shows.' },
      { wrong: 'The change is in, and the list feels faster.', right: 'Record the same tick again, attach both recordings, and watch the INP of this page for the next two weeks.' }
    ],
    say: [
      'I reproduce the slow action and record only that, with the processor slowed down. For times I use a profiling build, because development React has extra checks and StrictMode calls components twice.',
      'First I count the commits. More than one for a click usually means an effect that sets state. Then I open the flame graph and see who rendered, and the ranked chart and see where the time went. I look at self time, because the top component always looks slow.',
      'Next I decide whether something renders too often or too slowly. Too often: I read the recorded reason. In a list it is typically an inline function or style object that defeats memo, state that sits too high, or a context value that is new each time. Too slow: memo does not help, and I reduce the work itself.',
      'I change one thing and record again. The rows that did not change should be grey. I keep both recordings for the review. If React is quick and the page still hesitates, I go to the Performance panel, because the Profiler does not see layout and paint.'
    ],
    follow: [
      ['How do you profile something that only happens on a customer\'s device?', 'I ask for a short screen recording and the kind of device first, and then try to repeat it with a slowed-down processor and a similar amount of data. Often the amount of data is the difference. If I cannot reproduce it, I measure in the field: INP with the name of the element, and long animation frames in browsers that support them. A profiling build for a few test users is possible, but I would do that last.'],
      ['Would the React Compiler have solved this problem?', 'The inline function and the style object, probably yes, because it keeps them stable and skips the rows. The state that is set in an effect would remain, and so would rendering 500 rows on the first load. I would still record, because the compiler leaves out components that break its rules. With it I look for structure first and write fewer `useCallback`s by hand.'],
      ['When do you use the Performance panel instead of the Profiler?', 'When I do not know yet whether React is to blame. The Performance panel shows the whole time line: scripts, layout, paint, and also the tracks of React. The Profiler explains React in more depth, above all the reasons for renders. I often start with the panel, see that most of the time is in React, and then switch. For somebody new, the order Profiler first is easier.'],
      ['The recording shows 40 needless renders, but the page feels quick. What do you do?', 'Nothing, or nearly nothing. I add up the time. If it is below a few milliseconds on a slow device, the change would only make the code more complicated. I would note it if it sits in a shared component, because it could become expensive with more data. Being able to leave something alone is part of the work.'],
      ['How do you stop this from coming back?', 'I like a small test that counts the renders of a row after one tick, for the two or three most important lists. It is a little fragile, so I would not do it everywhere. More general is an INP limit per page in monitoring, with an alarm when it rises after a release. The first finds the cause, and the second finds everything.']
    ],
    quiz: [
      ['The flame graph shows: `Page` 200 ms total and 2 ms self, `Table` 195 total and 190 self, 40 rows with 0.1 ms each. What do you look at?', '`Table`. It needs 190 ms on its own, probably for sorting or filtering while rendering. The rows are harmless.'],
      ['The reason for 300 rows is "The parent component rendered". The rows are not in `memo`. What are the two ways out?', 'Move the state away from the parent, so that it does not render, or wrap the rows in `memo` and keep their props stable. Try the first one first, since it needs no comparison.'],
      ['After your repair the reason has changed from "Props changed: onToggle" to "Props changed: style". Is this progress?', 'Not for the user, because the rows still render. For you it is: you now know the last cause.'],
      ['One click, four commits of 30 ms each. What do you suspect?', 'A chain of effects that each set a state. Work the values out while rendering, or set all of them in the click handler, where React puts them into one commit.'],
      ['`actualDuration` is 170 and `baseDuration` is 172 after ticking one box. What does this say?', 'Nearly everything rendered. The memoisation has no effect. With a working one, the first number would be close to zero.'],
      ['In development a component takes 90 ms, in the profiling build 12. Which do you write into the ticket?', '12 ms, together with the device and the slowdown. The other number describes the development tools.'],
      ['The recording shows 6 ms for React, and the tick still appears after 200 ms. Where do you go?', 'To the Performance panel. The time is in layout, paint or another script, and the Profiler does not see that.']
    ],
    takeaways: [
      'Record one short action before you change anything, and the same action afterwards.',
      'Use the profiling build when you want to know how long something takes.',
      'The flame graph shows who rendered, and the ranked chart shows where the time was spent.',
      'Self time finds the culprit, while total time only points at the parents.',
      'Decide first whether a component renders too often or too slowly, because the repairs differ.',
      'The recorded reason names the prop, hook or context that caused the render.',
      'A single new function or object as a prop makes `memo` useless.',
      'The Profiler sees only React, so use the Performance panel for layout and paint.'
    ],
    related: ['memo-usememo-usecallback', 'what-causes-rerender', 'virtualisation', 'inp-5000-filter-optimization', 'react-19-2-activity-compiler'],
    staff: [
      'Set a goal in the language of users first, such as "visible within 100 ms", and stop when you have reached it.',
      'Attach recordings from before and after to the change, and reject optimisations that move nothing.',
      'Compare `actualDuration` with `baseDuration` to see whether memoisation works, in a profiling build only.',
      'Name the limit of the repair: beyond some number of rows, only showing fewer helps.'
    ],
    sources: [
      ['React Docs: Profiler', 'https://react.dev/reference/react/Profiler'],
      ['React Docs: React Performance tracks and profiling builds', 'https://react.dev/reference/dev-tools/react-performance-tracks'],
      ['React Docs: React Developer Tools', 'https://react.dev/learn/react-developer-tools'],
      ['Chrome DevTools: Performance panel', 'https://developer.chrome.com/docs/devtools/performance']
    ],
    portal: {
      good: [
        'Record one action, count the commits, and separate "too often" from "too slow" with self time and the recorded reason.',
        'In lists look for inline functions and objects that defeat `memo`, state that sits too high, and effects that set state. Then record again.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'devtools'], src: "<DeviceRow key={d.id} device={d} checked={checkedIds.has(d.id)} onToggle={toggle} />\n// not onToggle={() => toggle(d.id)}: a new function defeats memo in every row" }
    }
  });
})();
