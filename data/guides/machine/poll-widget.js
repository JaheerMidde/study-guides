(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('poll-widget', {
    schema: 3,
    id: 'poll-widget',
    track: 'machine',
    order: 34,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Build a poll widget: vote and see the results',
    concepts: ['react', 'optimistic updates', 'accessibility', 'machine coding'],
    build: { time: '40 min', needs: ['Choose one option and vote', 'Results as bars with percentages', 'The vote is shown at once and taken back on an error', 'Several polls on the same page do not disturb each other'], hints: ['Options are a radio group: `fieldset`, `legend` and radio buttons with the same `name`.', 'Store the counts from the server and your own vote separately. Calculate the shown numbers from both.', 'If the request fails, remove your own vote. The counts of the server were never changed, so nothing has to be repaired.'] },
    goal: 'After this guide you can build a poll that reacts at once, never shows wrong numbers after an error, and can be put on any page.',
    ask: ['What do you **store**, and what do you calculate?', 'How do you show the vote **at once**, although the server has not answered?', 'Why do the percentages sometimes not add up to **100**?', 'What makes a **widget** different from a normal component?'],
    plain: 'A question, three answers, a button. After voting, bars appear. The small traps: a slow server, a second click, percentages that add up to 99, and two polls on one page.',
    start: {
      know: 'You know radio buttons, requests with `fetch`, and the four states of a request.',
      need: 'Keep apart what the **server** knows and what **you** have just done. Then an optimistic update is a simple addition, and taking it back is a simple removal.'
    },
    words: [
      ['Radio group', 'Several options of which exactly one can be chosen.'], ['Optimistic update', 'Show the expected result before the server has confirmed it.'], ['Rollback', 'Take the optimistic change back when the request has failed.'], ['Derived value', 'Calculated from the state in each render, for example the percentages.'], ['Largest remainder', 'A method to round percentages so that the sum is exactly 100.'], ['Widget', 'A small independent part that is built into pages that you do not control.'], ['Idempotent', 'Sending the same request twice has the same effect as once.'],
      ['Controlled radio', 'React decides which option is chosen: `checked` and `onChange` belong together.']
    ],
    big: [
      { figure: 'parts' },
      { stepper: 'vote' }
    ],
    lesson: [
      {
        title: 'Data and state',
        body: [
        { word: ['Derived value', 'Sum, percentages and the winner follow from the counts. They are not stored.'] },
        { lines: { title: 'What we get and what we keep', lang: 'js', rows: [
          ["{ id: 'p1', question: '…', options: [{ id: 'a', text: 'Tabs', votes: 12 }, …] }", 'From the server. We never change it ourselves.'],
          ['selected', 'The ticked radio button, before voting.'],
          ['myVote', 'The id for which I have voted, or `null`.'],
          ["status: 'idle' | 'sending' | 'failed'", 'The state of the request.']
        ] } },
        { play: { id: 'derive', title: 'Try it: counts plus my vote', task: 'Set `myVote` to `null`. Which numbers appear, and what had to be repaired?', js: 'const poll = { options: [{ id: \'a\', text: \'Tabs\', votes: 12 }, { id: \'b\', text: \'Spaces\', votes: 7 }] };\nfunction results(poll, myVote) {\n  const rows = poll.options.map(o => ({ ...o, votes: o.votes + (o.id === myVote ? 1 : 0) }));\n  const total = rows.reduce((sum, o) => sum + o.votes, 0);\n  return rows.map(o => ({ text: o.text, votes: o.votes, share: total ? o.votes / total : 0 }));\n}\nconsole.log(results(poll, \'b\'));' } },
        { think: { q: 'Why `total ? … : 0`?', a: 'Without any votes, it would be 0 divided by 0, which is `NaN`. Then the page shows "NaN %", and the bar has no valid width. The first visitor of a new poll would see exactly this.' } }
        ]
      },
      {
        title: 'The options',
        body: [
        { word: ['Radio group', '`fieldset` with the question as `legend`, and radio buttons with the same `name`. The arrow keys work by themselves.'] },
        { word: ['Widget', 'Two polls on one page must not have the same `name`. Otherwise a choice in the first one removes the choice in the second. `useId()` gives a unique name.'] },
        { think: { q: 'Would you vote directly on a click on an option, without a button?', a: 'With radio buttons no: with the keyboard, each arrow key already changes the choice, so somebody would vote by mistake. With a button per option it is possible. Then one click votes, and there should be a way to undo it.' } }
        ]
      },
      {
        title: 'What does the browser do by itself?',
        body: [
          'You use real radio buttons. What do you get for that without writing a line? It is worth knowing, because interviewers like to ask "And if you built it with `div`?".',
          { table: { title: 'For free with `<input type="radio">`', head: ['What', 'How it works'], rows: [
            ['only one can be chosen', 'all with the same `name` belong together'],
            ['arrow keys', 'move to the next option and choose it'],
            ['one Tab for the whole group', 'the browser jumps to the chosen one'],
            ['"Tabs, radio button, 1 of 3, not checked"', 'the screen reader gets all of this'],
            ['a click on the text also chooses', 'because of the `<label>`'],
            ['it is sent along with a form', 'with `name` and `value`'],
            ['`required`', 'the browser asks for a choice']
          ] } },
          'All of these you would have to write yourself with `div`: `role`, `aria-checked`, roving tabindex, four arrow keys, the space bar. That is about sixty lines, and each forgotten one is a fault.',
          { word: ['Controlled radio', '`checked={selected === option.id}` and `onChange={() => setSelected(option.id)}`. React decides, and the browser shows it. If you give `checked` without `onChange`, nobody can choose anything any more.'] },
          { play: { id: 'radio', title: 'Try it: the browser helps', task: 'Click the first one, then use the arrow keys. Then give the third another `name`. What breaks?', html: "<fieldset>\n  <legend>Tabs or spaces?</legend>\n  <label><input type=\"radio\" name=\"p1\" value=\"a\"> Tabs</label><br>\n  <label><input type=\"radio\" name=\"p1\" value=\"b\"> Spaces</label><br>\n  <label><input type=\"radio\" name=\"p1\" value=\"c\"> Whatever the formatter does</label>\n</fieldset>\n<p id=\"out\">nothing chosen</p>\n<script>\n  document.querySelector('fieldset').addEventListener('change', e => { document.querySelector('#out').textContent = 'chosen: ' + e.target.value; });\n</script>" } },
          'How do you style them nicely nevertheless? `accent-color: seagreen` changes the colour with one line. For cards, hide the circle **visually** (not with `display: none`!) and style the label with `label:has(input:checked)`.',
          { think: { q: 'Two polls stand on one page, both with `name="option"`. What happens?', a: 'They become one group. Choosing in one clears the other. So take a name from `useId()`.' } }
        ]
      },
      {
        title: 'Voting at once',
        body: [
        { word: ['Optimistic update', 'We set `myVote` first and send the request afterwards. The page reacts in the same moment.'] },
        { word: ['Rollback', 'In the `catch` we set `myVote` to `null`. The form comes back, with the selection still in it.'] },
        { lines: { title: 'vote', lang: 'jsx', rows: [
          ["if (!selected || status === 'sending') return;", 'Nothing chosen, or already on the way.'],
          ["setMyVote(selected); setStatus('sending');", 'The results appear now, with my vote included.'],
          ['try { await onVote(poll.id, selected);', 'Tell the server.'],
          ["  setStatus('idle'); }", 'Confirmed. Nothing changes on the page.'],
          ["catch { setMyVote(null); setStatus('failed'); }", 'Take it back and say so.']
        ] } },
        { think: { q: 'When would you **not** do this optimistically?', a: 'If a failure is likely or has consequences: a payment, a booking of the last seat. There, wait and show that it is running. A vote nearly always succeeds, and a wrong display for one second harms nobody.' } }
        ]
      },
      {
        title: 'What if the network is slow?',
        body: [
          'Between the click and the answer a lot can happen. Go through the cases in order, because this is exactly what the interviewer will do:',
          { table: { title: 'What if …?', head: ['Case', 'Without care', 'Solution'], rows: [
            ['someone clicks twice', 'two votes are sent', "the guard `if (status === 'sending') return`"],
            ['the server refuses', 'the page shows a vote that does not exist', 'take it back, message, choice remains'],
            ['the answer comes after 20 seconds', 'nobody knows what is going on', 'time limit, then as with a failure'],
            ['the widget has been removed by then', 'the answer arrives for nobody', 'harmless in React, but do not move the focus any more'],
            ['new numbers arrive in between', 'the own vote counts double', 'the server says whether it is included']
          ] } },
          'The last case is the most difficult one. You add 1 to the numbers of the server. If the server already sends numbers **with** your vote, it counts twice:',
          { play: { id: 'twice', title: 'Try it: count the own vote once', task: 'The server now sends `votes: 13` but `myVote: null`. What does that mean?', js: "function shown(poll, pending) {\n  // pending: what I have chosen and the server has not confirmed yet\n  return poll.options.map(o => ({ id: o.id, votes: o.votes + (pending === o.id && poll.myVote !== o.id ? 1 : 0) }));\n}\nconst before = { myVote: null, options: [{ id: 'a', votes: 12 }, { id: 'b', votes: 7 }] };\nconst after = { myVote: 'a', options: [{ id: 'a', votes: 13 }, { id: 'b', votes: 7 }] };\nconsole.log('before the click:   ', JSON.stringify(shown(before, null)));\nconsole.log('sent, no answer yet:', JSON.stringify(shown(before, 'a')));\nconsole.log('confirmed:          ', JSON.stringify(shown(after, 'a')));" } },
          'The rule: the server says in its answer **which vote it has counted**. As long as this differs from yours, you add one. As soon as it is the same, you do not. So it does not matter in which order things arrive.',
          { think: { q: 'After a failure: do you delete the choice as well?', a: 'No. Only the vote is taken back. The chosen option stays, so that one press on "Try again" is enough.' } }
        ]
      },
      {
        title: 'Percentages that add up to 100',
        body: [
        { word: ['Largest remainder', 'Round everything down. Then give the missing points to the options with the largest rest.'] },
        { play: { id: 'round', title: 'Try it: 33 + 33 + 33', task: 'What comes out for `[2, 2, 2, 1]`? Check the sum.', js: 'function percentages(votes) {\n  const total = votes.reduce((a, b) => a + b, 0);\n  if (!total) return votes.map(() => 0);\n  const exact = votes.map(v => v / total * 100);\n  const down = exact.map(Math.floor);\n  let missing = 100 - down.reduce((a, b) => a + b, 0);\n  exact.map((x, i) => [x - down[i], i]).sort((a, b) => b[0] - a[0])\n    .slice(0, missing).forEach(([, i]) => down[i]++);\n  return down;\n}\nconsole.log([1, 1, 1].map(v => Math.round(v / 3 * 100)));\nconsole.log(percentages([1, 1, 1]));\nconsole.log(percentages([5, 3, 1]));' } },
        { think: { q: 'Is it fair that one of three equal options shows 34?', a: 'It looks odd if the counts are visible beside it. Many polls accept a sum of 99 and stay simple. Mention both possibilities, and choose the simple one unless the interviewer asks. The width of the bar should always use the exact value.' } }
        ]
      },
      {
        title: 'The results',
        body: [
        'After voting, a list replaces the form. Each row shows text, percentage and a bar.',
        { ordered: ['The bar is decoration. The numbers stand beside it as text, so the bar gets `aria-hidden`.', 'Mark your own choice in words: "Your vote", and not only with a colour.', 'The form disappears together with the focus. So move the focus to the heading of the results.'] },
        { word: ['Idempotent', 'Design the request as "my vote in poll p1 is b" and not as "add one". Sent twice, it has the same result. It also allows changing the vote.'] },
        { think: { q: 'How does the bar grow smoothly?', a: 'With `transform: scaleX(share)`, `transform-origin: left` and a transition. Changing the `width` would make the browser calculate the layout in each frame. For the first appearance, `@starting-style` gives the start value 0.' } }
        ]
      },
      {
        title: 'Draw the bar well',
        body: [
          'A bar with `width: 34%` is quickly written. Three things make the difference between "works" and "good":',
          { ordered: ['**Do not animate `width`.** It makes the browser calculate the layout at each frame. Take `transform: scaleX(0.34)` with `transform-origin: left`. This only moves a finished picture.', '**A bar of 0 percent** should still be visible as a line. Give the track a colour of its own.', '**Compare with the same scale.** All bars have the same full width. Do not blow up the largest one to 100 percent, unless you say so.'] },
          { play: { id: 'bar', title: 'Try it: a bar that grows', task: 'Replace `scale` by `width`. You see the same, but look at what has to be done for each frame.', html: "<style>\n  .track { background: #ccc; height: 14px; border-radius: 7px; overflow: hidden; margin-bottom: 10px; }\n  .fill { height: 100%; background: seagreen; transform-origin: left; transform: scaleX(var(--part)); animation: grow 600ms ease-out; }\n  @keyframes grow { from { transform: scaleX(0); } }\n  @media (prefers-reduced-motion: reduce) { .fill { animation: none; } }\n</style>\n<div>Tabs: <b>63%</b> (12 votes)</div><div class=\"track\" aria-hidden=\"true\"><div class=\"fill\" style=\"--part: 0.63\"></div></div>\n<div>Spaces: <b>37%</b> (7 votes)</div><div class=\"track\" aria-hidden=\"true\"><div class=\"fill\" style=\"--part: 0.37\"></div></div>" } },
          'Show the number of votes as well. "100 %" with one vote is something quite different from "100 %" with a thousand.',
          "And the order? Leave the options in the order in which they stood in the question. If the list is sorted after voting, everything jumps, and one looks for one's own vote.",
          { think: { q: 'Should one see the results before voting?', a: 'Better not. People tend to follow the majority, and then the poll measures itself. Offer a link "See results without voting" if necessary.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Voting only once', body: [
        'The browser alone cannot guarantee this. `localStorage` remembers the vote, but everybody can delete it. The server decides: per account, or roughly per device and address. An answer 409 means "already voted", and then the widget shows the results instead of an error.'
      ] },
      { title: 'A retry must not count twice', body: [
        'If the answer of the server gets lost, the browser cannot know whether the vote arrived, so it sends again. With `PUT /polls/p1/my-vote` and the body `{ "option": "b" }`, the second request writes the same row. With `POST /polls/p1/votes`, it would add another one.'
      ] },
      { title: 'Building it into foreign pages', body: [
        'An iframe isolates styles and code completely, but its height has to be reported to the page with `postMessage`. A custom element with shadow DOM protects the styles and is lighter. In both cases, one small script tag creates it, and `data-poll="p1"` says which one.'
      ] },
      { title: 'Live numbers', body: [
        'For a live event, Server-Sent Events send new counts. The rule from step 1 helps again: replace `poll`, and `myVote` stays separate. Take care that your vote is not counted twice once the counts of the server contain it. The answer should say whether it does.'
      ] }
    ],
    walk: [
      'The complete widget:',
      { code: { label: 'Poll.jsx', lang: 'jsx', src: 'function Poll({ poll, onVote }) {\n  const name = useId();\n  const heading = useRef(null);\n  const [selected, setSelected] = useState(null);\n  const [myVote, setMyVote] = useState(null);\n  const [status, setStatus] = useState(\'idle\');\n\n  async function vote(event) {\n    event.preventDefault();\n    if (!selected || status === \'sending\') return;\n    setMyVote(selected);\n    setStatus(\'sending\');\n    try {\n      await onVote(poll.id, selected);\n      setStatus(\'idle\');\n    } catch {\n      setMyVote(null);\n      setStatus(\'failed\');\n    }\n  }\n\n  useEffect(() => { if (myVote) heading.current.focus(); }, [myVote]);\n\n  if (myVote) {\n    const votes = poll.options.map(o => o.votes + (o.id === myVote ? 1 : 0));\n    const total = votes.reduce((a, b) => a + b, 0);\n    return (\n      <section>\n        <h3 ref={heading} tabIndex={-1}>{poll.question}</h3>\n        <ul>\n          {poll.options.map((o, i) => (\n            <li key={o.id}>\n              {o.text}: {Math.round(votes[i] / total * 100)} % {o.id === myVote && <b>(your vote)</b>}\n              <div className="bar" aria-hidden="true" style={{ transform: `scaleX(${votes[i] / total})` }} />\n            </li>\n          ))}\n        </ul>\n        <p>{total} votes</p>\n      </section>\n    );\n  }\n\n  return (\n    <form onSubmit={vote}>\n      <fieldset>\n        <legend>{poll.question}</legend>\n        {poll.options.map(o => (\n          <label key={o.id}>\n            <input type="radio" name={name} value={o.id} checked={selected === o.id} onChange={() => setSelected(o.id)} />\n            {\' \'}{o.text}\n          </label>\n        ))}\n      </fieldset>\n      <button aria-disabled={!selected}>Vote</button>\n      <p role="status">{status === \'failed\' && \'Your vote was not saved. Please try again.\'}</p>\n    </form>\n  );\n}', notes: ['**`total` cannot be 0 here**, because my own vote is always included.', '**The focus** moves in an effect, since the heading exists only after the commit.', '**After an error** the form is there again, and `selected` still holds the choice.', '**`onVote` is a prop**, so the widget knows nothing about the address of the server.'] } }
    ],
    mistakes: [
      { wrong: 'Increasing `votes` in the data after a click.', right: 'Keep your vote separately and add it while rendering. Then taking it back is one line.' },
      { wrong: 'The same `name` for all polls.', right: '`useId()` for each one.' },
      { wrong: '`votes / total` without thinking of 0.', right: 'Handle the empty poll.' },
      { wrong: 'Only a coloured bar for the result.', right: 'Percentage and text, the bar in addition.' },
      { wrong: 'Adding the own vote although the server has already counted it.', right: 'Let the answer say which vote is included, and only add one if yours is missing.' }
    ],
    say: [
      'I separate server data from local state. The counts come from the server and are never mutated. My own vote is a separate value, and the displayed numbers are derived from both.',
      'So the optimistic update is setting my vote before the request, and the rollback is setting it back to null.',
      'The options are a radio group in a fieldset, with a unique name per instance. After voting I move the focus to the results heading, and every bar has its value as text.',
      'The server enforces one vote per user, and the request is idempotent, so a retry cannot count twice.'
    ],
    follow: [
      ['How would you use `useOptimistic` here?', '`const [vote, setVote] = useOptimistic(myVote)` inside an Action. React shows the optimistic value while the Action runs and drops it by itself afterwards. If it succeeded, I set the real state in the Action, otherwise the old value is back.'],
      ['How do you allow changing the vote?', 'A button "Change vote" sets `myVote` to `null` and keeps `selected`. The request says "my vote is b", so the server replaces the old one.'],
      ['How do you test the failure?', 'I pass an `onVote` that rejects. Then I check that the results are shown first, and that afterwards the form is back with the message and the old choice.'],
      ['What if there are 50 options?', 'Then it is no longer a poll but a search problem. I would sort the results by votes, show the first ten and offer the rest behind a button.'],
      ['Why real radio buttons and not `div`?', 'I get the group, the arrow keys, one tab stop, the names for screen readers and sending for free. The look can be changed completely with CSS.'],
      ['New numbers arrive while my vote is on its way. What do you show?', 'The numbers of the server, plus one only if its answer does not yet contain my vote.']
    ],
    quiz: [
      ['What is stored separately from the server data?', 'My own vote.'],
      ['How is an optimistic vote taken back?', '`setMyVote(null)`.'],
      ['Why `useId` for the radio buttons?', 'So that several polls do not share one group.'],
      ['What is 0 divided by 0 in JavaScript?', '`NaN`.'],
      ['Where does the focus go after voting?', 'To the heading of the results.'],
      ['What does the shared `name` of radio buttons do?', 'It makes them one group: only one can be chosen, and the arrow keys move inside it.']
    ],
    takeaways: [
      'Server data and own vote separately.',
      'Optimistic means: add while rendering.',
      'Radio group with a unique name.',
      'Numbers as text, bars as decoration.',
      'The server counts each person once.'
    ],
    figures: [
      { id: 'parts', viewBox: '0 0 360 160', title: 'Two sources, one picture', desc: 'poll with votes and myVote are combined into the shown results.', caption: 'If the request fails, only the yellow box is emptied. The green one was never touched.',
        svg: `${B(4, 14, 150, 50, 'f-green', 'poll (server)', '12 and 7')}${B(4, 92, 150, 50, 'f-yellow', 'myVote', 'b')}${A('M156 40 L206 68')}${A('M156 116 L206 90')}${B(210, 50, 146, 58, 'f-blue', 'shown', '12 and 8')}` }
    ],
    steppers: [
      { id: 'vote', viewBox: '0 0 360 130', title: 'A vote with a slow server', desc: 'Click shows the result at once; server confirms or fails; on failure the form is back.',
        svg: frames([['form', 'idle', 'f-blue', 'Somebody has chosen "Spaces" and presses "Vote".'], ['results', 'sending', 'f-yellow', 'The results appear at once, with the own vote. The request is running.'], ['results', 'confirmed', 'f-green', 'The server has saved it. Nothing changes on the page.'], ['form and message', 'failed', 'f-red', 'Or the request fails: the vote is taken back, the form is there again, with a message.']].map(([a, b, c, t]) => [t, `${B(20, 36, 190, 56, c, a)}${B(230, 36, 116, 56, 'f-grey', 'request', b)}`])) }
    ],
    demos: [],
    prereqs: [['star-rating', 'a radio group with its own look'], ['contact-form', 'the states of a request'], ['progress-bar', 'bars and numbers']],
    related: ['star-rating', 'optimistic-add-to-cart-server-actions', 'react19-forms-actions', 'progress-bar', 'custom-element'],
    staff: ['Ask first: who may vote, how often, and who sees the results before voting?', 'Showing results before the vote influences the result. This is a product question.', 'For foreign pages: plan size, isolation and versioning from the start.'],
    sources: [
      ['React: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['React: useId', 'https://react.dev/reference/react/useId'],
      ['W3C ARIA APG: Radio group pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/'],
      ['MDN: Idempotent', 'https://developer.mozilla.org/en-US/docs/Glossary/Idempotent']
    ],
    portal: { good: ['Keep server counts and `myVote` apart and add them while rendering. Optimistic: set `myVote` before the request. Rollback: set it to `null`.', 'Radio group with a unique name from `useId`, percentages as text, focus to the results, idempotent request, and the server enforces one vote.'], code: { lang: 'jsx', tags: ['react', 'optimistic', 'machine coding'], src: 'async function vote() {\n  setMyVote(selected);                 // shown at once\n  setStatus(\'sending\');\n  try { await onVote(poll.id, selected); setStatus(\'idle\'); }\n  catch { setMyVote(null); setStatus(\'failed\'); }   // rollback\n}\nconst votes = poll.options.map(o => o.votes + (o.id === myVote ? 1 : 0));\nconst total = votes.reduce((a, b) => a + b, 0);' } }
  });
})();
