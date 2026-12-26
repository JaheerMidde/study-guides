(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the text at the top, below it the two stacks (last one at the right).
  const fr = (text, past, future, note, k = 'd-dim') => `${B(14, 14, 420, 40, 'f-blue', [text, 'd-mono d-bold'])}${T(570, 38, note, k + ' d-small d-mid')}${T(14, 88, 'can be undone', S)}${past.map((p, i) => B(14 + i * 112, 98, 104, 36, 'f-green', [p, M])).join('')}${T(390, 88, 'can be redone', S)}${future.map((p, i) => B(390 + i * 112, 98, 104, 36, 'f-yellow', [p, M])).join('')}${future.length ? '' : B(390, 98, 104, 36, 'f-none', ['empty', S])}`;

  registerGuide('text-editor-undo-redo', {
    schema: 2,
    id: 'text-editor-undo-redo', track: 'extras', order: 9, level: 'Hard',
    title: 'Text editor with undo and redo: the command pattern',
    concepts: ['patterns', 'data-structures', 'ui', 'architecture'],
    verified: '2026-12-25',
    goal: 'Ophelia keeps the night diary at the hide in Winnow Wood. She replaces "fox" with "raven" everywhere, sees that this was wrong, and presses undo. In place of her sentence stands "fox, rafoxnd ravefox". By the end of this guide you will be able to build undo and redo that never garble a text, that take back words and not letters, that put the caret where it was, and that need one megabyte where the simple way needs five hundred.',
    question: ['Design undo and redo for a text editor. How do you store the changes, what happens to redo after a new change, and how do you avoid that somebody has to press undo twelve times for two words?'],
    ask: [
      'What do you **store**: the whole text each time, or only the change?',
      'Somebody undoes two steps and then types a letter. What happens to **redo**?',
      'When do several letters become **one** step?',
      'How do you find out what happened when the browser only says "the text is now this"?'
    ],
    plain: 'Everybody makes mistakes while writing. How does a program remember what was done so that one can go back and forth in it, exactly and without wasting memory?',
    expects: [
      'That you store **changes that can be turned round**, and know what they cost.',
      'That a new change **empties** the redo stack, and what goes wrong otherwise.',
      'That several steps are undone in the **reverse** order.',
      'That you group typing into words, and name what ends a group.',
      'That the **caret** and the selection belong to a step.'
    ],
    words: [
      ['Command', 'A change as an object: it can be carried out, taken back and kept.'],
      ['Step', 'In this guide: at this place, this text went and that text came.'],
      ['Stack', 'A pile. What was put on last comes off first.'],
      ['Undo stack', 'The steps that can be taken back.'],
      ['Redo stack', 'The steps that were taken back and can be done again.'],
      ['Turning round', 'Exchanging "went" and "came". The result takes back the step.'],
      ['Group', 'Several steps that are taken back with one press.'],
      ['Snapshot', 'A copy of the whole text.'],
      ['Caret', 'The blinking line where the next letter goes.'],
      ['Selection', 'Two numbers: from here to there. If they are equal, it is the caret.'],
      ['Input method', 'Help for writing languages with many characters. Several keys make up one character. Short: IME.'],
      ['Composition', 'The time in which an input method is still building a character.'],
      ['`beforeinput`', 'An event of the browser before the text changes, with the reason.'],
      ['Replace all', 'One press, many changes in the text.']
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who owns the text: React or the field'], ['js-dom-events', 'events and how to stop them'], ['choosing-state-management', 'a store outside of React']],
    analogy: {
      title: 'the diary with the small slips',
      paras: [
        'In the hide in Winnow Wood lies one diary, and beside it a pile of slips. Whenever Ophelia changes something in the book, she writes a slip: "Page 3, line 2: *grey* out, *old* in". If she wants to go back, she takes the top slip and does the opposite. She does not copy the whole diary each time, just because one word was different.',
        'The order matters. The slip on top speaks of the book as it is **now**. The one below speaks of the book as it was before that. If she took a slip from the bottom of the pile, "line 2" would no longer be line 2. And if she writes something new after going back three slips, the three that she has laid aside are worthless. They speak of a diary that no longer exists.'
      ]
    },
    figures: [
      {
        id: 'step', viewBox: '0 0 720 212', title: 'One kind of step for everything',
        desc: 'Typing: at 4, removed nothing, added x. Erasing: at 4, removed x, added nothing. Typing over a selection: at 4, removed grey, added old. Turned round, removed and added are exchanged.',
        caption: 'Not a class for inserting, one for deleting and one for replacing. **One** form covers them all, and turning it round is one line.',
        svg: `${['', 'at', 'removed', 'added', 'turned round'].map((t, i) => T([0, 230, 330, 460, 620][i], 24, t, 'd-bold d-small d-mid')).join('')}${[['typing', '4', "''", "'x'", "'x' out"], ['erasing', '4', "'x'", "''", "'x' in again"], ['typing over it', '4', "'grey'", "'old'", "'old' out, 'grey' in"]].map(([n, a, r, d, t], i) => { const y = 40 + i * 54; return `${T(14, y + 25, n, R)}${B(200, y, 60, 40, 'f-grey', [a, M])}${B(270, y, 120, 40, r === "''" ? 'f-none' : 'f-red', [r, M])}${B(400, y, 120, 40, d === "''" ? 'f-none' : 'f-green', [d, M])}${A(`M520 ${y + 20} H540`)}${B(544, y, 162, 40, 'f-yellow', [t, M])}`; }).join('')}`
      },
      {
        id: 'memory', viewBox: '0 0 720 158', title: '1,000 letters in a text of 500 KB',
        desc: 'Measured in Node: 1,000 copies of the text need 500.6 megabytes, 1,000 steps 1.2 megabytes.',
        caption: 'Measured with Node 24. For a small form, copies are fine. For a **long text**, they are not.',
        svg: `${[['copies of the text', 500.6, '500.6 MB', 'f-red'], ['steps', 1.2, '1.2 MB', 'f-green']].map(([n, v, t, k], i) => `${T(14, 48 + i * 58, n, R)}<rect class="${k}" x="190" y="${26 + i * 58}" width="${Math.max(3, v * .84)}" height="36" rx="6"/>${T(202 + Math.max(3, v * .84), 49 + i * 58, t, 'd-bold d-small')}`).join('')}${T(360, 148, 'memory, less is better', S + ' d-mid')}`
      },
      {
        id: 'branch', viewBox: '0 0 720 208', title: 'Why redo has to be emptied',
        desc: 'The text is abc. Undo gives ab, and in redo lies: at 2 add c. Then XYZ is typed: abXYZ. If redo were still possible, c would be put in at place 2: abcXYZ. Nobody ever wrote that.',
        caption: 'The step "at 2, add c" was meant for the text `ab`. In `abXYZ`, place 2 is **somewhere else**.',
        svg: `${B(14, 40, 104, 44, 'f-blue', ['abc', 'd-mono d-bold'])}${A('M118 62 H186')}${T(152, 50, 'undo', S + ' d-mid')}${B(190, 40, 104, 44, 'f-blue', ['ab', 'd-mono d-bold'])}${A('M294 62 H376')}${T(334, 50, 'type', S + ' d-mid')}${B(380, 40, 124, 44, 'f-blue', ['abXYZ', 'd-mono d-bold'])}${A('M504 62 H572', '-bad')}${T(538, 50, 'redo', S + ' d-mid')}${B(576, 40, 130, 44, 'f-red', ['abcXYZ', 'd-mono d-bold'])}
          ${T(66, 112, 'redo: empty', S + ' d-mid')}${B(170, 100, 144, 36, 'f-yellow', ["at 2, add 'c'", M])}${B(370, 100, 144, 36, 'f-none', ['must be empty', S])}${T(641, 112, 'nobody wrote this', 'd-bad d-small d-mid')}${T(442, 172, 'right: redo does nothing here', 'd-good d-small d-mid')}`
      },
      {
        id: 'groups', viewBox: '0 0 720 176', title: 'Where one press ends and the next begins',
        desc: 'Typed: the, space, grey, space, fox, a pause of 1.5 seconds, es, then two letters erased. Groups: the space, grey space, fox, es, erasing.',
        caption: 'A group ends at a **new word**, after a pause, when typing turns into erasing, and when the caret jumps.',
        svg: `${[['the ', 14, 110, 'f-green'], ['grey ', 130, 130, 'f-blue'], ['fox', 266, 90, 'f-green'], ['es', 420, 70, 'f-blue'], ['2 erased', 550, 120, 'f-orange']].map(([t, x, w, k]) => B(x, 50, w, 46, k, [t.replace(/ $/, ' ␣'), 'd-mono d-bold'])).join('')}${[[127, 'new word'], [263, 'new word'], [388, 'pause'], [520, 'erasing']].map(([x, t]) => `${L(`M${x} 38 V108`, 'd-line d-dash')}${T(x, 28, t, S + ' d-mid')}`).join('')}${[[69, 5], [195, 4], [311, 3], [455, 2], [610, 1]].map(([x, n]) => T(x, 134, `press ${n}`, S + ' d-mid')).join('')}${T(360, 164, '16 keys, 5 presses', 'd-bold d-small d-mid')}`
      },
      {
        id: 'reverse', viewBox: '0 0 720 200', title: 'Take back from behind',
        desc: 'fox, fox and fox became raven, raven and raven by three steps at 0, 7 and 17. Taken back in the order 17, 7, 0, the old text appears. In the order 0, 7, 17 it becomes fox, rafoxnd ravefox.',
        caption: 'The third step knows the places **after** the first two. So it has to go first.',
        svg: `${B(14, 78, 222, 44, 'f-blue', ['raven, raven and raven', M])}${A('M236 90 L300 52', '-good')}${B(304, 26, 128, 44, 'f-green', ['17, 7, 0', 'd-mono d-bold'])}${A('M432 48 H484', '-good')}${B(488, 26, 218, 44, 'f-green', ['fox, fox and fox', M])}${A('M236 110 L300 148', '-bad')}${B(304, 130, 128, 44, 'f-red', ['0, 7, 17', 'd-mono d-bold'])}${A('M432 152 H484', '-bad')}${B(488, 130, 218, 44, 'f-red', ['fox, rafoxnd ravefox', M])}${T(368, 18, 'last one first', S + ' d-mid')}${T(368, 194, 'first one first', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'night', viewBox: '0 0 720 148', title: 'One line in the night diary',
      desc: 'Seven frames with the text and the two stacks. 1: the grey fox typed, three groups. 2: undo, fox is gone. 3: undo, grey is gone. 4: redo, grey is back. 5: badger typed, redo is empty. 6: redo does nothing. 7: grey is replaced by old, then undone, and it is selected again.',
      svg: `<g class="step-frame" data-caption="Step 1: Ophelia has typed twelve characters. They became three groups, one for each word. The last one lies on top, here at the right.">${fr('the grey fox|', ['the', 'grey', 'fox'], [], '12 keys, 3 groups')}</g>
        <g class="step-frame" data-caption="Step 2: undo. The top group is turned round and carried out. Then it goes over to the other pile.">${fr('the grey |', ['the', 'grey'], ['fox'], 'one press, one word')}</g>
        <g class="step-frame" data-caption="Step 3: undo once more. The word grey lies on top of the redo pile now, because it was taken back last.">${fr('the |', ['the'], ['fox', 'grey'], 'the caret goes with it')}</g>
        <g class="step-frame" data-caption="Step 4: redo. The top one of the right pile is carried out again, as it is. It goes back to the left.">${fr('the grey |', ['the', 'grey'], ['fox'], 'there and back')}</g>
        <g class="step-frame" data-caption="Step 5: it was no fox. She types badger. This is a new change, so the right pile is thrown away. The step for fox belonged to a text that will never exist now.">${fr('the grey badger|', ['the', 'grey', 'badger'], [], 'a new branch', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: she presses redo out of habit. Nothing happens. That is right, there is nothing to redo.">${fr('the grey badger|', ['the', 'grey', 'badger'], [], 'redo: nothing', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: she selects grey, types old over it, and undoes that. Not only the word is back. It is also selected, as it was a moment before. So she can go on at once.">${fr('the [grey] badger', ['the', 'grey', 'badger'], ['grey &gt; old'], 'also the selection', 'd-good')}</g>`
    }],
    bigPicture: [
      'Undo looks like a list of old texts. But what one wants is not the old text. It is the **change**, taken back. That is the idea of the command pattern: a change is not simply made, it becomes an object first. One can carry it out, keep it, turn it round and carry it out again.',
      { figure: 'step' },
      'Two piles are enough then. Undo takes the top step from the left pile, turns it round, carries it out and puts it on the right pile. Redo does the same in the other direction. All the rest of this guide deals with what makes this pleasant to use: words instead of letters, the right caret, and a field that also has an undo of its own.'
    ],
    stepsIntro: ['Ophelia writes down at night what she sees in Winnow Wood, and Jasper reads it in the morning. We build the history as a small file without React, then a field for it. The numbers were measured with Node 24. The ten tests ran in jsdom with React 19.3.1.'],
    steps: [
      {
        title: 'ask first whether you need it at all',
        body: [
          'Every `<textarea>` already has undo. It knows the keys, the menu and the shaking of a phone. If your field simply holds text, **leave it alone**.',
          'You need your own as soon as the program changes the text itself: a button for bold, "replace all", a template. If one sets `value` by a script, the browser\'s own history gets confused or is lost. And you need it when there is more than text to undo, such as moved shapes in a drawing.'
        ]
      },
      {
        title: 'store the step, not the text',
        body: [
          { figure: 'memory' },
          'A step says: at this place, this went and that came. `removed` has to be kept. Whoever only stores "3 letters erased at 4" can never bring them back.',
          'Copies are not always wrong. For a form with twenty fields they are simple and safe, and with unchangeable data most of it is shared between the copies anyway. The step pays off for long texts, and wherever somebody asks **what** was changed.'
        ]
      },
      {
        title: 'two piles, and one of them gets emptied',
        body: [
          { figure: 'branch' },
          'Undo moves a group from `past` to `future`, redo moves it back. Each **new** change empties `future`. If this line is missing, the program seems to work for a long time, until somebody undoes, types and then presses redo. In the test this gave `abcXYZ`, a text nobody ever wrote.',
          'Some editors keep the thrown away branch, as a tree of versions. Vim does this. It is useful and hard to explain. For most products it is better to offer older versions of the whole document.',
          { stepper: 'night' }
        ]
      },
      {
        title: 'find out what happened',
        body: [
          'A field does not report "x was inserted at 4". It says: here is my new content. Many try to derive the change from the pressed key. That fails with pasting, dropping, autocorrect, dictation and on nearly every phone.',
          'It is better to **compare** the old and the new text. What is the same at the front and at the back stays out, and what is left in the middle is the change. With 500 KB, this took about 2 ms.',
          'There is one trap. If somebody types an `a` in the middle of `aaa`, the comparison alone cannot tell which `a` is new. The caret knows: it stands directly behind the change. So we compare from the caret backwards.'
        ]
      },
      {
        title: 'make words out of letters',
        body: [
          { figure: 'groups' },
          'A group is a list of steps that are taken back together. A new letter joins the open group if it stands directly behind the last one, begins no new word and comes within a second. Otherwise a new group begins.',
          'There is no fixed rule for this. Try it out and watch: too small is a nuisance, too large is worse, because then one press deletes half a paragraph. A second and a word are a good beginning.',
          'A group is closed as well when the text is saved, when the caret is moved, and after each undo.'
        ]
      },
      {
        title: 'many changes, one press',
        body: [
          { figure: 'reverse' },
          '"Replace all" makes three steps, but one press must take them back. So they go into one group. Each step is meant for the text **after** the ones before it: the second "fox" stood at 5, but once the first had become "raven", at 7.',
          'When taking back, the last one goes first. Otherwise the places are not right, and you get Ophelia\'s "rafoxnd". It is the same reason as with putting on socks and shoes: what came last has to go first.'
        ]
      },
      {
        title: 'put the caret where it was',
        body: [
          'Each step keeps the selection before and after. Undo restores the one before. If a word had been typed over, it is **selected** again.',
          'In React, something else gets in the way. If it sets a new `value`, the browser puts the caret at the end. In the test it stood at 9 instead of 4. So `setSelectionRange` goes into a `useLayoutEffect`: after the change, and before anybody sees a picture.',
          { callout: { kind: 'warn', paras: ['For the menu "Edit, Undo" there is the event `beforeinput` with `inputType: \'historyUndo\'`. But not in `onBeforeInput` of React: that is an event of its own, older than the one of the browser. In the test it was not called at all. Use `addEventListener` on the element.'] } }
        ]
      }
    ],
    stepsAfter: [
      'And what about languages like Japanese, where several keys make up one character? During this time, the field contains halves: `か`, then `かk`, then `かき`, and at the end `柿`. All events in between have `isComposing: true`. They must all go into **one** group. And during this time, the editor must not set the text by itself, or it takes the character out of the person\'s hands. Because of this, our rule for joining looks at `isComposing` first.',
      'How many groups does one keep? We take 200. Without a limit, the list grows for as long as the tab is open. With a limit, one thing has to be considered: whoever undoes everything may arrive at a text that is not the beginning. That is normal. But it is a reason not to use "nothing left to undo" as a sign for "nothing was changed". For that, we remember the group that lay on top when saving.'
    ],
    staffIntro: 'A staff-level answer adds four points: undo with several people, what belongs in the history at all, survival after a reload, and the limits of positions.',
    staffPoints: [
      { title: 'Undo with several people', body: [
        'Ophelia and Jasper write in the same text. If there is one common pile, Ophelia\'s undo takes back what **Jasper** wrote last. Everybody expects that undo takes back one\'s own last change.',
        'So each one has their own pile. But between Ophelia\'s change and her undo, Jasper has written something, and her positions are no longer right. They have to be moved along with each foreign change, which is what operational transformation does. Or the letters have fixed names instead of numbers, as in a CRDT. Yjs, for example, brings a finished `UndoManager` with it that only tracks one\'s own changes. Do not build this in an interview. Say why it is needed.'
      ] },
      { title: 'What belongs in the history?', body: [
        'Text, yes. Scrolling, no. Opening a folder at the side, no. Selecting, no, but it closes a group. Uploading a picture? The picture in the text, yes, the upload itself, no.',
        { callout: { kind: 'staff', paras: ['A good rule: undo takes back what one would see in the **document**, not what one sees on the screen. And things that have already gone out into the world, such as a sent mail, cannot be undone. There, a delay of ten seconds with a button "Undo" is more honest.'] } }
      ] },
      { title: 'After a reload', body: [
        'Steps are plain data without functions, so they can be written down with `JSON.stringify`. That is a practical advantage over commands as classes with methods `execute` and `undo`. Store the text and the piles **together**. If the text comes from the server and the piles from the device, they may not fit, and then the first undo destroys something. Store the version of the text with it, and throw the piles away if it is not the same.'
      ] },
      { title: 'Where positions end', body: [
        'With text, a number is enough. For a document with headings, lists and tables, "at 4" is not. Editors such as ProseMirror have steps there as well, with the same three properties: they can be carried out, turned round, and **moved** along with other steps. If you need such an editor, take a finished one. The history is the small part of it. The hundreds of peculiarities of `contenteditable` are the large one.'
      ] }
    ],
    walks: [
      { label: 'history.js: steps, groups, two piles', lang: 'js',
        code: `// history.js: a text with a memory. Every change is one kind of step: "at this place, this went and that came"
export const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);
export const turn = s => ({ at: s.at, removed: s.added, added: s.removed, before: s.after, after: s.before });

// what happened between two texts? The caret stands right behind the change
export function difference(old, now, before, after) {
  let tail = now.length - after[1];
  while (tail > 0 && !old.endsWith(now.slice(now.length - tail))) tail--;
  let at = 0;
  const most = Math.min(old.length, now.length) - tail;
  while (at < most && old[at] === now[at]) at++;
  return { at, removed: old.slice(at, old.length - tail), added: now.slice(at, now.length - tail), before, after };
}

// does this step belong to the same word?
function joins(last, step) {
  const typed = s => s.removed === '' && s.added.length === 1;
  const erased = s => s.added === '' && s.removed.length === 1;
  if (typed(last) && typed(step)) {
    const newWord = /\\s/.test(last.added) && !/\\s/.test(step.added);
    return step.at === last.at + 1 && !newWord;
  }
  return erased(last) && erased(step) && (step.at === last.at - 1 || step.at === last.at);   // Backspace, Delete
}

export function createEditor(text = '', { limit = 200, pause = 1000, now = Date.now } = {}) {
  let state = { text, selection: [text.length, text.length] };
  let past = [];                                           // groups: { steps, time, open }
  let future = [];
  let saved = null;
  const listeners = new Set();
  const publish = next => { state = next; listeners.forEach(tell => tell()); };
  const go = steps => publish(steps.reduce((s, step) => ({ text: apply(s.text, step), selection: step.after }), state));

  function record(steps, together) {
    future = [];                                           // a new branch: what was undone is gone
    const top = past.at(-1);
    const time = now();
    if (top?.open && (together || (time - top.time < pause && steps.length === 1 && joins(top.steps.at(-1), steps[0])))) {
      top.steps.push(...steps);
      top.time = time;
    } else {
      past.push({ steps: [...steps], time, open: true });
      if (past.length > limit) past.shift();
    }
  }

  const editor = {
    get: () => state,
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); },

    // the field has a new content: find out what happened
    input(value, selection, together = false) {
      if (value === state.text) return;
      const step = difference(state.text, value, state.selection, selection);
      record([step], together);
      go([step]);
    },
    // several steps, one after the other, that count as one
    all(steps) { if (steps.length) { editor.close(); record(steps); editor.close(); go(steps); } },
    // the caret was moved
    select(selection) {
      if (selection[0] === state.selection[0] && selection[1] === state.selection[1]) return;
      editor.close();
      publish({ ...state, selection });
    },
    close() { if (past.length) past.at(-1).open = false; },

    undo() {
      const group = past.pop();
      if (!group) return;
      group.open = false;
      editor.close();                                      // whoever types on now begins a new group
      future.push(group);
      go(group.steps.toReversed().map(turn));              // the last one first
    },
    redo() {
      const group = future.pop();
      if (!group) return;
      past.push(group);
      go(group.steps);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    save() { editor.close(); saved = past.at(-1) ?? null; },
    changed: () => (past.at(-1) ?? null) !== saved
  };
  return editor;
}

// "replace all" as steps: each one is meant for the text after the ones before it
export function replaceAll(editor, find, put) {
  const { text, selection } = editor.get();
  const steps = [];
  let shift = 0;
  for (let at = text.indexOf(find); find && at !== -1; at = text.indexOf(find, at + find.length)) {
    const from = at + shift;
    steps.push({ at: from, removed: find, added: put, before: selection, after: [from + put.length, from + put.length] });
    shift += put.length - find.length;
  }
  editor.all(steps);
  return steps.length;
}`,
        notes: [
          '`turn` exchanges both pairs: the texts and the selections. If one of them is forgotten, the text is right, but the caret jumps.',
          '`input` keeps the new text only through a step. So there is one single way into the text, and nothing can go past the history.',
          'The time comes in from outside, as `now`. A test can then let a second go by without waiting for one.'
        ] },
      { label: 'Editor.jsx: a field that uses it', lang: 'jsx',
        code: `import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';

export function Editor({ editor, label }) {
  const { text, selection } = useSyncExternalStore(editor.subscribe, editor.get, editor.get);
  const area = useRef(null);

  // React sets a new value, and the browser puts the caret at the end. Put it back before anybody sees it
  useLayoutEffect(() => {
    const el = area.current;
    if (el.selectionStart !== selection[0] || el.selectionEnd !== selection[1]) el.setSelectionRange(...selection);
  }, [text, selection]);

  // the menu "Edit, Undo" and gestures on phones: only the browser's own event knows them, not React's onBeforeInput
  useEffect(() => {
    const el = area.current;
    const onBefore = e => {
      if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return;
      e.preventDefault();
      if (e.inputType === 'historyUndo') editor.undo(); else editor.redo();
    };
    el.addEventListener('beforeinput', onBefore);
    return () => el.removeEventListener('beforeinput', onBefore);
  }, [editor]);

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key !== 'z' && !(key === 'y' && e.ctrlKey)) return;
    e.preventDefault();
    if (key === 'y' || e.shiftKey) editor.redo(); else editor.undo();
  }
  const place = el => [el.selectionStart, el.selectionEnd];

  return (
    <textarea ref={area} aria-label={label} value={text} onKeyDown={onKeyDown}
      onChange={e => editor.input(e.target.value, place(e.target), e.nativeEvent.isComposing)}
      onSelect={e => { if (e.target.value === editor.get().text) editor.select(place(e.target)); }}
      onCompositionStart={() => editor.close()}
      onCompositionEnd={() => editor.close()} />
  );
}`,
        notes: [
          'On Windows and Linux, many use Ctrl + Y for redo, on the Mac it is Cmd + Shift + Z. Support both, but not Cmd + Y.',
          '`preventDefault` on the key is important. Otherwise the field uses its own undo in addition, and the text goes back twice.'
        ] },
      { label: 'Editor.test.jsx: ten tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { apply, createEditor, difference, replaceAll, turn } from './history';
import { Editor } from './Editor';

afterEach(cleanup);

// a person at a keyboard: types at the caret, \`ms\` between the keys
function person(start = '', options) {
  let clock = 0;
  const editor = createEditor(start, { now: () => clock, ...options });
  const put = (added, removed = 0) => {
    const { text, selection: [a, b] } = editor.get();
    const from = a === b ? a - removed : a;
    editor.input(text.slice(0, from) + added + text.slice(b), [from + added.length, from + added.length]);
  };
  return {
    editor, wait: ms => { clock += ms; }, paste: put,
    type(s, ms = 100) { for (const c of s) { clock += ms; put(c); } },
    back(n = 1) { for (; n > 0; n--) { clock += 100; put('', 1); } },
    text: () => editor.get().text
  };
}

test('one press takes back a word, not a letter', () => {
  const p = person();
  p.type('the grey fox');
  p.editor.undo(); expect(p.text()).toBe('the grey ');
  p.editor.undo(); expect(p.text()).toBe('the ');
  p.editor.redo(); expect(p.text()).toBe('the grey ');
  expect(p.editor.get().selection).toEqual([9, 9]);
});

test('what ends a group: a pause, erasing, a jump of the caret, pasting', () => {
  const p = person();
  p.type('fo'); p.wait(1500); p.type('x');
  p.back(2);
  p.editor.undo(); expect(p.text()).toBe('fox');
  p.editor.undo(); expect(p.text()).toBe('fo');
  p.editor.undo(); expect(p.text()).toBe('');
  p.type('fox'); p.editor.select([0, 0]); p.paste('grey '); p.type('x');
  p.editor.undo(); p.editor.undo(); expect(p.text()).toBe('fox');
  p.editor.input('foxs', [4, 4]); p.editor.input('xfoxs', [1, 1]);   // somewhere else, and nobody told us of a jump
  p.editor.undo(); expect(p.text()).toBe('foxs');
});

test('after a new change there is nothing to redo', () => {
  const p = person('ab');
  p.type('c'); p.editor.undo();
  p.type('XYZ'); p.editor.redo();
  expect(p.text()).toBe('abXYZ');
  expect(p.editor.canRedo()).toBe(false);
  p.back(); p.editor.undo(); p.type('!');                    // undone, and then typed on
  p.editor.undo(); expect(p.text()).toBe('abXYZ');
});

test('a selection that was typed over comes back selected', () => {
  const p = person('the grey fox');
  p.editor.select([4, 8]);
  p.type('b');
  expect(p.text()).toBe('the b fox');
  p.editor.undo();
  expect(p.editor.get()).toEqual({ text: 'the grey fox', selection: [4, 8] });
});

test('replace all is one press, in both directions', () => {
  const p = person('fox, fox and fox');
  expect(replaceAll(p.editor, 'fox', 'raven')).toBe(3);
  expect(p.text()).toBe('raven, raven and raven');
  p.editor.undo(); expect(p.text()).toBe('fox, fox and fox');
  p.editor.redo(); expect(p.text()).toBe('raven, raven and raven');
});

test('saved, changed, and saved again by undoing', () => {
  const p = person('fox');
  expect(p.editor.changed()).toBe(false);
  p.type('s'); p.editor.save();
  p.type('!'); expect(p.editor.changed()).toBe(true);
  p.editor.undo(); expect(p.editor.changed()).toBe(false);
  p.editor.undo(); expect(p.editor.changed()).toBe(true);
});

test('2,000 random changes: all back, all forward, and each step is right by itself', () => {
  let seed = 7;
  const dice = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const p = person('', { limit: Infinity });
  const seen = [''];
  for (let i = 0; i < 2000; i++) {
    const old = p.text();
    const a = dice(old.length + 1), b = a + dice(Math.min(4, old.length - a) + 1);
    p.editor.select([a, b]);
    p.paste(['a', 'b', 'ab', 'aa', '', ' '][dice(6)]);
    if (p.text() !== old) { p.editor.close(); seen.push(p.text()); }
  }
  for (let i = seen.length - 2; i >= 0; i--) { p.editor.undo(); expect(p.text()).toBe(seen[i]); }
  for (let i = 1; i < seen.length; i++) { p.editor.redo(); expect(p.text()).toBe(seen[i]); }
});

test('the smallest difference, and turning it round', () => {
  const s = difference('aaa', 'aaaa', [1, 1], [2, 2]);
  expect(s).toEqual({ at: 1, removed: '', added: 'a', before: [1, 1], after: [2, 2] });     // the second one, not the last
  const fixed = difference('teh fox', 'the fox', [3, 3], [3, 3]);                            // autocorrect
  expect([fixed.at, fixed.removed, fixed.added]).toEqual([1, 'eh', 'he']);
  expect(apply(apply('teh fox', fixed), turn(fixed))).toBe('teh fox');
});

test('in the field: keys, the menu, and an input method that writes in several steps', () => {
  const editor = createEditor('fox');
  render(<Editor editor={editor} label="Diary" />);
  const area = screen.getByLabelText('Diary');
  const write = (value, isComposing = false) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(area, value);
    area.setSelectionRange(value.length, value.length);
    area.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing }));
  });
  write('foxs');
  expect(fireEvent.keyDown(area, { key: 'z', ctrlKey: true })).toBe(false);
  expect(area.value).toBe('fox');
  fireEvent.keyDown(area, { key: 'Z', metaKey: true, shiftKey: true });
  expect(area.value).toBe('foxs');
  act(() => area.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'historyUndo' })));
  expect(area.value).toBe('fox');

  write('foxs');
  act(() => area.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })));
  for (const v of ['foxsk', 'foxsか', 'foxsかk', 'foxsかき', 'foxs柿']) write(v, true);
  act(() => area.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })));
  fireEvent.keyDown(area, { key: 'z', ctrlKey: true });
  expect(area.value).toBe('foxs');                                 // one press for the whole word
});

