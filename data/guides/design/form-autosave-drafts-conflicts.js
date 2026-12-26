(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the tablet, the server, the office computer, a remark.
  const fr = (what, tab, tabS, srv, off, offS, arrow, note, tk = 'f-blue', ok = 'f-grey') => `${T(12, 20, what, 'd-warn')}
    ${[[12, 'Yara, tablet', tab, tabS, tk], [264, 'server', srv, '', 'f-green'], [516, 'Teo, office', off, offS, ok]].map(([x, n, v, s, f]) => `${T(x, 48, n, 'd-dim')}${B(x, 56, 192, 70, f, [v[0], M], [v[1], M])}${s ? T(x + 96, 144, s, S + ' d-mid') : ''}`).join('')}
    ${arrow.map(([k, t]) => k === 'tab' ? A('M206 78 H260') + T(233, 70, t, S + ' d-mid') : k === 'tabBack' ? A('M260 106 H208', '-good') + T(233, 122, t, S + ' d-mid') : k === 'off' ? A('M514 78 H460') + T(487, 70, t, S + ' d-mid') : A('M460 106 H512', '-good') + T(487, 122, t, S + ' d-mid')).join('')}${T(12, 178, note)}`;

  registerGuide('form-autosave-drafts-conflicts', {
    schema: 2,
    id: 'form-autosave-drafts-conflicts', track: 'design', order: 16, level: 'Medium',
    title: 'Design autosave for a long form: drafts, conflicts and lost connections',
    concepts: ['architecture', 'reliability', 'storage', 'ux'],
    verified: '2026-12-25',
    goal: 'In a small perfume house, each scent has a card with forty fields. Yara fills it in on a tablet in the laboratory, where the network is bad. Teo corrects the name on the computer in the office. In the evening the card has the old name again, and a paragraph by Yara is gone. By the end of this guide you will be able to design an autosave that loses nothing: it decides when to save, sends one save at a time, notices when somebody else was faster, brings both changes together, and always tells the truth about where your words are.',
    question: ['Design autosave for a long form.'],
    ask: [
      'A form has **forty fields**. When do you save, and what do you send?',
      'A save is slow, and the person types on. How do you prevent that the **old** text wins?',
      'The same form is open on **two devices**. Both save. What happens?',
      'The **battery** is empty in the middle of a sentence. What is left?'
    ],
    plain: 'You write, and it is saved. If the network is gone, it is kept on your device, and the page says so. If somebody else has changed another field, you see both changes. Only if you both changed the same field, you are asked.',
    expects: [
      'That there are **two copies**: at once on the device, a little later on the server.',
      'That you save after a pause, but also when there is **no** pause.',
      'That only one save is on the way at any time.',
      'That the server refuses to write over a version you have not seen, and that you can **merge**.',
      'That the words on the page are honest: "Saved" means saved on the server.'
    ],
    words: [
      ['Draft', 'The form as the person sees it now, finished or not.'],
      ['Base', 'The last version that the server has confirmed to us.'],
      ['Version', 'A number that grows with each save on the server.'],
      ['Debounce', 'To wait until somebody has paused.'],
      ['Conditional write', 'Write only if the version is still the one that I know.'],
      ['409, 412', 'The status codes for "somebody was faster". 412 belongs to the header `If-Match`.'],
      ['Three-way merge', 'To compare two new versions with the one that both began with.'],
      ['Conflict', 'Both have changed the same field, to different values.'],
      ['`localStorage`', 'A small store in the browser that keeps text over a restart.'],
      ['IndexedDB', 'A larger store in the browser, which does not hold up the page.'],
      ['`visibilitychange`', 'The event when a page is hidden: another tab, another app, closed.'],
      ['`keepalive`', 'An option of `fetch`: the request may finish after the page is gone.'],
      ['Backoff', 'To wait longer before each new attempt.'],
      ['Publish', 'To make a draft valid for everybody. Never done by autosave.']
    ],
    prereqs: [
      ['multi-step-form-wizard', 'keeping answers on the device, step by step'],
      ['debounce', 'waiting for a pause'],
      ['frontend-api-client', 'what we know when no answer comes']
    ],
    analogy: {
      title: 'the card in the safe',
      paras: [
        'Before there were tablets, the card of each scent lay in a **safe**. Yara never wrote on it in the laboratory. Yara had a notepad, and every word was on the notepad at once. When there was a quiet moment, a helper ran to the safe with a list: "Card 12, I last saw version 7. Please change the top note to bergamot." There was only **one helper**. While the helper was on the way, Yara went on writing on the notepad, and gave the next list to the helper when they were back.',
        'At the safe, the clerk looked at the version. If it said 7, the change was written, and the card became version 8. If it said 8 already, because Teo had been there, the clerk wrote **nothing** and gave the helper a copy of the new card. Yara laid three papers side by side: the old card, the own notes and the new card. Teo had changed only the name? Then both changes fit. Both had changed the top note? Then Yara had to talk to Teo.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 196', title: 'Two copies, two speeds',
        desc: 'A letter that is typed goes to the draft on the screen, at once into the store on the device, and after a pause to the server. The words on the page for each: kept on this device, saving, saved.',
        caption: 'The copy on the device protects against the battery. The copy on the server protects against losing the device.',
        svg: `${B(12, 70, 130, 56, 'f-grey', ['a letter', 'd-bold'])}${A('M144 98 H186')}${B(190, 70, 130, 56, 'f-blue', ['draft', 'd-bold'], ['on the screen', S])}${A('M322 86 L386 50')}${A('M322 110 L386 146')}
          ${B(390, 20, 150, 56, 'f-yellow', ['this device', 'd-bold'], ['at once', S])}${B(390, 120, 150, 56, 'f-green', ['server', 'd-bold'], ['after a pause', S])}${T(556, 53, '"Kept on this device"', 'd-warn d-small')}${T(556, 153, '"Saved"', 'd-good d-small')}`
      },
      {
        id: 'when', viewBox: '0 0 720 222', title: 'After a pause, but not later than ten seconds',
        desc: 'Two time lines of 30 seconds. Above, somebody types with pauses, and a save follows 1.5 seconds after each pause begins. Below, somebody types without a pause for 25 seconds, and saves happen after 10 and 20 seconds and after the end.',
        caption: 'With the pause alone, the quickest writers would be the **least** protected.',
        svg: `${[['with pauses', [[0, 5], [9, 13], [20, 24]], [6.5, 14.5, 25.5], 40], ['without a pause', [[0, 25]], [10, 20, 26.5], 130]].map(([t, typing, saves, y]) => `${T(12, y + 16, t, 'd-bold')}${typing.map(([a, b]) => B(170 + a * 17.5, y, (b - a) * 17.5, 26, 'f-blue', ['typing', 'd-small'])).join('')}${saves.map(s => `${A(`M${170 + s * 17.5} ${y + 60} V${y + 32}`, '-good')}`).join('')}${T(12, y + 58, 'saves', 'd-good')}`).join('')}${T(170, 214, '0 s', S)}${T(695, 214, '30 s', S + ' d-end')}`
      },
      {
        id: 'cases', viewBox: '0 0 720 232', title: 'Three papers side by side',
        desc: 'A table with four fields. Name: base No. 12, mine No. 12, theirs Harbour, result Harbour, only they changed it. Base note: base cedar, mine vetiver, theirs cedar, result vetiver, only I changed it. Heart: base rose, mine iris, theirs iris, result iris, both the same. Top note: base lemon, mine bergamot, theirs orange: ask.',
        caption: 'Without the first column you cannot tell who has changed what. So **keep the base**.',
        svg: `${['field', 'base', 'mine', 'theirs', 'result'].map((t, i) => T(12 + i * 142, 24, t, 'd-dim')).join('')}${[['name', 'No. 12', 'No. 12', 'Harbour', 'Harbour', 3, 'f-green'], ['base note', 'cedar', 'vetiver', 'cedar', 'vetiver', 2, 'f-green'], ['heart', 'rose', 'iris', 'iris', 'iris', 0, 'f-green'], ['top note', 'lemon', 'bergamot', 'orange', 'ask', 5, 'f-red']].map((r, i) => `${T(12, 62 + i * 48, r[0], 'd-bold')}${[1, 2, 3].map(k => B(150 + (k - 1) * 142, 40 + i * 48, 130, 36, r[k] !== r[1] ? 'f-yellow' : 'f-grey', [r[k], 'd-small'])).join('')}${B(576, 40 + i * 48, 132, 36, r[6], [r[4], 'd-bold'])}`).join('')}`
      },
      {
        id: 'self', viewBox: '0 0 720 224', title: 'A conflict with yourself',
        desc: 'Yara types berga. The save with version 1 arrives and becomes version 2, but the answer is lost. Yara types on: bergamot. The next save says version 1 again and is refused: the server has version 2 with berga. A simple merge sees base lemon, mine bergamot, theirs berga, and asks Yara about their own word. With a list of what was sent, the client knows that berga is their own.',
        caption: 'Remember what you have **sent without an answer**. If the server has exactly this, it is not somebody else.',
        svg: `${B(12, 16, 200, 44, 'f-blue', ['sends "berga", version 1', 'd-small'])}${A('M214 38 H336')}${B(340, 16, 180, 44, 'f-green', ['version 2: "berga"', M])}${A('M340 78 L236 78', '-bad')}${T(222, 83, 'x', 'd-bad d-mid')}${T(350, 83, 'the answer is lost', 'd-bad')}
          ${B(12, 104, 200, 44, 'f-blue', ['sends "bergamot", version 1', 'd-small'])}${A('M214 126 H336')}${B(340, 104, 180, 44, 'f-red', ['refused: I have 2', 'd-small'])}
          ${T(12, 190, 'simple merge:', 'd-bold')}${T(140, 190, '"Somebody else has written berga"', 'd-bad')}${T(12, 214, 'with the list:', 'd-bold')}${T(140, 214, 'berga is mine, so send bergamot with version 2', 'd-good')}`
      },
      {
        id: 'words', viewBox: '0 0 720 228', title: 'What the page says',
        desc: 'Five states with their words. waiting and saving: Saving. saved: Saved, 14:02. offline: No connection. Your text is kept on this device. conflict: Teo has changed the top note as well, please choose. not kept: Your text cannot be saved at the moment, do not close this page.',
        caption: 'Only the last one may stop somebody from leaving. The others are quiet lines of text.',
        svg: `${[['waiting, saving', '"Saving"', 'f-grey', 'one word for both'], ['saved', '"Saved, 14:02"', 'f-green', 'only after the answer'], ['offline', '"Kept on this device"', 'f-yellow', 'not an error, go on writing'], ['conflict', '"Teo has changed the top note as well"', 'f-yellow', 'a choice beside the field'], ['not kept', '"Do not close this page"', 'f-red', 'device and server both fail']].map(([a, b, f, c], i) => `${B(12, 8 + i * 43, 140, 34, f, [a, 'd-small'])}${T(168, 30 + i * 43, b, 'd-bold')}${T(708, 30 + i * 43, c, 'd-dim d-end')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'evening', viewBox: '0 0 720 194', title: 'Two people, one card',
      desc: 'Seven frames with the tablet of Yara, the server and the computer of Teo. Both open version 1, Teo saves the name, Yara saves the base note with the old version and is refused, the client merges and sends again, both change the top note, Yara is asked, and Yara decides.',
      svg: `<g class="step-frame" data-caption="Step 1: both open the card. Both know version 1. It is the base for all later comparisons.">${fr('both open card 12', ['name No. 12', 'base cedar'], 'knows version 1', ['version 1', 'No. 12, cedar'], ['name No. 12', 'base cedar'], 'knows version 1', [], 'Nobody has changed anything yet.')}</g>
        <g class="step-frame" data-caption="Step 2: Teo changes the name. The save says: I know version 1. That is right, so the server writes it and has version 2.">${fr('Teo saves the name', ['name No. 12', 'base cedar'], 'knows version 1', ['version 2', 'Harbour, cedar'], ['name Harbour', 'base cedar'], 'knows version 2', [['off', 'if 1'], ['offBack', '2']], 'Only the changed field is sent.')}</g>
        <g class="step-frame" data-caption="Step 3: Yara changes the base note, and the save also says: I know version 1. The server refuses and sends its version 2 back.">${fr('Yara saves the base note', ['name No. 12', 'base vetiver'], 'knows version 1', ['version 2', 'Harbour, cedar'], ['name Harbour', 'base cedar'], 'knows version 2', [['tab', 'if 1'], ['tabBack', '409, 2']], 'Refused. Nothing was written over.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 4: the client compares three versions. Teo changed the name, Yara the base note. Both fit, and the save goes out again with version 2.">${fr('merged and sent again', ['name Harbour', 'base vetiver'], 'knows version 3', ['version 3', 'Harbour, vetiver'], ['name Harbour', 'base cedar'], 'knows version 2', [['tab', 'if 2'], ['tabBack', '3']], 'Yara was not asked. Teo will see vetiver with the next save.')}</g>
        <g class="step-frame" data-caption="Step 5: now both change the top note. Teo is faster, and the server has orange.">${fr('both change the top note', ['top bergamot', 'base vetiver'], 'knows version 3', ['version 4', 'top orange'], ['top orange', 'base vetiver'], 'knows version 4', [['off', 'if 3'], ['offBack', '4']], 'The client of Teo has merged vetiver before this save.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: the save of Yara is refused. This time both have changed the same field. The page asks, beside the field, and goes on saving all other fields.">${fr('a real conflict', ['mine: bergamot', 'theirs: orange'], 'please choose', ['version 4', 'top orange'], ['top orange', 'base vetiver'], 'knows version 4', [['tabBack', '409, 4']], 'No window over the whole form. Only this field waits.', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: Yara writes orange and bergamot. It is a normal change with version 4 as its base, and becomes version 5.">${fr('Yara decides', ['top: orange and', 'bergamot'], 'knows version 5', ['version 5', 'both'], ['top orange', 'base vetiver'], 'knows version 4', [['tab', 'if 4'], ['tabBack', '5']], 'Nothing was lost without somebody knowing it.', 'f-green')}</g>`
    }],
    bigPicture: [
      'The first idea for autosave is three lines: wait for a pause, then send the form. It works on the desk of the developer. In the perfume house, it loses the name that Teo has written, because Yara\'s tablet sends all forty fields with the old name among them.',
      { figure: 'two' },
      'The design has four parts. **When** to save. **One** save at a time. **What** to do if somebody was faster. And what the page **says**. Each part is small. Most lost texts come from leaving one of them out.',
      'We do not design a text that ten people write in at the same time, letter by letter. That is another problem, with other tools. Here a card has fields, and two people rarely change the same one.'
    ],
    stepsIntro: [
      'We begin with a letter that Yara types and follow it to the server, and then we make the day worse and worse.'
    ],
    steps: [
      {
        title: 'keep each letter on the device',
        body: [
          'The fastest store is the device. After each change we write the draft into `localStorage`, together with its **base**, the last version from the server. If the battery dies, the next start finds both.',
          'Why the base too? Because the card may have changed on the server in the meantime. With the base we can still say what Yara has changed and what Teo has changed. A draft without its base is a riddle.',
          '`localStorage` is fine for a form with some thousand letters. It writes while the page waits, so for long texts or pictures take IndexedDB. And it can fail: full, or switched off. Then the page has to know it, because one of the two copies is missing.',
          'On a computer that several people use, the drafts must go at the logout. A formula is a secret.'
        ]
      },
      {
        title: 'save after a pause, or after ten seconds',
        body: [
          { figure: 'when' },
          'A save for each letter would be hundreds of requests. So we wait until nothing has come for 1.5 seconds. But Yara can write for five minutes without such a pause. So there is a second limit: ten seconds after the first change that is not saved, it goes out, pause or not.',
          'We send only the **changed fields**. This is smaller, but that is not the reason. Forty fields would also carry the old name, and a merge on the server could not see that Yara never touched it.',
          'And a draft may be **wrong**. "Percent: 1" is on its way to 12. Autosave takes everything, also what is not finished. Strict checks come with "Publish", which is a button, and which autosave never presses.'
        ]
      },
      {
        title: 'send one save at a time',
        body: [
          'The first save is slow, Yara types on, and the second one is quick. If both are on the way, the old text can arrive last and win.',
          'So there is **one** helper. While a save is on the way, changes only go into the draft. When the answer is there, we compare: is the draft different from what was confirmed? If yes, the next save is planned. We do not need a list of waiting saves, because the newest draft contains everything.',
          'A flag called `dirty` is often used for this, and it is often wrong: somebody sets it to false after the answer, although new letters have come in the meantime. We have no flag. "Is there anything to save?" is **calculated**, by comparing draft and base. A calculation cannot be forgotten.'
        ]
      },
      {
        title: 'never write over what you have not seen',
        body: [
          'Now Teo joins. The rule is on the server: each save says which version it knows, and the server writes only if this is still the current one. In a database it is one line: `UPDATE … WHERE id = 12 AND version = 7`. If no row was changed, somebody was faster. The answer is 409 with the current card. With standard HTTP it is `If-Match` and 412.',
          { stepper: 'evening' },
          'Many answers stop here: "Then we show a conflict." But 409 only says that **something** has changed. If each 409 opened a window with a question, Yara would be asked ten times a day about fields that they never touched.'
        ]
      },
      {
        title: 'lay three papers side by side',
        body: [
          { figure: 'cases' },
          'For each field we look at three values: the base, mine and theirs. If only one side has changed it, that side wins. If both have written the same, it is fine. Only if both have changed it **differently**, a person must decide.',
          'After the merge, their version is the new base, and our changes go out again at once. For Yara nothing has happened, only the name at the top of the card is now "Harbour". Do not hide this completely: a short sign beside the name, "changed by Teo", is polite.',
          'A real conflict stays at its field. All other fields go on being saved. Show both values and let Yara choose, or write something third. Never throw one away and say so later.'
        ]
      },
      {
        title: 'do not argue with yourself',
        body: [
          { figure: 'self' },
          'Lost connections bring a special case. The save arrives, the answer does not. Yara types on, and the next save still says version 1. The server refuses, rightly, and the merge says: "Somebody has changed the top note to *berga*." It was Yara.',
          'This happens on bad networks every day, and people lose their trust: "It asks me about my own words." The remedy is a short list for each field: **what have I sent without getting an answer?** If the server has exactly one of these values, it is mine, and there is no conflict.',
          'If there is no answer at all, we try again after 2, 4, 8 seconds and so on, up to a minute. When the browser says that the network is back, or when Yara types and pauses, we try at once. In our test with 30 rounds of lost requests, lost answers and two devices, each last word was on the server at the end, and nobody was asked for nothing.'
        ]
      },
      {
        title: 'say the truth, and let people leave',
        body: [
          { figure: 'words' },
          '"Saved" has one meaning: the server has confirmed it. If the text is only on the tablet, say this, because Yara may want to go on at the computer. And give the time, because "Saved" alone could be from yesterday. For screen readers, the line is a `role="status"`, and it should not speak at each pause. "Saved" once after a longer time, a lost connection and a conflict are worth a word.',
          'When the page is **hidden**, we save at once, without waiting for the pause. `visibilitychange` is the last event that phones send reliably. The request gets `keepalive`, so it may finish after the page is gone, as long as it is smaller than 64 KB. If it does not arrive, the copy on the device is still there.',
          'So there is no need for the question "Do you really want to leave this page?" Keep it for the one case in which neither the device nor the server has the text.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How much is enough?' },
      { table: { title: 'Not each form needs all of it', head: ['Form', 'What you need'], rows: [['a search or a login', 'nothing'], ['a comment, a letter', 'a copy on the device'], ['a long form of one person', 'device, server, one save at a time'], ['a card that several people edit', 'also versions and the merge by field'], ['a text that people write in together', 'another design: a library with a shared data type (CRDT), such as Yjs']] } },
      'In an interview, ask first: "Can two people, or one person with two devices, edit the same thing?" If the answer is no for ever, half of the work falls away. Then ask again, because one person with two tabs is two devices.'
    ],
    staffIntro: 'A senior answer adds four things: two tabs on one device, a history, the change of the form itself, and the numbers that show whether it works.',
    staffPoints: [
      { title: 'Two tabs, one store', body: [
        'Two tabs with the same card share the copy on the device, and each one writes over the draft of the other. The simplest answer is a lock: `navigator.locks.request("card-12", …)`. The first tab gets it and may write. The second one shows the card for reading, with the sentence "You are editing this card in another tab" and a button to take over. This is easier to understand than any merge inside of one browser.'
      ] },
      { title: 'A history is the best protection', body: [
        'Merging can be right for each field and wrong as a whole: Yara lowers the percentage, Teo changes the oil, and together the scent is too strong. No program sees this. So keep old versions on the server, for example one for each hour and each person, and let people look and go back. A step back is a normal new version, and not a deletion.',
        { callout: { kind: 'staff', paras: ['Then a mistake in your merge is an annoyance and not a loss. This one decision allows you to keep the rest simple.'] } }
      ] },
      { title: 'The form changes too', body: [
        'A draft on a tablet can be weeks old. In the meantime, the field "base note" was split into two. Write the number of the form into the draft, and have a small function for each step from one number to the next. If a draft cannot be read any more, do not delete it. Show it as text, so that Yara can copy the sentences out.'
      ] },
      { title: 'How do you know that it works?', body: [
        'People report lost text rarely and late. So measure: how long is a change only on the device, how often is a save refused, how many of these end in a question, and how often is a draft from the device newer than the server at the start? A rising last number means that saves do not arrive. And look at one funny one: how often do people press a button "Save" that is not needed? It tells you whether they trust the word "Saved".'
      ] }
    ],
    walks: [
      { label: 'merge.js: three versions become one', lang: 'js',
        code: `// merge.js: three versions of a form become one
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function changes(from, to) {                      // only the fields that are different
  return Object.fromEntries(Object.entries(to).filter(([name, value]) => !same(value, from[name])));
}

// base: what we both began with, mine: my form now, theirs: what the server has now
// sent: values of mine that may have arrived without an answer
export function merge(base, mine, theirs, sent = {}) {
  const fields = {}, conflicts = [];
  for (const name of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
    const iChanged = !same(mine[name], base[name]);
    const theyChanged = !same(theirs[name], base[name]) && !(sent[name] ?? []).some(value => same(value, theirs[name]));
    fields[name] = iChanged ? mine[name] : theirs[name];
    if (iChanged && theyChanged && !same(mine[name], theirs[name])) conflicts.push(name);
  }
  return { fields, conflicts };
}`,
        notes: [
          'A conflict keeps **my** value in the form. The other one is shown beside it, so nobody sees the own words disappear.',
          'Values are compared as JSON, so a list of ingredients counts as one value. If two people add to the same list, you need a merge for lists, by the id of each entry.'
        ] },
      { label: 'autosave.js: when, one at a time, and what then', lang: 'js',
        code: `// autosave.js: when to save, one at a time, and what to do with the answer
import { changes, merge } from './merge.js';

export function createAutosave({ doc, kept, send, keep = () => {}, show = () => {}, pause = 1500, most = 10_000 }) {
  let base = kept?.base ?? doc;                          // { version, fields } that the server has confirmed
  let draft = kept?.draft ?? doc.fields;                 // the form as the person sees it
  let sent = kept?.sent ?? {};                           // { field: [values] } without an answer yet
  let theirs = {};                                       // fields that need a decision: { field: their value }
  let timer, since = null, running = false, tries = 0;

  const open = () => Object.fromEntries(Object.entries(changes(base.fields, draft)).filter(([name]) => !(name in theirs)));
  function tell(state) { keep({ base, draft, sent }); show({ state, draft, theirs }); }
  function rest() { tell(Object.keys(theirs).length ? 'conflict' : 'saved'); }

  function plan() {                                      // after a pause, but not later than "most"
    clearTimeout(timer);
    since ??= Date.now();
    timer = setTimeout(save, Math.max(0, Math.min(pause, since + most - Date.now())));
  }
  function take(now) {                                   // the server has something newer
    const { fields, conflicts } = merge(base.fields, draft, now.fields, sent);
    [base, draft] = [now, fields];
    for (const name of conflicts) theirs = { ...theirs, [name]: now.fields[name] };
  }

  async function save(options) {
    if (running) return;                                 // the end of the running one looks again
    clearTimeout(timer); since = null;
    const fields = open();
    if (!Object.keys(fields).length) return rest();
    running = true;
    for (const [name, value] of Object.entries(fields)) sent = { ...sent, [name]: [...(sent[name] ?? []), value] };
    tell('saving');
    try {
      const answer = await send({ version: base.version, fields }, options);
      if (answer.saved) base = { version: answer.version, fields: { ...base.fields, ...fields } };
      else take(answer.doc);
      [tries, sent, running] = [0, {}, false];
      if (!Object.keys(open()).length) return rest();
      tell('waiting');
      if (answer.saved) plan(); else save();             // merged: send it at once with the new version
    } catch {
      running = false;
      tell('offline');
      timer = setTimeout(save, Math.min(60_000, 1000 * 2 ** ++tries));
    }
  }

  if (kept && doc.version !== base.version) take(doc);   // opened again, and somebody was faster
  if (Object.keys(open()).length) plan();
  return {
    change(name, value) { draft = { ...draft, [name]: value }; tell(running ? 'saving' : 'waiting'); if (!running) plan(); },
    decide(name, value) { const { [name]: _, ...others } = theirs; theirs = others; draft = { ...draft, [name]: value }; tell('waiting'); save(); },
    now: save,                                           // the network is back, or the page is going away
    get draft() { return draft; },
    get theirs() { return theirs; },
  };
}`,
        notes: [
          '`since` is the time of the first change that has not been sent. The next save is planned for the pause, but never later than `most` after it.',
          'There is no `dirty`. `open()` compares draft and base each time it is needed.',
          'After a merge the save goes out at once. If yet another person was faster, it is refused again and merged again. Each round takes in one version, so it comes to an end.'
        ] },
      { label: 'server.js: the one rule on the other side', lang: 'js',
        code: `// server.js: the one rule on the other side: nobody writes over a version that they have not seen
export function createDrafts(fields) {
  let doc = { version: 1, fields };
  return {
    read: () => doc,
    write({ version, fields: changed }) {                // in a database: UPDATE ... WHERE version = :version
      if (version !== doc.version) return { saved: false, doc };           // HTTP 409, or 412 with If-Match
      doc = { version: version + 1, fields: { ...doc.fields, ...changed } };
      return { saved: true, version: doc.version };
    },
  };
}`,
        notes: [
          'Reading the version and writing must be **one** step. If your code first reads, then compares and then writes, two saves can pass between.'
        ] },
      { label: 'connect.js: the browser around it', lang: 'js',
        code: `// connect.js: the browser around it
import { createAutosave } from './autosave.js';

export function connect({ id, doc, show }) {
  const place = \`draft:\${id}\`;
  const autosave = createAutosave({
    doc, show, kept: JSON.parse(localStorage.getItem(place)),
    keep(state) {                                        // each letter, on this device
      try { localStorage.setItem(place, JSON.stringify(state)); }
      catch { show({ state: 'not kept' }); }             // full, or forbidden: say so
    },
    async send(body, { last = false } = {}) {
      const response = await fetch(\`/drafts/\${id}\`, {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
        keepalive: last, signal: last ? undefined : AbortSignal.timeout(15_000),
      });
      if (response.status === 409) return { saved: false, doc: await response.json() };
      if (!response.ok) throw new Error(\`status \${response.status}\`);
      return { saved: true, ...(await response.json()) };
    },
  });
  const hidden = () => { if (document.visibilityState === 'hidden') autosave.now({ last: true }); };
  const online = () => autosave.now();
  document.addEventListener('visibilitychange', hidden);
  addEventListener('online', online);
  return Object.assign(autosave, { stop() { document.removeEventListener('visibilitychange', hidden); removeEventListener('online', online); } });
}`,
        notes: [
          'If a save is already on the way when the page is hidden, no second one goes out. What was typed since then is on the device and is sent at the next start.',
          'A 403 or 404 is treated like a lost connection here. In a real app, stop trying and say what has happened: the card was deleted, or the visit has run out.'
        ] },
      { label: 'save.test.js: pauses, two devices, bad days', lang: 'js',
        code: `// save.test.js
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createAutosave } from './autosave.js';
import { connect } from './connect.js';
import { merge } from './merge.js';
import { createDrafts } from './server.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); localStorage.clear(); });
const wait = ms => vi.advanceTimersByTimeAsync(ms);

function device(server, { lag = 200, kept } = {}) {
  const calls = [], states = [];
  const one = { calls, states, bad: null, lag, kept: null };
  one.form = createAutosave({
    doc: server.read(), kept,
    keep: state => { one.kept = structuredClone(state); },
    show: ({ state }) => { if (states.at(-1) !== state) states.push(state); },
    send: async body => {
      const bad = one.bad; calls.push(body);
      if (bad === 'offline') throw new Error('offline');
      await new Promise(done => setTimeout(done, one.lag / 2));
      const answer = server.write(structuredClone(body));
      await new Promise(done => setTimeout(done, one.lag / 2));
      if (bad === 'lost') throw new Error('answer lost');
      return structuredClone(answer);
    },
  });
  return one;
}
const formula = () => createDrafts({ name: 'No. 12', top: 'lemon', heart: 'rose', base: 'cedar' });

describe('when', () => {
  test('one save after a pause, with the changed fields only', async () => {
    const lab = device(formula());
    for (const top of ['b', 'be', 'ber', 'bergamot']) { lab.form.change('top', top); await wait(300); }
    expect(lab.calls).toEqual([]);
    await wait(1500);
    expect(lab.calls).toEqual([{ version: 1, fields: { top: 'bergamot' } }]);
    expect(lab.states).toEqual(['waiting', 'saving', 'saved']);
  });

  test('somebody who never stops is saved every ten seconds', async () => {
    const lab = device(formula());
    for (let i = 1; i <= 50; i++) { lab.form.change('heart', 'x'.repeat(i)); await wait(500); }
    expect(lab.calls.length).toBe(2);
  });

  test('never two at once, and what was typed meanwhile comes next', async () => {
    const server = formula(), lab = device(server, { lag: 5000 });
    lab.form.change('top', 'berga'); await wait(1600);
    lab.form.change('top', 'bergamot'); await wait(3000);
    expect(lab.calls).toHaveLength(1);
    await wait(10_000);
    expect(lab.calls.map(({ version }) => version)).toEqual([1, 2]);
    expect(server.read().fields.top).toBe('bergamot');
  });
});

describe('two devices', () => {
  test('different fields: both survive, and nobody is asked', async () => {
    const server = formula(), lab = device(server), office = device(server);
    office.form.change('name', 'Harbour'); await wait(2000);
    lab.form.change('base', 'vetiver'); await wait(4000);
    expect(server.read().fields).toEqual({ name: 'Harbour', top: 'lemon', heart: 'rose', base: 'vetiver' });
    expect([lab.form.draft.name, lab.form.theirs]).toEqual(['Harbour', {}]);
  });

  test('the same field: ask, and save the rest', async () => {
    const server = formula(), lab = device(server), office = device(server);
    office.form.change('top', 'orange'); await wait(2000);
    lab.form.change('top', 'bergamot'); lab.form.change('base', 'vetiver'); await wait(4000);
    expect(server.read().fields).toMatchObject({ top: 'orange', base: 'vetiver' });
    expect([lab.form.theirs, lab.form.draft.top, lab.states.at(-1)]).toEqual([{ top: 'orange' }, 'bergamot', 'conflict']);
    lab.form.decide('top', 'orange and bergamot'); await wait(1000);
    expect([server.read().fields.top, lab.states.at(-1)]).toEqual(['orange and bergamot', 'saved']);
  });

  test('30 rounds of chaos: what each one wrote is there at the end', async () => {
    for (let round = 0; round < 30; round++) {
      const server = createDrafts({ a: 0, b: 0, c: 0, d: 0 }), lab = device(server), office = device(server), last = {};
      for (let i = 1; i <= 40; i++) {
        const [one, names] = Math.random() < 0.5 ? [lab, 'ab'] : [office, 'cd'];
        one.bad = ['offline', 'lost', null, null][Math.floor(Math.random() * 4)]; one.lag = Math.random() * 3000;
        const name = names[Math.floor(Math.random() * 2)];
        one.form.change(name, i); last[name] = i;
        await wait(Math.random() * 4000);
      }
      lab.bad = office.bad = null; await wait(300_000);
      expect(server.read().fields).toEqual({ a: 0, b: 0, c: 0, d: 0, ...last });
      expect([lab.form.theirs, office.form.theirs]).toEqual([{}, {}]);
    }
  });
});

describe('bad days', () => {
  test('a lost answer is not a conflict with oneself', async () => {
    const server = formula(), lab = device(server);
    lab.bad = 'lost';
    lab.form.change('top', 'berga'); await wait(1700);
    expect([lab.states.at(-1), server.read().version]).toEqual(['offline', 2]);
    lab.bad = null;
    lab.form.change('top', 'bergamot'); await wait(4000);
    expect([server.read().fields.top, lab.form.theirs, lab.states.at(-1)]).toEqual(['bergamot', {}, 'saved']);
  });

  test('offline: tries again more and more slowly, and at once when the network is back', async () => {
    const server = formula(), lab = device(server);
    lab.bad = 'offline';
    lab.form.change('top', 'bergamot'); await wait(60_000);
    expect(lab.calls.length).toBe(5);
    lab.bad = null; lab.form.now(); await wait(300);
    expect(server.read().fields.top).toBe('bergamot');
  });

  test('the battery dies: the draft comes back, and is merged with what is new', async () => {
    const server = formula(), lab = device(server), office = device(server);
    lab.bad = 'offline';
    lab.form.change('top', 'bergamot'); lab.form.change('base', 'vetiver');
    const { kept } = lab;                                // no save has worked
    office.form.change('name', 'Harbour'); await wait(2000);
    const again = device(server, { kept });
    expect(again.form.draft).toEqual({ name: 'Harbour', top: 'bergamot', heart: 'rose', base: 'vetiver' });
    await wait(3000);
    expect(server.read().fields).toEqual(again.form.draft);
  });
});

test('merge: the four cases of a field', () => {
  const base = { a: 1, b: 1, c: 1, d: 1 };
  expect(merge(base, { a: 1, b: 2, c: 1, d: 2 }, { a: 1, b: 1, c: 3, d: 3 })).toEqual({ fields: { a: 1, b: 2, c: 3, d: 2 }, conflicts: ['d'] });
  expect(merge(base, { ...base, d: 2 }, { ...base, d: 2 }).conflicts).toEqual([]);
});

test('in the page: keeps each letter, and sends the rest when it is hidden', async () => {
  const sent = [];
  vi.stubGlobal('fetch', async (url, options) => { sent.push([url, options.keepalive, JSON.parse(options.body)]); return new Response('{"version":8}'); });
  const page = connect({ id: 12, doc: { version: 7, fields: { top: 'lemon' } }, show() {} });
  page.change('top', 'berg');
  expect(JSON.parse(localStorage.getItem('draft:12')).draft.top).toBe('berg');
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
  document.dispatchEvent(new Event('visibilitychange')); await wait(1);
  expect(sent).toEqual([['/drafts/12', true, { version: 7, fields: { top: 'berg' } }]]);
  page.stop();
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2 and jsdom 31.3.0, with artificial time. Five minutes of chaos take some milliseconds.',
          'Closing a real tab, a real phone in standby and a full store were not tested here. Try them by hand, with the network switched off in the developer tools.'
        ] }
    ],
    demos: [
      {
        title: 'A card on two devices',
        intro: 'Write in both cards, also in the same field. Switch the network of the tablet off and on. Compare with "send everything, last one wins".',
        markup: `<div class="demo-controls"><label class="as-check"><input type="checkbox" class="as-net" checked> the tablet has a network</label><label>Rule <select class="as-rule"><option value="merge">versions and merge</option><option value="last">send everything, last one wins</option></select></label><button type="button" class="as-reset">New card</button></div>
          <div class="demo-stage"><div class="as-cols"></div></div><p class="demo-readout as-read" aria-live="polite"></p>`,
        css: '.as-check{flex-direction:row!important;align-items:center;gap:6px!important}.as-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px}.as-card{border:1px solid #64748b;border-radius:10px;padding:12px;display:grid;gap:8px;align-content:start}.as-card h4{margin:0}.as-card label{display:grid;gap:2px;font-size:.9em}.as-card input{width:100%;box-sizing:border-box}.as-state{font-size:.85em;margin:0;min-height:2.6em}.as-ask{border:2px solid #fbbf24;border-radius:8px;padding:8px;display:grid;gap:6px;font-size:.9em}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['name', 'top', 'base']; let doc, devices, run = 0;
          function reset(say) { run++; doc = { version: 1, fields: { name: 'No. 12', top: 'lemon', base: 'cedar' } }; devices = [['Yara, tablet'], ['Teo, office']].map(([title]) => ({ title, base: doc, draft: { ...doc.fields }, theirs: {}, timer: 0, state: 'Saved' })); build(); draw(say); }
          const open = d => names.filter(n => d.draft[n] !== d.base.fields[n] && !(n in d.theirs));
          function build() {
            const server = G.el('div', { class: 'as-card' }, G.el('h4', {}, 'Server'), G.el('div', { class: 'as-server' }));
            const cards = devices.map(d => { d.inputs = {}; d.line = G.el('p', { class: 'as-state' }); d.ask = G.el('div'); return G.el('div', { class: 'as-card' }, G.el('h4', {}, d.title), names.map(n => { const i = G.el('input', { type: 'text', maxlength: '30', oninput: () => { d.draft[n] = i.value; d.state = 'Saving'; plan(d); draw(); } }); d.inputs[n] = i; return G.el('label', {}, n === 'name' ? 'Name' : n === 'top' ? 'Top note' : 'Base note', i); }), d.line, d.ask); });
            G.put($('.as-cols'), cards[0], server, cards[1]);
          }
          function plan(d) { clearTimeout(d.timer); const mine = run; d.timer = setTimeout(() => { if (mine === run) save(d); }, 900); }
          function save(d) {
            if (d === devices[0] && !$('.as-net').checked) { d.state = 'No connection. Kept on this device.'; return draw(d.title + ' is offline.'); }
            if ($('.as-rule').value === 'last') { const lost = names.filter(n => doc.fields[n] !== d.draft[n] && d.draft[n] === d.base.fields[n]); doc = { version: doc.version + 1, fields: { ...d.draft } }; d.base = doc; d.state = 'Saved'; return draw(lost.length ? 'Lost without a word: the new ' + lost.map(n => n === 'name' ? 'name' : n + ' note').join(' and ') + ' of the other person.' : d.title + ' has written all fields.'); }
            let say = d.title + ': saved.';
            if (d.base.version !== doc.version) { const old = d.base.fields; names.forEach(n => { if (doc.fields[n] === old[n]) return; if (d.draft[n] === old[n]) d.draft[n] = doc.fields[n]; else if (d.draft[n] !== doc.fields[n]) d.theirs[n] = doc.fields[n]; }); d.base = doc; say = d.title + ': the version was old. Merged' + (Object.keys(d.theirs).length ? ', and one question is left.' : ', nobody was asked.'); }
            const list = open(d); if (list.length) { doc = { version: doc.version + 1, fields: { ...doc.fields, ...Object.fromEntries(list.map(n => [n, d.draft[n]])) } }; d.base = doc; }
            d.state = Object.keys(d.theirs).length ? 'Please choose' : 'Saved'; draw(say);
          }
          function draw(say) {
            G.put($('.as-server'), G.el('p', {}, 'Version ' + doc.version), names.map(n => G.el('p', {}, n + ': ' + doc.fields[n])));
            devices.forEach(d => { names.forEach(n => { if (d.inputs[n].value !== d.draft[n]) d.inputs[n].value = d.draft[n]; }); G.put(d.line, d.state + ' (knows version ' + d.base.version + ')'); G.put(d.ask, Object.entries(d.theirs).map(([n, v]) => G.el('div', { class: 'as-ask' }, 'The other one wrote "' + v + '" for ' + n + '.', G.el('button', { type: 'button', onclick: () => { delete d.theirs[n]; save(d); } }, 'Keep mine'), G.el('button', { type: 'button', onclick: () => { delete d.theirs[n]; d.draft[n] = v; save(d); } }, 'Take theirs')))); });
            if (say) G.put($('.as-read'), say);
          }
          $('.as-net').addEventListener('change', () => { if ($('.as-net').checked) save(devices[0]); else draw('The tablet has no network now. Write in both cards.'); }); $('.as-reset').addEventListener('click', () => reset('A new card, version 1.')); $('.as-rule').addEventListener('change', () => reset('A new card with the other rule.'));
          reset('Change the name in the office, then the base note on the tablet.');
        },
        read: 'With "last one wins", change the name in the office and then the base note on the tablet: the old name comes back. With versions, both stay. For a question, switch the tablet off, change the top note on both, and switch it on.'
      },
      {
        title: 'How much would be lost?',
        intro: 'Yara writes three letters in a second. When the battery dies, how much is not on the server?',
        markup: `<div class="demo-controls"><label>Pause before a save, s <input type="range" class="al-pause" min="0.5" max="10" step="0.5" value="1.5"></label><label>At the latest after, s <input type="range" class="al-most" min="5" max="60" step="5" value="10"></label><label>Writes without a pause for, s <input type="range" class="al-run" min="5" max="120" step="5" value="60"></label></div>
          <div class="demo-stage"><ul class="al-list"></ul></div><p class="demo-readout al-read" aria-live="polite"></p>`,
        css: '.al-list{margin:0;padding-inline-start:20px;line-height:1.9}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.al-pause').value, m = +$('.al-most').value, r = +$('.al-run').value, only = Math.round(3 * r), both = Math.round(3 * Math.min(r, m)), saves = Math.floor((r - 0.001) / m) + 1;
            G.put($('.al-list'), G.el('li', {}, 'only after a pause: up to ' + only + ' letters are missing, 1 save'), G.el('li', {}, 'pause or ' + m + ' s: up to ' + both + ' letters are missing, ' + saves + (saves === 1 ? ' save' : ' saves')), G.el('li', {}, 'also on the device: nothing is missing, if this device starts again'));
            G.put($('.al-read'), 'The second limit protects ' + (only - both) + ' letters. The last save comes ' + p + ' s after the last letter.'); }
          ['.al-pause', '.al-most', '.al-run'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'A longer pause saves almost no requests for somebody who writes without stopping. The second limit decides. Choose it by asking how many sentences Yara would be willing to write again.'
      }
    ],
    mistakes: [
      { wrong: 'I send the whole form with each save.', right: 'Then you write old values over new ones of other people. Send only the changed fields, with the version.' },
      { wrong: 'After the answer I set `dirty = false`.', right: 'Letters that came in the meantime are forgotten. Compare the draft with what was confirmed.' },
      { wrong: 'A 409 opens a window: "Somebody has changed this form".', right: 'First merge by field. Ask only if both have changed the same field differently.' },
      { wrong: 'The draft on the device is enough.', right: 'Without its base you do not know who changed what. Store both.' },
      { wrong: 'Autosave shows red errors for unfinished fields.', right: 'A draft may be wrong. Check strictly when somebody publishes it.' },
      { wrong: 'It says "Saved" when the request was sent.', right: 'Only when it was confirmed. Until then the text is on this device, and the page can say so.' },
      { wrong: 'I save in `beforeunload`.', right: 'On phones it often does not come. Save when the page is hidden, and keep each letter on the device.' }
    ],
    say: [
      'I keep two copies. Each letter goes into a store on the device, with the version it is based on. The server gets the changed fields after a pause of one and a half seconds, or after ten seconds at the latest.',
      'Only one save is on the way. What is typed meanwhile comes with the next one. Whether something is open is calculated by comparing draft and confirmed version, not by a flag.',
      'Each save says which version it knows, and the server refuses if it is old. Then I merge by field with three versions: base, mine, theirs. Only the same field with different values is a question, and it stays at this field.',
      'I remember what I have sent without an answer, so a lost answer is not a conflict with myself. "Saved" means confirmed by the server. When the page is hidden I send at once, and the copy on the device covers the rest.'
    ],
    follow: [
      ['The form has photos. How do you save them?', 'Not in the draft itself. A photo is uploaded once, at the moment it is added, and gets an id. The draft holds only the id. Until the upload is finished, the photo lies in IndexedDB under a temporary id, and the page says "1 photo is still being sent". So the text saves quickly, although the photo needs a minute.'],
      ['How does Teo see that Yara is working on the card?', 'A quiet line "Yara is editing" helps more than any merge, because people then talk to each other. The client reports every 20 seconds that the card is open, and the server forgets it after a minute. I would not lock the card for Teo. Locks that somebody forgot are the most frequent complaint about such systems.'],
      ['Should Undo also undo what was saved?', 'Yes, for the person there is no difference. Undo changes the draft, and this is a change like any other, so it is saved as a new version. After a merge, I would only undo my own fields, or Yara\'s Undo would take back the name that Teo has written.'],
      ['How would you test this by hand before the release?', 'Four short journeys. Type and close the tab at once, then open again. Switch the network off, type, switch it on. Open the card in two browsers and change different fields, then the same one. And let the server answer only after 20 seconds while I go on typing. For each one I write down before what the page should say.'],
      ['Why not simply store each change as an event?', 'It is a good design for shared texts and for a full history, but it is larger. You need to order the events, make them smaller from time to time, and rebuild the card from them. For a card with fields, the last value of each field is what everybody wants to see. With a history of versions on the server, we get most of the benefit.']
    ],
    quiz: [
      ['Somebody types for 25 seconds without a pause. The limits are 1.5 and 10 seconds. How many saves go out until then?', 'Two, after 10 and after 20 seconds. One more follows 1.5 seconds after the last letter.'],
      ['Base: cedar. Mine: cedar. Theirs: oak. What does the merge give?', 'Oak. Only they have changed it.'],
      ['Base: cedar. Mine: vetiver. Theirs: vetiver. Is it a conflict?', 'No. Both have written the same.'],
      ['A save with version 7 reaches a server that has version 9. What is written?', 'Nothing. The server refuses and sends version 9 back, and the client merges.'],
      ['The save arrives, the answer is lost, and Yara types on. Why is there no question?', 'The client remembers what it has sent without an answer. The server has exactly this value, so it is Yara\'s own.'],
      ['The tablet is offline. What does the page say?', 'That there is no connection and the text is kept on this device. Not "Saved", and not "Error".'],
      ['Which event is the right moment for the last save on a phone?', '`visibilitychange`, when the page becomes hidden. The page may be ended later without another event.']
    ],
    takeaways: [
      'Two copies: each letter on the device, changed fields on the server.',
      'After a pause, and at the latest after ten seconds.',
      'One save at a time. What is open is calculated, not flagged.',
      'A save names the version it knows. An old one is refused.',
      'Merge by field with the base, and ask only about real conflicts.',
      'Remember what was sent without an answer.',
      '"Saved" means confirmed. "Kept on this device" is a good sentence too.',
      'Drafts may be wrong. Publishing is a button.'
    ],
    related: ['multi-step-form-wizard', 'frontend-api-client', 'debounce', 'design-offline-first-app', 'news-feed-client-data-layer'],
    staff: [
      'Let one tab write, with a lock, and let the other one take over.',
      'Keep old versions on the server. It makes every mistake in a merge harmless.',
      'Number the form as well, so that old drafts can be read.',
      'Measure how long changes are only on the device, and how often people are asked.'
    ],
    sources: [
      ['MDN: If-Match', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match'],
      ['RFC 9110: 409 Conflict', 'https://www.rfc-editor.org/rfc/rfc9110#name-409-conflict'],
      ['MDN: visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: fetch() options, keepalive', 'https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive'],
      ['MDN: Window.localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['Yjs: shared editing', 'https://docs.yjs.dev/']
    ],
    portal: {
      good: [
        'Two copies: every letter + its base version on the device, changed fields to the server after a 1.5 s pause or 10 s at the latest. One save in flight; "open" = draft compared with the confirmed version, no dirty flag.',
        'Save names its version; 409 returns the current doc; three-way merge per field, ask only when both changed the same field. Remember unanswered sends (no conflict with yourself). "Saved" only when confirmed; flush on `visibilitychange` with `keepalive`.'
      ],
      code: { lang: 'js', tags: ['reliability', 'storage', 'architecture'], src: "const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);\n\n// base: what both began with. sent: my values that may have arrived without an answer\nfunction merge(base, mine, theirs, sent = {}) {\n  const fields = {}, conflicts = [];\n  for (const name of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {\n    const iChanged = !same(mine[name], base[name]);\n    const theyChanged = !same(theirs[name], base[name])\n      && !(sent[name] ?? []).some(value => same(value, theirs[name]));\n    fields[name] = iChanged ? mine[name] : theirs[name];\n    if (iChanged && theyChanged && !same(mine[name], theirs[name])) conflicts.push(name);\n  }\n  return { fields, conflicts };\n}\n\n// Server: UPDATE drafts SET ..., version = version + 1 WHERE id = ? AND version = ?\n// no row changed: 409 with the current draft, then merge and send again" }
    }
  });
})();
