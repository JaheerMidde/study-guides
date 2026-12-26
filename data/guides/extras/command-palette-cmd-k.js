(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // A word as a row of letter boxes; `at` are the places that count.
  const word = (text, x, y, at, k) => [...text].map((c, i) => c === ' ' ? '' : B(x + i * 26, y, 24, 30, at.includes(i) ? k : 'f-none', [c, at.includes(i) ? 'd-mono d-small d-bold' : 'd-mono d-small d-dim'])).join('');
  // Stepper frame: field, results (one active), focus and note.
  const fr = (q, rows, active, focus, note, k = 'd-dim') => `${!rows.length ? B(14, 12, 380, 164, 'f-none', ['the palette is closed', S]) : B(14, 12, 380, 34, 'f-yellow', [q || 'Search commands', q ? 'd-mono d-bold' : S])}${rows.map((r, i) => B(14, 54 + i * 32, 380, 28, i === active ? 'f-blue' : 'f-grey', [r, R])).join('')}${T(560, 30, 'the focus is on', S + ' d-mid')}${B(460, 40, 200, 38, 'f-green', [focus, 'd-bold d-small'])}${T(560, 128, note, k + ' d-small d-mid')}`;

  registerGuide('command-palette-cmd-k', {
    schema: 2,
    id: 'command-palette-cmd-k', track: 'extras', order: 12, level: 'Hard',
    title: 'Command palette (Cmd+K): fuzzy search and keyboard control',
    concepts: ['ui', 'accessibility', 'algorithms', 'keyboard'],
    verified: '2026-12-25',
    goal: 'In the Pennywhistle Playhouse, Orla runs the stage from a computer. She presses Ctrl + K, types "ring" to show the rings of Saturn, and Enter. But the first hit is "Bring out the rings", with the letters r-i-n-g marked in the word "Bring". By the end of this guide you will be able to build a command palette that understands which letters are meant, puts the right command first, never takes the focus away from the field, and leaves the shortcuts of others alone.',
    question: ['Build a command palette like the one in Linear or VS Code. Cmd + K opens it, one types a few letters, the arrows choose, Enter runs the command.'],
    ask: [
      'How do you find "Reset sky" when somebody types "**rsky**"?',
      'Several commands fit. Which one is **first**, and why?',
      'The arrows move through the list. Where is the **focus** during this?',
      'What can go wrong with a shortcut that applies to the **whole page**?'
    ],
    plain: 'A program has a hundred commands in menus. How do you build a field in which three letters are enough to find and run the right one?',
    expects: [
      'That letters only have to come in the right **order**, not next to each other.',
      'That you look for the **best** way through the letters, not the first one.',
      'That the focus stays in the field, with `aria-activedescendant`.',
      'That you use a real `<dialog>` and get the way back for free.',
      'That on a Mac you take **only** Cmd, and accept if somebody else has used the key.'
    ],
    words: [
      ['Command palette', 'A field that finds and runs commands.'],
      ['Command', 'A name, an id, and something that happens.'],
      ['Fuzzy search', 'The letters have to come in this order, but others may stand in between.'],
      ['Hit', 'A command that contains all letters, and the places where they stand.'],
      ['Score', 'A number that says how good a hit is.'],
      ['Greedy', 'Always take the first thing that fits. Quick, and sometimes wrong.'],
      ['Dynamic programming', 'Solve small parts, keep the best result of each, and build on it.'],
      ['Combobox', 'A field with a list that belongs to it.'],
      ['`aria-activedescendant`', 'Says which row is meant although the focus is in the field.'],
      ['Active row', 'The one that Enter would run.'],
      ['`metaKey`', 'The Cmd key on a Mac, the Windows key elsewhere.'],
      ['`repeat`', 'The key is being held down, and the event comes again and again.'],
      ['Folding', 'Making capitals small and taking accents away before comparing.'],
      ['Recent', 'What was used last.']
    ],
    prereqs: [['accessible-modal-dialog-element', 'what `<dialog>` does by itself'], ['keyboard-navigation-focus', 'focus and active row'], ['memoize', 'keeping results that are needed again']],
    analogy: {
      title: 'calling out to the stage',
      paras: [
        'Orla stands at the edge of the stage and calls "Rings!". Everybody knows what she means: the rings of Saturn have to come down. Nobody thinks of "**Bring** out ...", although the same letters are in it. People look for the word that fits best. They do not stop at the first place where the letters happen to come.',
        'And while she calls, she does not run to the ropes herself. She stays at her place, points at somebody with her finger, and says "you". So she can go on calling at once. This is how the palette does it: the focus stays in the field, and only the finger moves through the list.'
      ]
    },
    figures: [
      {
        id: 'ring', viewBox: '0 0 720 186', title: 'Twice "ring", twice other letters',
        desc: 'Bring out the rings. The greedy search takes the letters 1 to 4 in Bring, in the middle of a word. The best way takes the letters 14 to 17 at the beginning of rings.',
        caption: 'Both find the command. But only below does the marking show **why** it fits, and only there is the score right.',
        svg: `${T(14, 24, 'greedy: the first letters that fit', 'd-bold d-small')}${word('Bring out the rings', 14, 36, [1, 2, 3, 4], 'f-red')}${T(540, 56, 'middle of a word', 'd-bad d-small')}${T(14, 110, 'the best way', 'd-bold d-small')}${word('Bring out the rings', 14, 122, [14, 15, 16, 17], 'f-green')}${T(540, 142, 'beginning of a word', 'd-good d-small')}`
      },
      {
        id: 'points', viewBox: '0 0 720 212', title: 'What a letter is worth',
        desc: 'At the very beginning of the name 10, at the beginning of a word 8, elsewhere 1. If it stands directly behind the previous hit, 6 more. If there is a gap, up to 3 less. Example: sky in Reset sky is 8, 1 plus 6, 1 plus 6, together 22.',
        caption: 'The numbers are a matter of taste. The **order** is not: beginning before middle, together before scattered.',
        svg: `${[['beginning of the name', '10', 'f-green'], ['beginning of a word', '8', 'f-green'], ['anywhere else', '1', 'f-grey'], ['directly behind the last one', '+ 6', 'f-blue'], ['with a gap', 'up to - 3', 'f-red']].map(([t, n, k], i) => `${T(14, 32 + i * 38, t, R)}${B(240, 12 + i * 38, 96, 32, k, [n, 'd-mono d-bold'])}`).join('')}${T(550, 32, 'sky in "Reset sky"', 'd-bold d-small d-mid')}${[['s', '8'], ['k', '1 + 6'], ['y', '1 + 6']].map(([c, n], i) => `${B(420 + i * 90, 50, 80, 36, 'f-green', [c, 'd-mono d-bold'])}${T(460 + i * 90, 110, n, M + ' d-mid')}`).join('')}${T(550, 160, '8 + 7 + 7 = 22', 'd-bold d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 174', title: '"sky": which command is on top?',
        desc: 'Greedy: Show the key to the sky gets 15, because S stands at the very beginning, and Reset sky gets 6. So the wrong one is on top. Best way: both get 22, and the shorter name wins: Reset sky.',
        caption: 'The greedy search does not only mark the wrong letters. It also puts the **wrong command** on top.',
        svg: `${[['greedy', [['Show the key to the sky', 15, 'f-red'], ['Reset sky', 6, 'f-grey']], 14], ['best way, then the shorter name', [['Reset sky', 22, 'f-green'], ['Show the key to the sky', 22, 'f-grey']], 380]].map(([t, rows, x]) => `${T(x + 160, 24, t, 'd-bold d-small d-mid')}${rows.map(([n, v, k], i) => `${B(x, 40 + i * 52, 246, 40, k, [n, R])}${B(x + 256, 40 + i * 52, 66, 40, 'f-blue', [v, 'd-mono d-bold'])}`).join('')}`).join('')}${T(197, 164, 'Enter runs the wrong one', 'd-bad d-small d-mid')}${T(541, 164, 'Enter runs what she meant', 'd-good d-small d-mid')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 186', title: 'The focus stays, the finger moves',
        desc: 'The field has the focus. Its attribute aria-activedescendant contains the id of the active row. Arrow down changes only this id. The screen reader reads out the row, and typing goes on in the field.',
        caption: 'If the focus went into the list, the next letter would go **nowhere**.',
        svg: `${B(14, 24, 260, 60, 'f-yellow', ['field', 'd-bold'], ['has the focus, always', S])}${B(14, 112, 260, 44, 'f-none', ['aria-activedescendant="c-reset"', M])}${L('M144 84 V112')}${A('M274 134 H402')}${B(406, 24, 300, 38, 'f-grey', ['c-key', M])}${B(406, 70, 300, 38, 'f-grey', ['c-lift', M])}${B(406, 116, 300, 38, 'f-blue', ['c-reset: active', 'd-mono d-small d-bold'])}${T(338, 122, 'points at', S + ' d-mid')}`
      },
      {
        id: 'key', viewBox: '0 0 720 192', title: 'Whose key is it?',
        desc: 'On Windows and Linux: Ctrl + K opens the palette. On a Mac: Cmd + K opens it, Ctrl + K deletes to the end of the line in a text field and stays with the field. If an editor has used Cmd + K for a link, defaultPrevented is true, and the palette stays closed. If the key is held down, repeat is true and nothing more happens.',
        caption: '`metaKey || ctrlKey` stands in nearly every example. On a Mac it takes away a key from the **text field**.',
        svg: `${[['Windows, Linux: Ctrl + K', 'opens the palette', 'f-green'], ['Mac: Cmd + K', 'opens the palette', 'f-green'], ['Mac: Ctrl + K', 'belongs to the text field: delete to the end', 'f-orange'], ['an editor has used it: link', 'stays closed', 'f-orange']].map(([a, b, k], i) => `${B(14, 12 + i * 44, 270, 36, 'f-grey', [a, R])}${A(`M284 ${30 + i * 44} H346`)}${B(350, 12 + i * 44, 356, 36, k, [b, R])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'show', viewBox: '0 0 720 188', title: 'Orla resets the sky',
      desc: 'Seven frames with field, results, active row and focus. 1: closed, the focus on the Start button. 2: Ctrl K, the last used on top. 3: s typed. 4: sky typed, Reset sky on top. 5: arrow down, the second is active, focus still in the field. 6: arrow up again. 7: Enter, closed, focus back, then the command runs.',
      svg: `<g class="step-frame" data-caption="Step 1: the focus is on the button Start the show. The palette is closed.">${fr('', [], -1, 'Start the show', 'closed')}</g>
        <g class="step-frame" data-caption="Step 2: Ctrl + K. The palette opens, the focus is in the field. Nothing has been typed, so the command she used last is on top.">${fr('', ['Dim the lights', 'Show the key to the sky', 'Reset sky', 'Bring out the rings'], 0, 'the field', 'what was used last first')}</g>
        <g class="step-frame" data-caption="Step 3: an s. All five commands contain one, but not all equally well. Names that begin with it are on top.">${fr('s', ['Show the key to the sky', 'Reset sky', 'Rings of Saturn', 'Dim the lights'], 0, 'the field', 'the beginning counts most')}</g>
        <g class="step-frame" data-caption="Step 4: sky. Two commands are left, both with 22 points. The shorter name is on top and active.">${fr('sky', ['Reset sky', 'Show the key to the sky'], 0, 'the field', '22 and 22: the shorter one', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: arrow down. The second row is active and is read out. The focus has not moved, she could go on typing at once.">${fr('sky', ['Reset sky', 'Show the key to the sky'], 1, 'the field', 'only the finger moves')}</g>
        <g class="step-frame" data-caption="Step 6: arrow down once more. After the last row comes the first one again.">${fr('sky', ['Reset sky', 'Show the key to the sky'], 0, 'the field', 'round and round')}</g>
        <g class="step-frame" data-caption="Step 7: Enter. First the dialog closes, and the focus is on the button again. Then the command runs. If it wants to move the focus itself, it can do so now.">${fr('', [], -1, 'Start the show', 'closed, then run', 'd-good')}</g>`
    }],
    bigPicture: [
      'A command palette consists of three parts that have little to do with each other: a **shortcut** for the whole page, a **search** that gives points, and a **list** that is controlled from a field. Each of them has one mistake that nearly everybody makes, and all three only show with real users.',
      { figure: 'focus' },
      'The dialog itself is hardly any work today. `<dialog>` with `showModal()` brings the layer on top, Escape, the locked background and the way back of the focus. Whoever builds this from `<div>` elements spends half of the interview on it.'
    ],
    stepsIntro: ['Orla manages the stage for "Journey to Saturn", Caspian does the lights. There are five commands: "Show the key to the sky", "Reset sky", "Bring out the rings", "Rings of Saturn" and "Dim the lights". The seven tests ran in jsdom with React 19.3.1, with a stand-in for `<dialog>`, because jsdom does not know `showModal`.'],
    steps: [
      {
        title: 'letters in the right order',
        body: [
          'Nobody types whole names. "rsky" is meant to find "Reset sky". So the rule is: each letter of the query has to occur, in this order, with anything in between. The first version of this is written in five minutes: go through the name, and whenever the next letter fits, take it.',
          { figure: 'ring' },
          'It answers "does it fit?" correctly. But it takes the **first** place where a letter fits, and never thinks again. With "ring", it is already done in the word "Bring".'
        ]
      },
      {
        title: 'give points',
        body: [
          { figure: 'points' },
          'What makes a hit good? People type the beginnings of words, and they type letters that stand together. So both give points, and gaps cost some.',
          'A capital letter in the middle also counts as a beginning, so that "ug" finds `getUserGroups` well. A gap costs 3 at most, or long names would never have a chance.'
        ]
      },
      {
        title: 'find the best way, not the first',
        body: [
          { figure: 'order' },
          'For each letter of the query, we look at **all** places where it could stand. For each of them, we keep the best way to get there. The next letter builds on these. At the end, the way with the most points wins. This is dynamic programming: the same idea as with the longest common subsequence.',
          'What does it cost? 1,000 commands took 6.5 ms per letter in Node 24, 10,000 took 54. For a palette that is more than enough. Above that, first filter with the simple version, and only calculate the best way for what is left.'
        ]
      },
      {
        title: 'compare without capitals and accents',
        body: [
          '"uber" should find "Über uns". So accents are taken away from both sides, and everything becomes small. There is a trap in it. In some alphabets, a text gets **longer** when it is made small: `\'İ\'.toLowerCase()` has two signs. Then all places after it are wrong by one, and the marking slips.',
          'So we fold sign by sign, and each one stays one. The place in the folded text is then the place in the original.',
          'And give commands other words: "Dim the lights" should also be found with "dark" or "lamp". In practice, this helps more than any cleverness in the points. Look at what people type without finding anything.'
        ]
      },
      {
        title: 'the list, controlled from the field',
        body: [
          'The field gets `role="combobox"`, the list `listbox`, the rows `option`. The arrows change only which row is active. `preventDefault` is needed, since Up would otherwise put the caret at the beginning of the field.',
          'The active row is remembered by its **id**, not its number. If results arrive later or the list changes, number 3 is suddenly another command, and Enter runs it. With each new letter, the choice begins again at the top.',
          { stepper: 'show' }
        ]
      },
      {
        title: 'a shortcut that takes nothing from anybody',
        body: [
          { figure: 'key' },
          '`(e.metaKey || e.ctrlKey) && e.key === \'k\'` contains three mistakes. On a Mac, Ctrl + K deletes to the end of the line in each text field, and many people use this. With caps lock, `e.key` is a capital `K`. And if the key is held down, the palette opens and closes thirty times a second, unless `e.repeat` is checked.',
          'Text editors like to use Cmd + K for a link. If they have dealt with it, `defaultPrevented` is true, and we stay out of it. This works because we listen on `window`, so we are the last to be asked.'
        ]
      },
      {
        title: 'close first, then run',
        body: [
          'When Enter is pressed, the dialog closes first. The browser then puts the focus back to where it was. Only after that does the command run. If it opens another dialog or jumps to a field, it can move the focus itself, and nobody takes it away again.',
          'The other way round, the command puts the focus into a field, then the dialog closes and takes it back. This looks as if the command had not worked.',
          { callout: { kind: 'warn', paras: ['While somebody is writing with an input method, for instance in Japanese, Enter means "take this word". The event has `isComposing: true` then. Without a check, the first command runs while the person is still choosing a character.'] } }
        ]
      }
    ],
    stepsAfter: [
      'What does one see before anything has been typed? Not an empty box. What was used last is on top, then the rest in a sensible order. Most people run the same five commands again and again, so this is the case that happens most often. Two or three ids in `localStorage` are enough.',
      'And do not forget: the palette is the **second** way to a command, never the only one. Somebody on a phone has no Cmd key, and somebody who is new does not know what can be typed. So each command also exists as a button or in a menu. A small button "Search" with "Ctrl K" next to it opens the palette as well, and it shows people that it exists. If each row also shows the shortcut of its command, people learn them in passing.',
      'If the time gets short in an interview, build the list with the simple search first, then the keys, then the points. Say early on that the simple search takes the wrong letters now and then, and name an example. Whoever can say "ring marks Bring" has understood the problem, even if the better version is only sketched on the board. The shortcut comes last. It is five lines, and the talk about whose key it is takes longer than writing it.',
      'One more word on the points. Do not tune them by feeling. Write down twenty pairs from real use, "sky means Reset sky", "ring means Rings of Saturn", and let a test check them. Then one can change a number and sees at once whether something else gets worse. Without such a list, every improvement for one query quietly spoils another.'
    ],
    staffIntro: 'A staff-level answer adds four points: where the commands come from, search on the server, commands with questions, and measuring.',
    staffPoints: [
      { title: 'Commands that come and go', body: [
        'In a large product, no central list knows all commands. Each part of the page registers its own while it is on the screen: `useCommands([...])`, and takes them away when it disappears. "Delete this scene" exists only as long as a scene is open.',
        'Then one needs rules. Ids have to be unique, with a prefix for each area. What is not possible at the moment is better left out than shown in grey. And the rights of the person are checked where the command is carried out, not only in the list.'
      ] },
      { title: 'Search that needs the server', body: [
        'If the palette is also meant to find documents, these come from the server. Show the local commands **at once**, and add the others below them when they arrive, in a group of their own. Never put them in between. Otherwise the row that somebody is just about to run moves away from under the finger.',
        { callout: { kind: 'staff', paras: ['Late answers are the classic mistake here. The answer for "sk" arrives after the one for "sky" and overwrites it. Break off the old request with an `AbortController`, or check whether the query is still the same. Wait about 150 ms before asking, but only for the server, never for the local commands.'] } }
      ] },
      { title: 'Commands that ask something', body: [
        '"Dim the lights ..." needs a number, "Move scene ..." a destination. Then the palette does not close, but shows the next list. Keep the pages as a pile. Backspace in the empty field goes back one, and Escape closes everything, or goes back one as well. Decide on one of the two and stay with it.',
        'If a command cannot be undone, do not ask in the palette. Close it and show the usual dialog, as everywhere else.'
      ] },
      { title: 'What you measure', body: [
        'Three numbers show whether it is any good. How often is the **first** row taken? If it is less than about two thirds, the order is not right. Which queries find nothing? They are a list of missing words. And how long does it take from opening to Enter? Do not store what people type without thinking about it. Names and other private things may be among it.'
      ] }
    ],
    walks: [
      { label: 'search.js: points and the best way', lang: 'js',
        code: `// search.js: which command is meant, and which letters show it?
// one sign stays one sign, so the places are right for the original text as well
const fold = text => Array.from({ length: text.length }, (_, i) => text[i].normalize('NFD')[0].toLowerCase()).join('');

// how good is it to find a letter here?
function worth(text, i) {
  if (i === 0) return 10;
  if (/[^\\p{L}\\p{N}]/u.test(text[i - 1])) return 8;                          // the beginning of a word
  if (/\\p{Lu}/u.test(text[i]) && /\\p{Ll}/u.test(text[i - 1])) return 8;      // aB: also a beginning
  return 1;
}

export function match(query, text) {
  const q = fold(query.replace(/\\s+/g, ''));
  const t = fold(text);
  if (q === '') return { score: 0, at: [] };
  // for each letter of the query, and each place where it could stand: the best way there
  let ways = [{ score: 0, at: [] }];
  for (const letter of q) {
    const next = [];
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== letter) continue;
      let best = null;
      for (const way of ways) {
        const last = way.at.at(-1);
        if (last >= i) continue;
        const step = last === undefined ? 0 : i === last + 1 ? 6 : -Math.min(3, i - last - 1);
        if (!best || way.score + step > best.score) best = { score: way.score + step, way };
      }
      if (best) next.push({ score: best.score + worth(text, i), at: [...best.way.at, i] });
    }
    ways = next;                                                             // empty: this letter does not come
  }
  return ways.reduce((a, b) => (a && a.score >= b.score ? a : b), null);
}

export function search(commands, query, recent = []) {
  const freshness = c => { const i = recent.indexOf(c.id); return i === -1 ? 0 : recent.length - i; };
  return commands
    .map((command, order) => {
      const hit = match(query, command.name);
      const other = hit ? null : (command.also ?? []).map(word => match(query, word)).find(Boolean);
      return { command, order, at: hit?.at ?? [], score: hit ? hit.score : other ? other.score - 5 : null };
    })
    .filter(r => r.score !== null)
    .sort((a, b) => b.score - a.score                                       // the better hit
      || freshness(b.command) - freshness(a.command)                        // used not long ago
      || (query.trim() && a.command.name.length - b.command.name.length)    // the shorter name
      || a.order - b.order);                                                // as it was given
}`,
        notes: [
          '`ways` contains one entry for each place where the last letter could stand. A new letter looks at all of them and takes the best one.',
          '`at` comes along with it, so one knows at the end which letters to mark.',
          'Other words are worth five points less than the name. So a command that is called that comes first.'
        ] },
      { label: 'Palette.jsx: shortcut, dialog, list', lang: 'jsx',
        code: `import { useEffect, useId, useRef, useState } from 'react';
import { search } from './search';

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

// Cmd+K on Apple, Ctrl+K elsewhere. On a Mac, Ctrl+K belongs to the text field: delete to the end of the line
export function useShortcut(run) {
  const latest = useRef(run);
  useEffect(() => { latest.current = run; });
  useEffect(() => {
    const onKey = e => {
      const right = isMac() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
      if (!right || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'k' || e.repeat || e.defaultPrevented) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export function Palette({ commands, recent, onRun }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  useShortcut(() => { if (dialog.current.open) dialog.current.close(); else { setOpen(true); dialog.current.showModal(); } });

  function run(command) {
    dialog.current.close();                                   // first back to where we were ...
    onRun(command);                                           // ... then the command may move the focus
  }
  return (
    <dialog ref={dialog} aria-label="Commands" onClose={() => setOpen(false)}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      {open && <Search commands={commands} recent={recent} onRun={run} />}
    </dialog>
  );
}

function Search({ commands, recent, onRun }) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(null);                 // an id, not a number: the list may change
  const list = useRef(null);
  const input = useRef(null);
  const id = useId();
  const results = search(commands, query, recent).slice(0, 50);
  const at = Math.max(0, results.findIndex(r => r.command.id === chosen));
  const active = results[at];

  useEffect(() => { input.current.focus(); }, []);
  useEffect(() => { list.current.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' }); }, [active?.command.id]);

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return;                    // Enter belongs to the input method now
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && results.length) {
      e.preventDefault();                                     // otherwise the caret jumps
      setChosen(results[(at + step + results.length) % results.length].command.id);
    }
    if (e.key === 'Enter') { e.preventDefault(); if (active) onRun(active.command); }
  }

  return (
    <>
      <input ref={input} role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls={id} aria-autocomplete="list"
        aria-activedescendant={active && \`\${id}-\${active.command.id}\`} value={query} autoComplete="off" spellCheck={false}
        onChange={e => { setQuery(e.target.value); setChosen(null); }} onKeyDown={onKeyDown} />
      <ul ref={list} id={id} role="listbox" aria-label="Commands">
        {results.map(r => (
          <li key={r.command.id} id={\`\${id}-\${r.command.id}\`} role="option" aria-selected={r === active}
            onPointerMove={() => setChosen(r.command.id)} onClick={() => onRun(r.command)}>
            <Marked text={r.command.name} at={r.at} />
          </li>
        ))}
      </ul>
      <p role="status">{results.length === 0 ? \`Nothing found for "\${query}"\` : \`\${results.length} commands\`}</p>
    </>
  );
}

// neighbouring letters go into one <mark>. Text stays text, no HTML is put together
function Marked({ text, at }) {
  const parts = [];
  for (let i = 0; i < text.length; i++) {
    const hit = at.includes(i);
    if (parts.at(-1)?.hit === hit) parts.at(-1).text += text[i]; else parts.push({ hit, text: text[i] });
  }
  return parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}`,
        notes: [
          '`Search` exists only while it is open. So it is always empty when it is opened, and nothing has to be reset.',
          '`onPointerMove` and not `onMouseEnter`: if the list scrolls below a resting mouse, `mouseenter` would change the active row, although nobody has moved.',
          '`navigator.platform` is marked as outdated, but there is no replacement that works in all browsers.'
        ] },
      { label: 'Palette.test.jsx: seven tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { match, search } from './search';
import { Palette } from './Palette';

afterEach(cleanup);

const commands = [
  { id: 'key', name: 'Show the key to the sky' },
  { id: 'reset', name: 'Reset sky' },
  { id: 'lift', name: 'Bring out the rings' },
  { id: 'saturn', name: 'Rings of Saturn' },
  { id: 'dim', name: 'Dim the lights', also: ['dark', 'lamp'] }
];
const shown = (text, at) => [...text].map((c, i) => (at.includes(i) ? c.toUpperCase() : c === ' ' ? ' ' : '.')).join('');
const platform = name => Object.defineProperty(navigator, 'platform', { value: name, configurable: true });
beforeEach(() => platform('Win32'));

function setup() {
  const onRun = vi.fn();
  render(<><button>Start the show</button><Palette commands={commands} recent={['dim']} onRun={onRun} /></>);
  const opener = screen.getByRole('button', { name: 'Start the show' });
  act(() => opener.focus());
  const press = o => fireEvent.keyDown(document.activeElement, { key: 'k', ...o });
  const names = () => screen.getAllByRole('option').map(o => o.textContent);
  const active = () => document.getElementById(screen.getByRole('combobox').getAttribute('aria-activedescendant')).textContent;
  return { onRun, opener, press, names, active, user: userEvent.setup() };
}

test('the best way through the letters, not the first one', () => {
  const see = (q, t) => shown(t, match(q, t).at);
  expect(see('ring', 'Bring out the rings')).toBe('..... ... ... RING.');
  expect(see('sky', 'Show the key to the sky')).toBe('.... ... ... .. ... SKY');
  expect(see('st sky', 'Start with the sky')).toBe('ST... .... ... SKY');
  expect(match('yks', 'Reset sky')).toBe(null);
});

test('accents and capitals do not matter, and the places stay right', () => {
  expect(match('uber', 'Über uns').at).toEqual([0, 1, 2, 3]);
  expect(shown('İstanbul sky', match('sky', 'İstanbul sky').at)).toBe('........ SKY');
});

test('order: the better hit, then the one used last, then the shorter one', () => {
  const ids = (q, recent) => search(commands, q, recent).map(r => r.command.id);
  expect(ids('sky')).toEqual(['reset', 'key']);
  expect(ids('sky', ['key'])).toEqual(['key', 'reset']);
  expect(ids('ring')[0]).toBe('saturn');                          // at the very beginning of the name
  expect(ids('', ['dim', 'reset'])).toEqual(['dim', 'reset', 'key', 'lift', 'saturn']);
  expect(ids('lamp')).toEqual(['dim']);                           // another word for it
});

test('open, type, choose, run: the focus stays in the field, and then goes back', async () => {
  const { user, press, names, active, onRun, opener } = setup();
  expect(press({ ctrlKey: true })).toBe(false);                   // the browser does not get it
  const field = screen.getByRole('combobox');
  expect(document.activeElement).toBe(field);
  expect(active()).toBe('Dim the lights');                        // used last
  await user.type(field, 'sky');
  expect(names()).toEqual(['Reset sky', 'Show the key to the sky']);
  await user.keyboard('{ArrowDown}');
  expect(active()).toBe('Show the key to the sky');
  expect(document.activeElement).toBe(field);
  await user.keyboard('{ArrowDown}');
  expect(active()).toBe('Reset sky');                             // round again
  await user.keyboard('{Enter}');
  expect(onRun.mock.calls).toEqual([[commands[1]]]);
  expect(document.activeElement).toBe(opener);
});

test('typing on: the best hit is active again, and nothing found is no crash', async () => {
  const { user, press, active, onRun } = setup();
  press({ ctrlKey: true });
  const broken = vi.fn();
  window.addEventListener('error', broken, { once: true });
  await user.type(screen.getByRole('combobox'), 'sk');
  await user.keyboard('{ArrowDown}');
  expect(active()).toBe('Show the key to the sky');
  await user.type(screen.getByRole('combobox'), 'y');
  expect(active()).toBe('Reset sky');
  await user.type(screen.getByRole('combobox'), 'zz');
  expect(screen.getByRole('status').textContent).toBe('Nothing found for "skyzz"');
  await user.keyboard('{ArrowDown}');
  await user.keyboard('{Enter}');
  expect(onRun).not.toHaveBeenCalled();
  expect(broken).not.toHaveBeenCalled();
});

test('on a Mac, Ctrl+K belongs to the text field, and an editor may keep Cmd+K', () => {
  platform('MacIntel');
  const { press, opener } = setup();
  press({ ctrlKey: true });
  expect(screen.queryByRole('combobox')).toBeNull();
  const keep = e => e.preventDefault();
  opener.addEventListener('keydown', keep);
  press({ metaKey: true });
  expect(screen.queryByRole('combobox')).toBeNull();
  opener.removeEventListener('keydown', keep);
  press({ metaKey: true, key: 'K' });                             // caps lock
  expect(screen.queryByRole('combobox')).not.toBeNull();
  press({ metaKey: true, repeat: true });                         // held down: it does not flicker
  expect(screen.queryByRole('combobox')).not.toBeNull();
});

test('opened again it is empty, and Enter of an input method runs nothing', async () => {
  const { user, press, onRun } = setup();
  press({ ctrlKey: true });
  await user.type(screen.getByRole('combobox'), 'ring');
  press({ ctrlKey: true });
  await act(() => new Promise(r => setTimeout(r)));
  expect(screen.queryByRole('combobox')).toBeNull();
  press({ ctrlKey: true });
  expect(screen.getByRole('combobox').value).toBe('');
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter', isComposing: true });
  expect(onRun).not.toHaveBeenCalled();
});`,
        notes: [
          '`shown` makes hits readable: capitals for what is marked, dots for the rest. When a test fails, one sees at once what is wrong.',
          'Fourteen parts were broken on purpose. Two went unnoticed at first, the new beginning at the top and Enter without a hit, and the tests were sharpened. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'the simple version, and what it finds', lang: 'js',
        code: `function greedy(query, text) {
  const at = [];
  for (let i = 0; i < text.length && at.length < query.length; i++)
    if (text[i].toLowerCase() === query[at.length]) at.push(i);
  return at.length === query.length ? at : null;
}

// with the same points for both:
//                                       greedy          best way
// ring   Bring out the rings            B[RING]    22   the [RING]s     29
// sky    Show the key to the sky        [S]..[K].[Y] 15   the [SKY]     22
// sky    Reset sky                      Re[S]et s[KY] 6   Reset [SKY]   22`,
        notes: [
          'As a first filter it is still useful: it is quick, and it never says no where the other one says yes.'
        ] }
    ],
    demos: [
      {
        title: 'The palette of the Pennywhistle Playhouse',
        intro: 'Open it with the button. Type "ring", "sky" or "lamp", use the arrows and Enter. The shortcut itself is left out here so that it does not take it away from this page.',
        markup: `<div class="demo-controls"><button type="button" class="cp-open">Open the palette</button><label><input type="checkbox" class="cp-greedy"> take the first letters that fit</label></div>
          <div class="demo-stage"><div class="cp-box" hidden><input type="text" class="cp-in" role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls="cp-list" aria-autocomplete="list" autocomplete="off" spellcheck="false"><ul class="cp-list" id="cp-list" role="listbox" aria-label="Commands"></ul></div></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.demo-stage:has(.cp-box){min-height:290px}.cp-box{max-width:460px;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--card)}.cp-in{width:100%;box-sizing:border-box;font:inherit;padding:8px}.cp-list{list-style:none;margin:8px 0 0;padding:0}.cp-list li{display:flex;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:8px;cursor:pointer}.cp-list li[aria-selected="true"]{background:rgba(124,196,255,.22);outline:1px solid #7cc4ff}.cp-list mark{background:#5a4a12;color:#fff3c4;border-radius:3px}.cp-list small{opacity:.75}:root[data-theme="light"] .cp-list li[aria-selected="true"]{outline-color:#1d4ed8;background:#dbe8ff}:root[data-theme="light"] .cp-list mark{background:#ffe9a8;color:#4a3500}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.cp-box'), input = $('.cp-in'), list = $('.cp-list'), say = t => G.put($('.cp-read'), t);
          const all = [{ id: 'key', name: 'Show the key to the sky' }, { id: 'reset', name: 'Reset sky' }, { id: 'lift', name: 'Bring out the rings' }, { id: 'saturn', name: 'Rings of Saturn' }, { id: 'dim', name: 'Dim the lights', also: ['dark', 'lamp'] }, { id: 'start', name: 'Start with the thunder' }]; let recent = ['dim'], results = [], chosen = null;
          const fold = t => Array.from({ length: t.length }, (_, i) => t[i].normalize('NFD')[0].toLowerCase()).join(''), worth = (t, i) => i === 0 ? 10 : /[^\p{L}\p{N}]/u.test(t[i - 1]) ? 8 : 1, step = (last, i) => last === undefined ? 0 : i === last + 1 ? 6 : -Math.min(3, i - last - 1);
          function match(query, text) {
            const q = fold(query.replace(/\s+/g, '')), t = fold(text); if (!q) return { score: 0, at: [] };
            if ($('.cp-greedy').checked) { const at = []; let score = 0; for (let i = 0; i < t.length && at.length < q.length; i++) if (t[i] === q[at.length]) { score += worth(text, i) + step(at[at.length - 1], i); at.push(i); } return at.length === q.length ? { score, at } : null; }
            let ways = [{ score: 0, at: [] }]; for (const l of q) { const next = []; for (let i = 0; i < t.length; i++) { if (t[i] !== l) continue; let best = null; for (const w of ways) { const last = w.at[w.at.length - 1]; if (last >= i) continue; const s = w.score + step(last, i); if (!best || s > best.score) best = { score: s, w }; } if (best) next.push({ score: best.score + worth(text, i), at: [...best.w.at, i] }); } ways = next; }
            return ways.reduce((a, b) => a && a.score >= b.score ? a : b, null);
          }
          const at = () => Math.max(0, results.findIndex(r => r.c.id === chosen));
          function draw() {
            const q = input.value, fresh = c => { const i = recent.indexOf(c.id); return i < 0 ? 0 : recent.length - i; };
            results = all.map((c, n) => { const h = match(q, c.name), o = h ? null : (c.also || []).map(w => match(q, w)).find(Boolean); return { c, n, at: h ? h.at : [], score: h ? h.score : o ? o.score - 5 : null }; }).filter(r => r.score !== null).sort((a, b) => b.score - a.score || fresh(b.c) - fresh(a.c) || (q.trim() ? a.c.name.length - b.c.name.length : 0) || a.n - b.n);
            const k = at(); G.put(list, results.map((r, i) => { const li = G.el('li', { role: 'option', id: 'cp-' + r.c.id, 'aria-selected': String(i === k) }, G.el('span', {}, [...r.c.name].map((ch, j) => r.at.includes(j) ? G.el('mark', {}, ch) : ch)), G.el('small', {}, q.trim() ? r.score + ' points' : recent.includes(r.c.id) ? 'used last' : '')); li.addEventListener('click', () => run(r.c)); return li; }));
            if (results.length) input.setAttribute('aria-activedescendant', 'cp-' + results[k].c.id); else input.removeAttribute('aria-activedescendant'); say(!results.length ? `Nothing found for "${q}".` : `${results.length} commands. Enter would run: ${results[k].c.name}.`);
          }
          const close = () => { box.hidden = true; $('.cp-open').focus(); }, run = c => { close(); recent = [c.id, ...recent.filter(i => i !== c.id)].slice(0, 3); say(`Run: ${c.name}.`); };
          $('.cp-open').addEventListener('click', () => { box.hidden = false; input.value = ''; chosen = null; draw(); input.focus(); }); input.addEventListener('input', () => { chosen = null; draw(); }); $('.cp-greedy').addEventListener('change', () => { if (!box.hidden) draw(); });
          input.addEventListener('keydown', e => { if (e.isComposing) return; const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && results.length) { e.preventDefault(); chosen = results[(at() + d + results.length) % results.length].c.id; draw(); } if (e.key === 'Enter') { e.preventDefault(); if (results.length) run(results[at()].c); } if (e.key === 'Escape') { e.stopPropagation(); close(); say('Closed.'); } }); say('The palette is closed.');
        },
        read: 'Type "sky", then tick the box: the order turns round, and the marks jump to other letters. With "ring", look at "Bring out the rings".'
      },
      {
        title: 'The points, letter by letter',
        intro: 'Write a query and a name. Below you see the two ways and what each letter is worth.',
        markup: `<div class="demo-controls"><label>Query <input type="text" class="pt-q" value="sky" maxlength="8" spellcheck="false"></label><label>Name <input type="text" class="pt-t" value="Show the key to the sky" maxlength="40" spellcheck="false"></label></div>
          <div class="demo-stage"><p>First letters that fit: <strong class="pt-gs"></strong></p><p class="pt-g"></p><p>Best way: <strong class="pt-bs"></strong></p><p class="pt-b"></p></div><p class="demo-readout pt-read" aria-live="polite"></p>`,
        css: '.pt-g,.pt-b{font:18px/1.6 ui-monospace,monospace;overflow-wrap:anywhere;margin:2px 0 12px}.pt-g mark,.pt-b mark{border-radius:4px;background:#5a4a12;color:#fff3c4}:root[data-theme="light"] .pt-g mark,:root[data-theme="light"] .pt-b mark{background:#ffe9a8;color:#4a3500}',
        js(root, G) {
          const $ = s => root.querySelector(s), worth = (t, i) => i === 0 ? 10 : /[^\p{L}\p{N}]/u.test(t[i - 1]) ? 8 : 1, step = (l, i) => l === undefined ? 0 : i === l + 1 ? 6 : -Math.min(3, i - l - 1);
          function show() {
            const q = $('.pt-q').value.toLowerCase().replace(/\s/g, ''), text = $('.pt-t').value, t = Array.from({ length: text.length }, (_, i) => text[i].toLowerCase()[0]); const first = []; for (let i = 0; i < t.length && first.length < q.length; i++) if (t[i] === q[first.length]) first.push(i);
            if (!q || first.length < q.length) { for (const c of ['.pt-g', '.pt-b']) G.put($(c), text); for (const c of ['.pt-gs', '.pt-bs']) G.put($(c), 'none'); return G.put($('.pt-read'), q ? 'The letters do not all come in this order.' : 'Type a query.'); }
            const points = at => at.map((i, n) => worth(text, i) + step(at[n - 1], i)), sum = l => l.reduce((a, b) => a + b, 0); let ways = [[]]; for (const l of q) { const next = []; for (let i = 0; i < t.length; i++) if (t[i] === l) { const c = ways.filter(w => !w.length || w[w.length - 1] < i).map(w => [...w, i]); if (c.length) next.push(c.reduce((a, b) => sum(points(b)) > sum(points(a)) ? b : a)); } ways = next; }
            const best = ways.reduce((a, b) => sum(points(b)) > sum(points(a)) ? b : a); for (const [a, s, at] of [['.pt-g', '.pt-gs', first], ['.pt-b', '.pt-bs', best]]) { G.put($(a), [...text].map((c, i) => at.includes(i) ? G.el('mark', {}, c) : c)); const p = points(at); G.put($(s), `${p.join(' + ').replace(/\+ -/g, '- ')} = ${sum(p)}`); }
            G.put($('.pt-read'), String(first) === String(best) ? 'Here both take the same letters.' : 'The two take different letters.');
          }
          for (const c of ['.pt-q', '.pt-t']) $(c).addEventListener('input', show); show();
        },
        read: 'Try "ring" in "Bring out the rings", or "ug" in a name of your own. Then look for a case in which both are the same.'
      }
    ],
    mistakes: [
      { wrong: '`name.includes(query)`.', right: 'Nobody types whole words. The letters only have to come in this order.' },
      { wrong: 'Taking the first letters that fit.', right: 'Then "Bring" is marked instead of "rings", and the order is wrong. Look for the best way.' },
      { wrong: 'The focus jumps into the list.', right: 'The next letter goes nowhere. Leave it in the field, with `aria-activedescendant`.' },
      { wrong: '`metaKey || ctrlKey`.', right: 'On a Mac this takes Ctrl + K away from text fields. Ask for the system.' },
      { wrong: 'Remembering the active row as a number.', right: 'If the list changes, it is another command. Remember the id.' },
      { wrong: 'Run first, then close.', right: 'Closing takes the focus back. Close first.' },
      { wrong: 'Marking with `innerHTML`.', right: 'Names come from people. Build `<mark>` as elements.' }
    ],
    say: [
      'There are three parts: a shortcut for the page, a search with points, and a list that is controlled from the field. For the layer I take a `<dialog>` with `showModal`. It brings Escape, the locked background and the way back of the focus with it.',
      'In the search, the letters only have to come in the right order. Beginnings of words and letters that stand together give points, gaps cost some. I do not take the first letters that fit, but the best way, with dynamic programming. Otherwise "ring" marks the word "Bring", and with "sky", the wrong command was on top in my test.',
      'The focus stays in the field the whole time. The arrows only change `aria-activedescendant`. I remember the active row by its id, and each new letter begins at the top again. On Enter I close first and then run, so that the command may move the focus.',
      'For the shortcut I ask for Cmd on a Mac and Ctrl elsewhere, since Ctrl + K deletes to the end of the line on a Mac. I look at `repeat`, and at `defaultPrevented`, in case an editor has used the key for a link. And there is always a button as well.'
    ],
    follow: [
      ['How would you allow typing errors, such as "stk" for "sky"?', 'With a distance: how many letters have to be changed, left out or swapped? This is a different calculation, the edit distance. I would only use it if the normal search finds nothing, and allow one error for four letters or more. Otherwise everything fits everything. With commands it is rarely needed, since people type very little and see at once that nothing comes.'],
      ['How do you keep it quick with 50,000 entries?', 'First a cheap filter: does the name contain all the letters at all? For this, one number per name with one bit for each letter is enough. Then the simple version, then the best way only for the rest. If the query gets longer, I search only in the last results, because a longer query never finds more. If it still takes longer than about 8 ms, it goes into a worker.'],
      ['Should the arrows go round at the end?', 'In a palette yes, because with Up from the first row one reaches the last one at once. In long lists I would not do it, since people lose their place. If the list is loaded in parts, there is no real end anyway. Both are allowed. What matters is that Home and End belong to the text in the field, not to the list.'],
      ['Why not a finished library such as cmdk?', 'For a product I would look at it first. Such libraries solve the list, the roles and the groups well. I would check two things: how it gives points and whether I can replace that, and whether it holds the focus in the field. The shortcut and the registration of commands remain my own work in any case.'],
      ['How do you group results, for example "Commands" and "Scenes"?', 'With `role="group"` and a heading inside of the listbox. The arrows skip the headings. The question is the order: does the best hit of all come first, or are the groups fixed? I would leave the groups fixed, but put the group with the best hit on top. Otherwise headings repeat, or good hits stand far below.']
    ],
    quiz: [
      ['Does "rsky" fit "Reset sky"?', 'Yes. r, s, k and y come in this order.'],
      ['What does the greedy search mark for "ring" in "Bring out the rings"?', 'The letters in "Bring".'],
      ['Two commands have 22 points each. Which is on top?', 'The one used not long ago, or else the one with the shorter name.'],
      ['Where is the focus after three presses of the arrow down?', 'Still in the field.'],
      ['Why is the id of the active row stored and not its number?', 'If the list changes, the number would mean another command.'],
      ['What does Ctrl + K do in a text field on a Mac?', 'It deletes everything up to the end of the line. So the palette must not take it.'],
      ['Why is the dialog closed before the command runs?', 'Closing puts the focus back. After that, the command may move it.']
    ],
    takeaways: [
      'Letters in order, not next to each other.',
      'Points for beginnings and for standing together.',
      'Look for the best way, not the first.',
      'Fold sign by sign, so that the marking fits.',
      'The focus stays in the field.',
      'Remember the id of the active row.',
      'Cmd on a Mac, Ctrl elsewhere, and leave others their keys.',
      'Close first, then run.'
    ],
    related: ['accessible-modal-dialog-element', 'keyboard-navigation-focus', 'memoize', 'file-explorer-tree', 'kanban-board'],
    staff: [
      'Each area registers its own commands.',
      'Local at once, server results below, late answers thrown away.',
      'Pages as a pile for commands that ask something.',
      'Measure how often the first row is taken.'
    ],
    sources: [
      ['W3C APG: Combobox Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['MDN: aria-activedescendant', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant'],
      ['MDN: showModal()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal'],
      ['MDN: KeyboardEvent.repeat', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat'],
      ['MDN: String.normalize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize'],
      ['Apple: Mac keyboard shortcuts', 'https://support.apple.com/en-us/102650'],
      ['cmdk: a finished command menu for React', 'https://github.com/dip/cmdk']
    ],
    portal: {
      good: [
        'Subsequence search with points for word beginnings and runs, minus gaps. Search the best alignment with dynamic programming: greedy marks "B[ring]" for "ring" and ranks "Show the key to the sky" (15) above "Reset sky" (6) for "sky".',
        'Focus stays in the input, `aria-activedescendant` points to the active row, stored by id. `metaKey` on a Mac, `ctrlKey` elsewhere; ignore `repeat` and `defaultPrevented`. `<dialog>.close()` first, then run the command.'
      ],
      code: { lang: 'js', tags: ['fuzzy search', 'dynamic programming', 'keyboard'], src: "function match(q, text) {            // q folded, without spaces\n  let ways = [{ score: 0, at: [] }];\n  for (const letter of q) {\n    const next = [];\n    for (let i = 0; i < text.length; i++) {\n      if (fold(text[i]) !== letter) continue;\n      const before = ways.filter(w => !(w.at.at(-1) >= i))\n        .map(w => ({ w, s: w.score + step(w.at.at(-1), i) }))      // +6 together, -3 at most for a gap\n        .reduce((a, b) => (a && a.s >= b.s ? a : b), null);\n      if (before) next.push({ score: before.s + worth(text, i), at: [...before.w.at, i] });   // 10, 8 or 1\n    }\n    ways = next;\n  }\n  return ways.reduce((a, b) => (a && a.score >= b.score ? a : b), null);\n}" }
    }
  });
})();