test('the caret goes to the change, not to the end', () => {
  const editor = createEditor('grey fox');
  render(<Editor editor={editor} label="Diary" />);
  act(() => { editor.select([4, 4]); editor.input('grey, fox', [5, 5]); editor.undo(); });
  expect(screen.getByLabelText('Diary').selectionStart).toBe(4);
});`,
        notes: [
          'The test with 2,000 random changes is worth more than all the others together. It does not know what is right. It only demands that going back arrives exactly where one had been.',
          'Thirteen parts were broken on purpose, such as the emptying of `future`, the reverse order and the closing at an input method. In the first round two went unnoticed, and the tests were sharpened. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'the same with classes, as it is often asked', lang: 'js',
        code: `// the command pattern as in the book: each kind of change is a class
class Insert {
  constructor(at, text) { this.at = at; this.text = text; }
  execute(doc) { return doc.slice(0, this.at) + this.text + doc.slice(this.at); }
  undo(doc) { return doc.slice(0, this.at) + doc.slice(this.at + this.text.length); }
}
class Erase {
  constructor(at, length) { this.at = at; this.length = length; }
  execute(doc) { this.gone = doc.slice(this.at, this.at + this.length);      // keep it, or it is lost
    return doc.slice(0, this.at) + doc.slice(this.at + this.length); }
  undo(doc) { return doc.slice(0, this.at) + this.gone + doc.slice(this.at); }
}
class Many {
  constructor(list) { this.list = list; }
  execute(doc) { return this.list.reduce((d, c) => c.execute(d), doc); }
  undo(doc) { return this.list.reduceRight((d, c) => c.undo(d), doc); }       // from behind
}`,
        notes: [
          'Good if the changes are of very different kinds, such as in a drawing program: move, rotate, colour. For text, the single form of our step is shorter, and it can be stored.'
        ] }
    ],
    demos: [
      {
        title: 'Look into the two piles',
        intro: 'Write in the field and press Undo and Redo, also with the keys. Below you see the groups. Try a pause, erasing, and typing after an undo.',
        markup: `<div class="demo-controls"><button type="button" class="ud-undo">Undo</button><button type="button" class="ud-redo">Redo</button><button type="button" class="ud-all">Replace fox by raven</button><button type="button" class="ud-reset">Start again</button></div>
          <div class="demo-stage"><label>Night diary<textarea class="ud-text" rows="3" spellcheck="false"></textarea></label><p>Can be undone</p><ol class="ud-past"></ol><p>Can be redone</p><ol class="ud-future"></ol></div><p class="demo-readout ud-read" aria-live="polite"></p>`,
        css: '.ud-text{display:block;width:100%;box-sizing:border-box;margin:4px 0 10px;font:16px/1.5 ui-monospace,monospace}.ud-past,.ud-future{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px;padding:0;min-height:32px}.ud-past li,.ud-future li{padding:4px 8px;border-radius:8px;border:1px solid #3aa86b;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap}.ud-future li{border-color:#c9992e}:root[data-theme="light"] .ud-past li{border-color:#17713c}:root[data-theme="light"] .ud-future li{border-color:#8a5a00}',
        js(root, G) {
          const $ = s => root.querySelector(s), area = $('.ud-text'); let text, sel, past, future, composing = false;
          const apply = (t, s) => t.slice(0, s.at) + s.added + t.slice(s.at + s.removed.length), turn = s => ({ at: s.at, removed: s.added, added: s.removed, before: s.after, after: s.before });
          const one = s => s.removed === '' && s.added.length === 1, gone = s => s.added === '' && s.removed.length === 1;
          const joins = (a, b) => one(a) && one(b) ? b.at === a.at + 1 && !(/\s/.test(a.added) && !/\s/.test(b.added)) : gone(a) && gone(b) && (b.at === a.at - 1 || b.at === a.at);
          const name = g => { const f = g.steps[0]; if (g.name) return g.name; const inn = g.steps.map(s => s.added).join(''), out = g.steps.map(s => s.removed); return (inn ? '+ ' + inn.replace(/\n/g, '↵') : '') + (out.join('') ? (inn ? ' ' : '') + '- ' + (f.at > g.steps[g.steps.length - 1].at ? out.reverse() : out).join('').replace(/\n/g, '↵') : ''); };
          const say = t => G.put($('.ud-read'), t), draw = () => { for (const [list, el] of [[past, $('.ud-past')], [future, $('.ud-future')]]) G.put(el, list.slice(-12).map(g => G.el('li', {}, name(g)))); };
          const close = () => { if (past.length) past[past.length - 1].open = false; }, show = () => { area.value = text; area.setSelectionRange(sel[0], sel[1]); draw(); }, go = steps => { for (const s of steps) { text = apply(text, s); sel = s.after; } };
          function difference(now, caret) { let tail = now.length - caret; while (tail > 0 && !text.endsWith(now.slice(now.length - tail))) tail--; let at = 0; const most = Math.min(text.length, now.length) - tail; while (at < most && text[at] === now[at]) at++; return { at, removed: text.slice(at, text.length - tail), added: now.slice(at, now.length - tail), before: sel, after: [caret, caret] }; }
          function record(steps, together, label) { const had = future.length; future = []; const top = past[past.length - 1], time = Date.now(); if (top && top.open && (together || (time - top.time < 1000 && joins(top.steps[top.steps.length - 1], steps[0])))) { top.steps.push(...steps); top.time = time; } else { past.push({ steps: [...steps], time, open: !label, name: label }); if (past.length > 200) past.shift(); } return had; }
          area.addEventListener('compositionstart', () => { composing = true; close(); }); area.addEventListener('compositionend', () => { composing = false; close(); });
          area.addEventListener('input', () => { if (area.value === text) return; const s = difference(area.value, area.selectionEnd), had = record([s], composing); go([s]); draw(); say(had ? 'A new change: the redo pile was thrown away.' : `${past.length} ${past.length === 1 ? 'group' : 'groups'} can be undone.`); });
          const moved = () => { if (area.value !== text || composing) return; const a = area.selectionStart, b = area.selectionEnd; if (a !== sel[0] || b !== sel[1]) { sel = [a, b]; close(); } }; for (const t of ['keyup', 'pointerup', 'focus']) area.addEventListener(t, moved);
          const undo = () => { const g = past.pop(); if (!g) return say('Nothing to undo.'); close(); g.open = false; future.push(g); go([...g.steps].reverse().map(turn)); show(); say(`Taken back: ${name(g)}`); }, redo = () => { const g = future.pop(); if (!g) return say('Nothing to redo.'); past.push(g); go(g.steps); show(); say(`Done again: ${name(g)}`); };
          area.addEventListener('beforeinput', e => { if (/^history/.test(e.inputType || '')) { e.preventDefault(); (e.inputType === 'historyUndo' ? undo : redo)(); } });
          area.addEventListener('keydown', e => { if (composing || !(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase(); if (k !== 'z' && !(k === 'y' && e.ctrlKey)) return; e.preventDefault(); (k === 'y' || e.shiftKey ? redo : undo)(); });
          $('.ud-undo').addEventListener('click', undo); $('.ud-redo').addEventListener('click', redo);
          $('.ud-all').addEventListener('click', () => { const steps = []; let shift = 0; for (let at = text.indexOf('fox'); at !== -1; at = text.indexOf('fox', at + 3)) { const p = at + shift; steps.push({ at: p, removed: 'fox', added: 'raven', before: sel, after: [p + 5, p + 5] }); shift += 2; } if (!steps.length) return say('There is no fox in the text.'); close(); record(steps, false, `${steps.length} x fox > raven`); go(steps); show(); say(`${steps.length} places changed, one group.`); });
          const start = () => { text = 'fox, fox and fox'; sel = [text.length, text.length]; past = []; future = []; show(); say('Nothing has been changed yet.'); }; $('.ud-reset').addEventListener('click', start); start();
        },
        read: 'Type three words, undo twice, then type one letter: the redo pile is gone. Select a word, type over it and undo: it is selected again.'
      },
      {
        title: 'In the wrong order',
        intro: 'Three places were changed from fox to raven. Take the three steps back one by one, once from behind and once from the front.',
        markup: `<div class="demo-controls"><label>Take back <select class="or-how"><option value="front">the first step first</option><option value="behind">the last step first</option></select></label><button type="button" class="or-one">Take back one</button><button type="button" class="or-again">Start again</button></div>
          <div class="demo-stage"><p class="or-text"></p><p>Steps left: <span class="or-left"></span></p></div><p class="demo-readout or-read" aria-live="polite"></p>`,
        css: '.or-text{font:20px/1.5 ui-monospace,monospace;overflow-wrap:anywhere;margin:0 0 8px}.or-text mark{background:#5a4a12;color:#fff3c4;border-radius:4px}:root[data-theme="light"] .or-text mark{background:#ffe9a8;color:#4a3500}',
        js(root, G) {
          const $ = s => root.querySelector(s); let text, left;
          const start = () => { text = 'raven, raven and raven'; left = [0, 7, 17]; G.put($('.or-text'), text); G.put($('.or-left'), 'at ' + left.join(', at ')); G.put($('.or-read'), 'Each step says: here, take out 5 letters and put in fox.'); };
          $('.or-one').addEventListener('click', () => { if (!left.length) return G.put($('.or-read'), 'All three were taken back. Start again?'); const at = $('.or-how').value === 'front' ? left.shift() : left.pop(), gone = text.slice(at, at + 5); G.put($('.or-text'), [text.slice(0, at), G.el('mark', {}, 'fox'), text.slice(at + 5)]); text = text.slice(0, at) + 'fox' + text.slice(at + 5); G.put($('.or-left'), left.length ? 'at ' + left.join(', at ') : 'none'); G.put($('.or-read'), `At ${at}, "${gone}" was taken out. ${gone === 'raven' ? 'That was right.' : 'That was not a raven any more.'}${left.length ? '' : text === 'fox, fox and fox' ? ' The old text is back.' : ' The text is garbled.'}`); });
          for (const c of ['.or-again', '.or-how']) $(c).addEventListener(c === '.or-how' ? 'change' : 'click', start); start();
        },
        read: 'The first step alone always looks right. It is the second one that hits the wrong letters, because the text has become two letters shorter.'
      }
    ],
    mistakes: [
      { wrong: 'A copy of the whole text for each letter.', right: 'With 500 KB and 1,000 letters, that is 500 MB. Store the change.' },
      { wrong: 'Redo stays possible after a new change.', right: 'The steps belong to another text. Empty the pile.' },
      { wrong: 'Each letter is a step of its own.', right: 'Group by words, and close the group after a pause, a jump or erasing.' },
      { wrong: 'Taking back several steps from the front.', right: 'The places are only right from behind.' },
      { wrong: 'Working out the change from the pressed key.', right: 'Pasting, autocorrect and phones do not fit. Compare the old and the new text.' },
      { wrong: 'After an undo, the caret stands at the end.', right: 'Store the selection in the step and set it in `useLayoutEffect`.' },
      { wrong: '`onBeforeInput` of React for the undo menu.', right: 'That is another event. Listen on the element itself.' }
    ],
    say: [
      'I store changes, not copies. A step says: at this place, this text went and that text came, plus the selection before and after. If I exchange went and came, I have the step that takes it back. With a text of 500 KB and 1,000 letters, that was 1.2 instead of 500 MB in my measurement.',
      'There are two piles. Undo takes the top step, turns it round, carries it out and puts it on the redo pile. A new change empties the redo pile, because those steps were meant for a text that no longer comes about. Otherwise redo puts letters in the wrong places.',
      'So that one press takes back a word and not a letter, I collect steps in groups. A group ends at a new word, after a second of pause, when typing turns into erasing, and when the caret jumps. "Replace all" is one group as well. Within a group, I take back from behind.',
      'In React, I set the caret in a layout effect, since the browser puts it at the end otherwise. During the composition of an input method, everything goes into one group. And with several people, each one needs a pile of their own, with positions that move along with the changes of the others.'
    ],
    follow: [
      ['Would you keep steps or snapshots for a drawing program?', 'It depends on what a change touches. If a shape is moved, a step with the old and the new position is tiny. If a filter changes a whole picture, the step cannot be turned round by calculation, and one has to keep the old pixels, at least for the changed area. Many programs mix both: steps, and a snapshot every now and then. With unchangeable data, a snapshot is cheap anyway, since the unchanged parts are shared.'],
      ['How do you handle a slider that sends sixty values per second?', 'Everything between pressing and letting go is one group. So I open a group on `pointerdown` and close it on `pointerup`. The group does not even have to hold sixty steps: the first old value and the last new one are enough. The same applies to dragging a shape or to a colour picker.'],
      ['What does undo do with a change that the server has refused?', 'It depends on whether the change is still on the screen. If the page has taken it back because of the error, its step has to leave the pile as well, and the ones after it must be adapted. This is hard with positions. It is easier to keep the change locally and to try to save it again. Then the history remains whole, and only the state "not saved" is visible.'],
      ['How do you test such a history?', 'With a random test. Make thousands of random changes, remember each text, then go all the way back and all the way forward, and compare each time. This needs a fixed seed, so that an error can be repeated. It finds the cases one does not think of, such as erasing at the very beginning or typing over a selection of the same letters.'],
      ['Why not simply use the undo of the browser through `document.execCommand`?', 'With `insertText`, one could change a field in such a way that the browser\'s own history knows about it. This works in many places to this day, but it is marked as outdated, and nobody promises how long it stays. For a small tool, it can be a sensible shortcut. For an editor that a product depends on, I would build my own history.']
    ],
    quiz: [
      ['What does a step contain?', 'The place, what was removed, what was added, and the selection before and after.'],
      ['How do you get the step that takes it back?', 'Exchange removed and added, and also before and after.'],
      ['`abc`, undo, then type `XYZ`, then redo. What stands there?', '`abXYZ`. The redo pile is empty.'],
      ['When does a letter begin a new group?', 'At a new word, after a pause, after erasing, or if the caret had jumped.'],
      ['Why from behind?', 'Each step knows the places after the ones before it.'],
      ['How does one find the change in `aaa` to `aaaa`?', 'With the help of the caret. It stands directly behind the new letter.'],
      ['Two people write. Why is one common pile wrong?', 'Undo would take back what the other person wrote.']
    ],
    takeaways: [
      'Store what went and what came, not the whole text.',
      'Turning a step round gives the way back.',
      'A new change empties redo.',
      'Groups are words, and a press takes back a group.',
      'Always take back from behind.',
      'Compare the texts, do not guess from the keys.',
      'The caret and the selection belong to the step.',
      'Everybody has their own pile.'
    ],
    related: ['design-collaborative-editor', 'controlled-vs-uncontrolled', 'choosing-state-management', 'js-dom-events', 'kanban-board'],
    staff: [
      'With several people: own piles, positions that move along.',
      'Undo what is in the document, not what is on the screen.',
      'Store the piles only together with the version of the text.',
      'For rich text, take a finished editor.'
    ],
    sources: [
      ['W3C: Input Events, the list of inputType values', 'https://www.w3.org/TR/input-events-1/'],
      ['MDN: beforeinput', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/beforeinput_event'],
      ['MDN: setSelectionRange', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange'],
      ['MDN: isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/isComposing'],
      ['React: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['Refactoring Guru: Command', 'https://refactoring.guru/design-patterns/command'],
      ['Yjs: Y.UndoManager', 'https://docs.yjs.dev/api/undo-manager']
    ],
    portal: {
      good: [
        'One reversible step `{ at, removed, added, before, after }`; swapping both pairs gives the undo step. Undo and redo move groups between two stacks, and every new change empties redo. 1,000 edits in 500 KB: 1.2 MB instead of 500 MB of snapshots.',
        'Group keystrokes by word, pause, erase and caret jump; undo a group in reverse order. Derive the change by comparing texts with the caret as a hint, keep one group during IME composition, restore the selection in `useLayoutEffect`.'
      ],
      code: { lang: 'js', tags: ['command pattern', 'undo', 'stack', 'editor'], src: "const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);\nconst turn = s => ({ at: s.at, removed: s.added, added: s.removed, before: s.after, after: s.before });\n\nlet past = [], future = [];          // groups of steps\nfunction change(steps) { past.push(steps); future = []; run(steps); }   // new branch: redo is gone\nfunction undo() { const g = past.pop(); if (g) { future.push(g); run(g.toReversed().map(turn)); } }\nfunction redo() { const g = future.pop(); if (g) { past.push(g); run(g); } }" }
    }
  });
})();
