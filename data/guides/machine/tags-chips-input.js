(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A row of chips. A name that begins with ! is drawn as a wrong one.
  const chips = (x, y, list, focus = -1) => { let at = x; return list.map((n, i) => { const bad = n[0] === '!', s = bad ? n.slice(1) : n, w = s.length * 8 + 40; const out = `<rect class="${bad ? 'f-red' : 'f-green'}" x="${at}" y="${y}" width="${w}" height="30" rx="15"/>${T(at + 12, y + 20, s)}${T(at + w - 20, y + 20, '×', 'd-dim')}${i === focus ? `<rect class="f-none d-line d-dash" x="${at - 4}" y="${y - 4}" width="${w + 8}" height="38" rx="19"/>` : ''}`; at += w + 8; return out; }).join(''); };
  // One stepper frame: the event, the chips, the text field, and the message.
  const fr = (what, list, draft, news, focus = -1) => `${T(12, 22, what, 'd-warn')}<rect class="f-none d-dash" x="12" y="34" width="696" height="92" rx="10"/>${chips(24, 44, list, focus)}${T(24, 108, draft + (focus < 0 ? '|' : ''), M)}${T(12, 154, 'says: ' + news, 'd-dim')}`;

  registerGuide('tags-chips-input', {
    schema: 2,
    id: 'tags-chips-input', track: 'machine', order: 17, level: 'Medium',
    title: 'Tags / Chips Input (invite by email)',
    concepts: ['react', 'forms', 'validation', 'accessibility', 'machine coding'],
    build: {
      time: '40 min',
      needs: [
        'Enter or comma adds a tag',
        'Pasting a list adds several',
        'Backspace removes the last one',
        'Duplicates and wrong values are explained'
      ]
    },
    verified: '2026-12-25',
    goal: 'Odalys gives a dinner at which somebody is murdered, in play, and eight guests must find out who did it. The addresses stand in an old mail. Odalys pastes them into the invitation page, and one long nonsense word appears: all addresses stuck together. By the end of this guide you will be able to build a field that collects addresses in 40 minutes: by typing, by comma and by pasting real lists, with clear words about what is wrong, and without losing a single guest.',
    question: ['Tags / chips input (invite by email).'],
    ask: [
      'Build a field in which each address becomes a **chip** that can be removed.',
      'Which **separators** do you accept, and what happens to a **pasted list**?',
      'What do you do with a **wrong** address, one that is there **twice**, and the ninth guest at a table for eight?',
      'How does somebody remove a chip with the **keyboard**, and where is the focus after that?'
    ],
    plain: 'You write one address after the other, and each one turns into a small label with a cross. A whole list can be pasted. If something is not accepted, the field says what and why.',
    expects: [
      'That you keep the **finished values** and the **text being typed** apart.',
      'That one function handles typing, pasting and leaving the field.',
      'That you know why pasting **several lines** breaks, and catch it.',
      'That **nothing disappears silently**: not a wrong address, not a double one, not one too many.',
      'That Enter does not send the form by accident, and that a held Backspace does not clear the list.'
    ],
    words: [
      ['Chip', 'A small label for one value, usually with a cross to remove it. Also called tag or token.'],
      ['Draft', 'The text that is being typed and is no chip yet.'],
      ['Separator', 'A character that ends one value: a comma, a semicolon, a space or a new line.'],
      ['To commit', 'To turn the draft into a chip.'],
      ['Duplicate', 'A value that is already in the list.'],
      ['Validation', 'To check whether a value has the right form.'],
      ['Clipboard', 'The place where a copied text waits until you paste it.'],
      ['Regular expression', 'A pattern for text.'],
      ['`Set`', 'A JavaScript collection in which each value exists only once.'],
      ['Controlled component', 'A component whose value lives in the parent and comes in as a prop.'],
      ['Hidden input', 'A form field that nobody sees and that is sent with the form.'],
      ['`FormData`', 'A browser object with all values of a form.'],
      ['Live region', 'A part of the page whose changes a screen reader reads out, here `role="status"`.'],
      ['`event.repeat`', 'True when a key event comes from holding the key down.']
    ],
    prereqs: [
      ['todo-list', 'a list in state, with adding and removing'],
      ['html-forms', 'what a form sends, and when Enter sends it'],
      ['controlled-vs-uncontrolled', 'who owns a value, the parent or the field']
    ],
    analogy: {
      title: 'place cards for the table',
      paras: [
        'Odalys sits at a table with blank place cards and a pencil. On a sheet of paper a name is being written: that is the **draft**. When it is finished, it goes onto a card, and the card goes to a chair. The sheet is empty again and ready for the next name. Nobody writes on a card while it is still unclear how the name ends.',
        'Then a friend sends a whole list, with commas, new lines and "Ana Lima" in front of the address. A good helper reads the list **name by name**. One card is there already: "I leave that one out." One is unreadable: "Please look at this one." And for the ninth name there is no chair: "I have kept it on the sheet." A bad helper throws the three away and says "Done". Our field must be the good helper.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 206', title: 'Two pieces of state',
        desc: 'On the left four events: Enter, a comma, pasting, leaving the field. All lead to one function, commit. It takes the draft and gives new guests to the list. The list belongs to the parent, the draft to the field.',
        caption: 'Four events, **one** function. The list belongs to the page, the draft to the field.',
        svg: `${['Enter', 'a comma', 'pasting', 'leaving the field'].map((s, i) => `${B(12, 10 + i * 48, 150, 38, 'f-grey', s)}${A(`M164 ${29 + i * 48} L226 ${84 + i * 12}`)}`).join('')}${B(230, 70, 130, 64, 'f-yellow', ['commit()', 'd-mono d-bold'], ['split, add', S])}${A('M362 88 L424 56', '-good')}${A('M362 116 L424 150')}
          ${B(428, 24, 280, 64, 'f-green', ['guests: the chips', 'd-bold'], ['state of the page', S])}${B(428, 118, 280, 64, 'f-blue', ['draft: what is left over', 'd-bold'], ['state of the field', S])}`
      },
      {
        id: 'lines', viewBox: '0 0 720 214', title: 'What a text field does with new lines',
        desc: 'The clipboard holds two addresses on two lines. If the browser pastes them into a one-line text field, the line break is removed and both stick together: ana@mail.examplebo@mail.example. If onPaste reads the clipboard first, the text is split at the line break and gives two chips.',
        caption: 'A one-line field **deletes** line breaks. Read the clipboard before the field does.',
        svg: `${B(12, 66, 180, 76, 'f-grey', ['ana@mail.example', M], ['bo@mail.example', M])}${T(102, 56, 'clipboard, two lines', 'd-dim d-mid')}${A('M194 88 L262 52', '-bad')}${A('M194 122 L262 158', '-good')}
          ${B(266, 24, 442, 50, 'f-red', ['ana@mail.examplebo@mail.example', M])}${T(266, 92, 'the field pastes by itself: one wrong word', 'd-bad')}
          ${B(266, 134, 210, 50, 'f-green', ['ana@mail.example', M])}${B(498, 134, 210, 50, 'f-green', ['bo@mail.example', M])}${T(266, 204, 'onPaste reads the clipboard first: two chips', 'd-good')}`
      },
      {
        id: 'sort', viewBox: '0 0 720 262', title: 'Every address ends up somewhere',
        desc: 'Four outcomes for an address from the list. New and complete becomes a chip. New but not complete becomes a marked chip with an explanation. Already there: no new chip, but a message with its name. No chair left: stays in the text field with a message.',
        caption: 'There is no arrow to the bin. **Say what happened** to each address.',
        svg: `${B(12, 100, 130, 60, 'f-blue', ['one address', 'd-bold'], ['from the list', S])}${[['new and complete', 'a chip', 'f-green'], ['new, not complete', 'a marked chip, to be corrected', 'f-red'], ['already on the list', 'no chip, a message with the address', 'f-yellow'], ['no chair left', 'stays in the text field', 'f-orange']].map(([a, b, f], i) => `${A(`M144 ${112 + i * 12} L206 ${35 + i * 64}`)}${B(210, 12 + i * 64, 190, 46, 'f-grey', a)}${A(`M402 ${35 + i * 64} H430`)}${B(434, 12 + i * 64, 274, 46, f, b)}`).join('')}`
      },
      {
        id: 'hold', viewBox: '0 0 720 196', title: 'One second on Backspace',
        desc: 'A time line. The key goes down with the draft bo@ma in the field. The text gets shorter with each repeated event, and after six events it is empty. The key is still held. Without a check, the next repeated events remove three chips. With the check for event.repeat they do nothing.',
        caption: 'People hold the key to clear the **text**. The chips must wait for a fresh press.',
        svg: `${L('M12 170 H700')}${['bo@ma', 'bo@m', 'bo@', 'bo', 'b', ''].map((s, i) => `${B(12 + i * 58, 52, 52, 34, s ? 'f-blue' : 'f-none', [s, 'd-mono d-small'])}`).join('')}${T(12, 40, 'the text gets shorter', 'd-dim')}
          ${T(372, 40, 'the key is still down', 'd-warn')}${[1, 2, 3].map((n, i) => `${B(372 + i * 112, 52, 100, 34, 'f-red', ['chip ' + n + ' gone', 'd-small'])}${B(372 + i * 112, 108, 100, 34, 'f-green', ['ignored', 'd-small'])}`).join('')}${T(360, 73, '', S)}${T(12, 130, 'with a check for event.repeat:', 'd-good')}${T(12, 190, 'key goes down', 'd-dim d-small')}${T(700, 190, 'about one second', 'd-dim d-small d-end')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 166', title: 'Where does the focus go when a chip is removed?',
        desc: 'Three chips: ana, bo, cy. The cross of bo is pressed. The focus goes to the cross of cy, the next one. If there is no next chip, it goes to the previous one, and if no chip is left, to the text field.',
        caption: 'Move the focus **before** the button disappears: next chip, else previous, else the field.',
        svg: `${T(12, 24, 'before', 'd-dim')}${chips(16, 38, ['ana', 'bo', 'cy'], 1)}${A('M250 53 H300')}${T(320, 24, 'after', 'd-dim')}${chips(324, 38, ['ana', 'cy'], 1)}
          ${T(12, 120, 'last chip removed: the focus goes to the one before it', 'd-text')}${T(12, 146, 'only chip removed: the focus goes to the text field', 'd-text')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 168', title: 'Odalys invites the first guests',
      desc: 'Seven frames with the chips, the text field and the message. Ana is added with a comma, the same address again is refused with a message, a list from a mail with names adds two guests, a half-finished address becomes a marked chip when the field is left, it is removed with its cross, and Backspace removes the last guest.',
      svg: `<g class="step-frame" data-caption="Step 1: Odalys types the first address. It is only a draft. Nothing is checked yet, because everybody's address is wrong while it is being typed.">${fr('types', [], 'ana@mail.example', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 2: the comma ends the address. The draft becomes a chip, and the field is empty again.">${fr('comma', ['ana'], '', 'ana@mail.example added')}</g>
        <g class="step-frame" data-caption="Step 3: Ana is typed again, with a capital letter. For a mail address that is the same person. No second chip appears, and the reason is said.">${fr('Ana@mail.example and a comma', ['ana'], '', 'Already on the list: Ana@mail.example')}</g>
        <g class="step-frame" data-caption="Step 4: a pasted line from an old mail: Bo with a name in front, and Cy. The names are dropped, the addresses become chips.">${fr('pastes: Bo Reed &lt;bo@mail.example&gt;; cy@mail.example', ['ana', 'bo', 'cy'], '', '2 guests added')}</g>
        <g class="step-frame" data-caption="Step 5: Odalys types dee@mail and clicks somewhere else. Leaving the field commits the draft. It is not complete, so the chip is marked.">${fr('types dee@mail and leaves the field', ['ana', 'bo', 'cy', '!dee'], '', 'Not a complete address: dee@mail')}</g>
        <g class="step-frame" data-caption="Step 6: the cross of dee. There is no chip behind it, so the focus goes to the cross of cy.">${fr('presses the cross of dee', ['ana', 'bo', 'cy'], '', 'dee@mail removed', 2)}</g>
        <g class="step-frame" data-caption="Step 7: back in the empty field, one press of Backspace removes the last guest. One press, one guest.">${fr('Backspace in the empty field', ['ana', 'bo'], '', 'cy@mail.example removed')}</g>`
    }],
    bigPicture: [
      'The page is called "Murder at the Moon Inn". There are **eight chairs**. Odalys has some addresses in mind, some in an old mail and some in a table. So people will type, and they will paste, and they will paste things that nobody has cleaned.',
      { figure: 'two' },
      'The most important decision comes first: there are **two** pieces of state. The finished guests are a list and belong to the page, which will send them. The draft is a text and belongs to the field. If you mix the two, for example in one long string with commas, every small change becomes a puzzle.',
      { figure: 'sort' },
      'The second decision is an attitude. A field that quietly drops an address causes a guest who is never invited. So for every address there is an answer to the question "Where did it go?"'
    ],
    stepsIntro: [
      'A plan for 40 minutes: questions (3), the two functions for text and list (10), typing, Enter and comma (7), pasting (5), removing and the focus (7), messages (5), the form (3).'
    ],
    steps: [
      {
        title: 'ask about the list before you draw chips',
        body: [
          'Four questions help. Are free values allowed, or only known people? (Free addresses here. With known people, this field becomes an autocomplete box with chips.) Is there a limit? (Eight.) Is a wrong value refused, or shown and marked? (Marked.) And who needs the result, a normal form or a script?',
          'For wrong values both answers are possible. We show a marked chip, because in a pasted list of eight it is much easier to correct one marked entry than to find out which one is missing.'
        ]
      },
      {
        title: 'read a list the way people paste it',
        body: [
          'Splitting at commas is not enough. Real lists come with semicolons, spaces and new lines. Mail programs write `Ana Lima <ana@mail.example>`, or even `"Lima, Ana" <ana@mail.example>`, with a comma inside the name.',
          '`split` works in three steps. It removes everything in quotation marks. If there is an address in angle brackets, it keeps that and drops the name in front of it. Then it cuts at all separators.',
          'Our first version of the second step had a mistake. In `cy@mail.example Ana Lima <ana@mail.example>` it took everything before the bracket for a name, and **Cy was gone**, without a word. We found it with 20,000 random lists, not by thinking. So now a word with an `@` in it is never treated as part of a name.',
          { table: { title: 'What people paste, and what comes out', head: ['Pasted', 'Addresses'], rows: [['`ana@…, bo@…`', '2'], ['`ana@…;bo@…;`', '2, the last separator is ignored'], ['three lines with an empty one between them', '3'], ['`Ana Lima <ana@…>, Bo <bo@…>`', '2, without the names'], ['`"Lima, Ana" <ana@…>`', '1, the comma in the name does no harm'], ['`cy@… Ana Lima <ana@…>`', '2']], note: 'All of these are in the test in the walkthrough, with full addresses.' } }
        ]
      },
      {
        title: 'add with a function that reports',
        body: [
          '`add(guests, texts, max)` returns three lists: the new guests, those that are there **twice**, and those for which there is **no chair**. The function does not decide what to show. It only makes sure that no address is lost on the way.',
          'For the comparison we use small letters, because `Ana@mail.example` and `ana@mail.example` reach the same person in practice. We **keep** the address as it was written, though.',
          'A `Set` with the known addresses makes the check quick, and it must also grow inside the loop. Otherwise two equal addresses in the **same** pasted list both get in.'
        ]
      },
      {
        title: 'commit on Enter, on a comma and on leaving',
        body: [
          { stepper: 'walk' },
          '**Enter** normally sends the form. So prevent that, but only if there is a draft. With an empty field, Enter may send: that is what people expect. During the composition of Japanese or Chinese text, Enter belongs to the input method, so check `isComposing`.',
          'Look for the **comma** in the text and not in the key. On many phones the key event of the screen keyboard does not say which character was typed. But `onChange` always gets the new text. If there is a separator in it, commit.',
          '**Leaving** the field commits as well. Otherwise somebody types the last address, presses "Send", and seven invitations go out instead of eight. The `blur` event comes before the click on the button, so the last guest is already in the list when the form is sent.',
          'If you accept a space as a separator while typing, be careful: people type "Ana Lima" and get two wrong chips. We split at spaces only in pasted and finished texts.'
        ]
      },
      {
        title: 'catch the pasted list before the field does',
        body: [
          'Here is the bug from the beginning. A one-line `input` cannot hold a line break. The browser **removes** all of them when a text is pasted, and `ana@mail.example` and `bo@mail.example` become one word. `onChange` comes too late: the breaks are already gone.',
          { figure: 'lines' },
          'So read the clipboard in `onPaste`, prevent the default action and commit. If the pasted text is a **single** address, do nothing special and let the browser paste it. Then the person can still correct it, and undo works.',
          'The table has eight chairs. If ten addresses are pasted, eight become chips, and the other two **stay in the field**. The message says why. So Odalys can decide who has to go.'
        ]
      },
      {
        title: 'remove without falling into a hole',
        body: [
          'Each chip has a real button. Its name is "Remove ana@mail.example" and not "×", because a screen reader would read eight times "times, button".',
          { figure: 'focus' },
          'After a press the button disappears, and with it the focus. Move the focus first: to the next chip, else to the one before, else to the text field. Then somebody can remove three guests in a row with three presses.',
          '**Backspace** in the empty field removes the last chip. It is quick and people know it from mail programs. But think of somebody who holds the key down to clear a long address.',
          { figure: 'hold' },
          '`event.repeat` is true for all events that come from holding. Ignore them for the chips. A fresh press is a decision; a held key is not. Some designs go further: the first press marks the last chip, and the second one removes it.'
        ]
      },
      {
        title: 'explain, and hand the list to the form',
        body: [
          'There are two places for words. Under the field stands a sentence that is always true: how to add a guest, how many places are taken, or which address is not complete. A second one, only for screen readers, tells what has just happened: "2 guests added. Already on the list: ana@mail.example".',
          'A marked chip needs more than a red border. Ours has a dashed border and the hidden words "not complete".',
          'For the form, each chip contains a hidden input with the **same name**. `new FormData(form).getAll(\'guest\')` then gives the list, and a server gets it in the same way without any script of yours.',
          'How strict should the check be? Something, an @, something, a dot, something: more is not useful. No pattern can tell whether an address exists. Only a mail that arrives can do that, so the server must be able to say which ones have failed. Our page then keeps **exactly those** as chips.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What each key and event does' },
      { table: { title: 'The rules on one page', head: ['Event', 'Field is empty', 'There is a draft'], rows: [['Enter', 'the form is sent', 'the draft becomes a chip'], ['comma or semicolon', 'nothing, it is removed', 'the draft becomes a chip'], ['Backspace', 'the last chip goes, if the key is not held', 'a letter goes, as always'], ['paste one address', 'the browser pastes it', 'the browser pastes it'], ['paste a list', 'chips', 'the draft and the list become chips'], ['leaving the field', 'nothing', 'the draft becomes a chip'], ['Tab', 'on to the next button', 'the draft becomes a chip, and on']], note: 'Write this table first, before the code. The interviewer can then correct a rule while it is still cheap.' } }
    ],
    staffIntro: 'A senior answer adds four things: the case of partly failed sending, long lists, abuse, and how the field becomes a building block.',
    staffPoints: [
      { title: 'Seven sent, one failed', body: [
        'Sending eight invitations is not one action that works or does not work. The answer of the server is a list with a result for each address. The page removes those that worked and leaves the rest with a reason.',
        { callout: { kind: 'staff', paras: ['Then somebody presses "Send" twice. Give each invitation a key made of the dinner and the address, and let the server ignore a key that it has seen. It is cheap, and Ana does not get two mails.'] } }
      ] },
      { title: 'From eight guests to eight hundred', body: [
        'With eight chips, eight extra Tab stops are fine. With eighty they are not. Then the chips become one stop: arrow keys move between them, and Delete removes one. The roles `listbox` or `grid` describe this, and it is a good deal of work. Ask first whether eighty values belong into chips at all, or into a table with a filter.',
        'For long pasted lists, do the checking in one pass, as `add` does, and do not call the setter once for each address.'
      ] },
      { title: 'A field that sends mail to strangers', body: [
        'Anybody who can type addresses here can send mail through your server. Limit the number for each person and day, on the server. Do not let people write free text into the subject. And do not answer "this address is already a member": that tells strangers who uses your service.'
      ] },
      { title: 'One field for many kinds of values', body: [
        'Tags for a blog, skills in a profile, colours in a filter: only two things change, how a text is split and what counts as correct. Pass these two functions as props, and keep the rest.',
        'Leave the list in the parent. A form library, an undo button or a "remove all" can then work with it, and your field does not need to know them.'
      ] }
    ],
    walks: [
      { label: 'guests.js: from any text to a clean list', lang: 'js',
        code: `// guests.js: from any text to a clean list of addresses (no React here)
const ADDRESS = /^[^\\s@<>"]+@[^\\s@<>"]+\\.[^\\s@<>"]+$/;

export const isAddress = text => ADDRESS.test(text);
const same = text => text.toLowerCase();          // Ana@mail.example is ana@mail.example

// '"Lima, Ana" <ana@mail.example>; bo@mail.example' gives ['ana@mail.example', 'bo@mail.example']
export function split(text) {
  const withAt = words => words.split(/\\s+/).filter(word => word.includes('@')).join(' ');
  return text
    .replace(/"[^"]*"/g, ' ')                     // names in quotes may hold a comma
    .replace(/([^,;<>\\n]*)<([^<>]*)>/g, (all, before, address) => \`\${withAt(before)} \${address} \`)
    .split(/[\\s,;]+/)
    .filter(Boolean);
}

// Adds what is new, and says what it did not add.
export function add(guests, texts, max) {
  const known = new Set(guests.map(same));
  const next = [...guests];
  const twice = [];
  const over = [];
  for (const text of texts) {
    if (known.has(same(text))) twice.push(text);
    else if (next.length >= max) over.push(text);
    else {
      known.add(same(text));
      next.push(text);
    }
  }
  return { guests: next, twice, over };
}`,
        notes: [
          'The function in `replace` gets the whole match, the part before the bracket and the address. From the part before it keeps only words with an `@`.',
          '`/[\\s,;]+/` treats any mix of spaces, line breaks, commas and semicolons as **one** cut. `filter(Boolean)` drops the empty pieces at the ends.',
          '`add` changes nothing that it was given. It returns a new list, so React sees a change, and the test is one line.'
        ] },
      { label: 'GuestField.jsx: draft, chips and messages', lang: 'jsx',
        code: `// GuestField.jsx: a text field that collects addresses
import { useId, useRef, useState } from 'react';
import { add, isAddress, split } from './guests';

export function GuestField({ label, name, guests, onChange, max }) {
  const [draft, setDraft] = useState('');
  const [news, setNews] = useState('');
  const input = useRef(null);
  const list = useRef(null);
  const id = useId();
  const wrong = guests.filter(guest => !isAddress(guest));

  function commit(text) {
    const texts = split(text);
    const result = add(guests, texts, max);
    const count = result.guests.length - guests.length;
    onChange(result.guests);
    setDraft(result.over.join(', '));             // no room: keep it, do not lose it
    setNews([
      count === 1 && \`\${result.guests.at(-1)} added\`,
      count > 1 && \`\${count} guests added\`,
      result.twice.length > 0 && \`Already on the list: \${result.twice.join(', ')}\`,
      result.over.length > 0 && \`The table is full, \${max} guests at most\`
    ].filter(Boolean).join('. '));
  }

  function remove(at) {
    onChange(guests.filter((_, i) => i !== at));
    setNews(\`\${guests[at]} removed\`);
  }

  function removeWithButton(at) {
    const buttons = [...list.current.querySelectorAll('button')];
    (buttons[at + 1] ?? buttons[at - 1] ?? input.current).focus();   // before the button goes
    remove(at);
  }

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && draft.trim()) {
      e.preventDefault();                         // add the guest, do not send the form
      commit(draft);
    } else if (e.key === 'Backspace' && draft === '' && !e.repeat && guests.length) {
      remove(guests.length - 1);
    }
  }

  return (
    <div className="guests" onClick={e => { if (e.target === e.currentTarget) input.current.focus(); }}>
      <label htmlFor={id}>{label}</label>
      <ul ref={list} aria-label="Guests so far">
        {guests.map((guest, i) => (
          <li key={guest} data-wrong={!isAddress(guest) || undefined}>
            {guest}
            {!isAddress(guest) && <span className="hidden"> (not complete)</span>}
            <button type="button" aria-label={\`Remove \${guest}\`} onClick={() => removeWithButton(i)}>×</button>
            <input type="hidden" name={name} value={guest} />
          </li>
        ))}
      </ul>
      <input
        ref={input}
        id={id}
        type="text"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        aria-describedby={\`\${id}-help\`}
        value={draft}
        onChange={e => {
          const text = e.target.value;
          if (/[,;]/.test(text)) commit(text);    // works with every keyboard, also on a phone
          else setDraft(text);
        }}
        onPaste={e => {
          const text = e.clipboardData.getData('text');
          if (!/[\\s,;<]/.test(text.trim())) return;   // a single address: an ordinary paste
          e.preventDefault();                     // the field itself would delete the line breaks
          commit(\`\${draft},\${text}\`);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => { if (draft.trim()) commit(draft); }}
      />
      <p id={\`\${id}-help\`}>
        {wrong.length > 0
          ? \`Not a complete address: \${wrong.join(', ')}\`
          : \`Enter or a comma adds a guest. \${guests.length} of \${max} places taken.\`}
      </p>
      <p role="status" className="hidden">{news}</p>
    </div>
  );
}`,
        notes: [
          '`commit` is the only way in. It builds its message from what `add` reports, and it puts the guests without a chair back into the field.',
          'The `key` of a chip is the address itself. It is unique, because `add` lets nothing in twice.',
          'In `removeWithButton` the focus moves first and the list changes second. The list of buttons is read from the page at that moment.',
          'The handler on the outer `div` only helps the mouse: a click next to the chips goes into the field. For the keyboard there is nothing to do there.'
        ] },
      { label: 'Invitation.jsx: the page that sends', lang: 'jsx',
        code: `// Invitation.jsx: a dinner for eight, and one of them did it
import { useState } from 'react';
import { GuestField } from './GuestField';
import { isAddress } from './guests';
import './guests.css';

export function Invitation({ send }) {
  const [guests, setGuests] = useState([]);
  const [answer, setAnswer] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    const to = new FormData(e.currentTarget).getAll('guest');
    if (to.length === 0) return setAnswer('Please invite somebody.');
    if (!to.every(isAddress)) return setAnswer('Please correct the marked addresses first.');
    const failed = await send(to);                // the addresses that did not work
    setGuests(failed);
    setAnswer(failed.length ? \`\${to.length - failed.length} sent. Please check the rest.\` : \`\${to.length} invitations sent.\`);
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Murder at the Moon Inn, 31 January</h1>
      <GuestField label="Who is coming?" name="guest" guests={guests} onChange={setGuests} max={8} />
      <button>Send the invitations</button>
      <p role="alert">{answer}</p>
    </form>
  );
}`,
        notes: [
          'The page owns the list. After sending it sets the list to the addresses that have failed, and this is the whole code for "seven sent, one failed".',
          '`to` comes from the form and not from the state. In this moment both are the same, but the form is what a server without your script would get.'
        ] },
      { label: 'guests.css: one frame around everything', lang: 'css',
        code: `/* guests.css */
.guests { border: 1px solid GrayText; border-radius: 8px; padding: 8px; cursor: text; }
.guests ul { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.guests li { display: flex; align-items: center; max-width: 100%; padding-inline-start: 10px;
  border: 1px solid GrayText; border-radius: 999px; overflow-wrap: anywhere; }
.guests li[data-wrong] { border: 2px dashed #b91c1c; }
.guests li button { min-width: 36px; min-height: 36px; border: 0; background: none; color: inherit; font: inherit; }
.guests > input { width: 100%; box-sizing: border-box; padding: 8px; border: 0; font: inherit; }
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`,
        notes: [
          'The frame belongs to the outer box, so chips and text look like one field. Give this box a visible outline with `:focus-within` in your own colours.',
          '`overflow-wrap: anywhere` breaks a very long address instead of pushing the page to the side.'
        ] },
      { label: 'guests.test.jsx: lists as people really paste them', lang: 'jsx',
        code: `// guests.test.jsx: lists as people really paste them
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { add, isAddress, split } from './guests';
import { Invitation } from './Invitation';

test.each([
  ['ana@mail.example, bo@mail.example', ['ana@mail.example', 'bo@mail.example']],
  ['ana@mail.example;bo@mail.example;', ['ana@mail.example', 'bo@mail.example']],
  ['ana@mail.example\\nbo@mail.example\\r\\n\\ncy@mail.example', ['ana@mail.example', 'bo@mail.example', 'cy@mail.example']],
  ['Ana Lima <ana@mail.example>, Bo <bo@mail.example>', ['ana@mail.example', 'bo@mail.example']],
  ['"Lima, Ana" <ana@mail.example>; bo@mail.example', ['ana@mail.example', 'bo@mail.example']],
  ['cy@mail.example Ana Lima <ana@mail.example>', ['cy@mail.example', 'ana@mail.example']],
  ['  ', []],
  ['ana', ['ana']]
])('split %j', (text, expected) => expect(split(text)).toEqual(expected));

test('add: once each, and not more than there are chairs', () => {
  expect(add(['ana@mail.example'], ['ANA@mail.example', 'bo@mail.example', 'cy@mail.example'], 2))
    .toEqual({ guests: ['ana@mail.example', 'bo@mail.example'], twice: ['ANA@mail.example'], over: ['cy@mail.example'] });
  expect(['ana@mail.example', 'ana@mail', 'ana mail.example', '@mail.example'].map(isAddress))
    .toEqual([true, false, false, false]);
});

const setup = (send = vi.fn(async () => [])) => {
  render(<Invitation send={send} />);
  return { user: userEvent.setup(), send };
};
const field = () => screen.getByRole('textbox', { name: 'Who is coming?' });
const names = () => within(screen.getByRole('list')).queryAllByRole('listitem').map(li => li.firstChild.data);
const news = () => screen.getByRole('status').textContent;

test('Enter adds and does not send; a second Enter sends', async () => {
  const { user, send } = setup();
  await user.type(field(), 'ana@mail.example{Enter}');
  expect(names()).toEqual(['ana@mail.example']);
  expect(send).not.toHaveBeenCalled();
  await user.keyboard('{Enter}');
  expect(send).toHaveBeenCalledWith(['ana@mail.example']);
});

test('a comma adds, and twice is explained', async () => {
  const { user } = setup();
  await user.type(field(), 'ana@mail.example,Ana@mail.example,');
  expect(names()).toEqual(['ana@mail.example']);
  expect(news()).toBe('Already on the list: Ana@mail.example');
  expect(field().value).toBe('');
});

test('a pasted list keeps its line breaks, and nobody gets lost', async () => {
  const { user } = setup();
  await user.click(field());
  await user.paste(Array.from({ length: 10 }, (_, i) => \`guest\${i + 1}@mail.example\`).join('\\n'));
  expect(names()).toHaveLength(8);
  expect(field().value).toBe('guest9@mail.example, guest10@mail.example');
  expect(news()).toBe('8 guests added. The table is full, 8 guests at most');
});

test('Backspace takes the last one, but not while the key is held down', async () => {
  const { user } = setup();
  await user.type(field(), 'ana@mail.example,bo@mail.example,');
  fireEvent.keyDown(field(), { key: 'Backspace', repeat: true });
  expect(names()).toHaveLength(2);
  await user.keyboard('{Backspace}');
  expect(names()).toEqual(['ana@mail.example']);
});

test('the focus goes to the neighbour when a guest is removed', async () => {
  const { user } = setup();
  await user.type(field(), 'a@x.example,b@x.example,c@x.example,');
  await user.click(screen.getByRole('button', { name: 'Remove b@x.example' }));
  expect(document.activeElement.getAttribute('aria-label')).toBe('Remove c@x.example');
  await user.keyboard('{Enter}{Enter}');
  expect(document.activeElement).toBe(field());
});

test('a half-finished address is not lost and not sent', async () => {
  const { user, send } = setup();
  await user.type(field(), 'ana@mail.example,bo@mail');
  await user.click(screen.getByRole('button', { name: 'Send the invitations' }));
  expect(send).not.toHaveBeenCalled();
  expect(names()).toEqual(['ana@mail.example', 'bo@mail']);
  expect(screen.getByText('Not a complete address: bo@mail')).toBeTruthy();
});`,
        notes: [
          'These 15 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'The test with ten addresses counts all of them: eight chips and two in the field. A test that only looks at the chips would not notice a lost guest.',
          'In the last test the click on the button first takes the focus from the field. So it proves that the last address is committed **before** the form is sent.'
        ] }
    ],
    demos: [
      {
        title: 'Invite eight guests',
        intro: 'Type addresses with Enter or a comma, or press "Paste a messy list". Then remove chips with the crosses and with Backspace.',
        markup: `<div class="demo-controls"><button type="button" class="ch-list">Paste a messy list</button><label class="ch-check"><input type="checkbox" class="ch-hold" checked> a held Backspace stops at the chips</label></div>
          <div class="demo-stage"><div class="ch-box"><label class="ch-label">Who is coming?</label><ul class="ch-chips" aria-label="Guests so far"></ul><input type="text" class="ch-in" inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false"></div><p class="ch-help"></p></div><p class="demo-readout ch-read" aria-live="polite">Nobody is invited yet.</p>`,
        css: '.ch-check{flex-direction:row!important;align-items:center;gap:6px!important}.ch-box{border:1px solid #8791a7;border-radius:8px;padding:10px;cursor:text}.ch-label{font-weight:600}.ch-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;padding:0;list-style:none}.ch-chips li{display:flex;align-items:center;margin:0;padding-inline-start:12px;border:1px solid #4ade80;border-radius:999px;overflow-wrap:anywhere}.ch-chips li.is-wrong{border:2px dashed #f87171}.ch-chips button{min-width:36px;min-height:36px;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:1.1rem;cursor:pointer}.ch-in{width:100%;box-sizing:border-box;min-height:42px;padding:8px;font:inherit}:root[data-theme="light"] .ch-chips li{border-color:#15803d}:root[data-theme="light"] .ch-chips li.is-wrong{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), MAX = 8, input = $('.ch-in'); let guests = ['ana@mail.example'];
          input.id = 'ch' + Math.random().toString(36).slice(2, 7); $('.ch-label').htmlFor = input.id;
          const ok = t => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(t), same = t => t.toLowerCase();
          const split = t => t.replace(/"[^"]*"/g, ' ').replace(/([^,;<>\n]*)<([^<>]*)>/g, (all, b, a) => b.split(/\s+/).filter(x => x.includes('@')).join(' ') + ' ' + a + ' ').split(/[\s,;]+/).filter(Boolean);
          function draw() {
            G.put($('.ch-chips'), guests.map((g, i) => G.el('li', { class: ok(g) ? null : 'is-wrong' }, g, G.el('button', { type: 'button', 'aria-label': 'Remove ' + g, onclick: () => { const b = [...$('.ch-chips').querySelectorAll('button')]; const n = b.length > 1 ? (i < b.length - 1 ? i : i - 1) : -1; remove(i); (n < 0 ? input : $('.ch-chips').querySelectorAll('button')[n]).focus(); } }, '×'))));
            const wrong = guests.filter(g => !ok(g));
            G.put($('.ch-help'), wrong.length ? 'Not a complete address: ' + wrong.join(', ') : 'Enter or a comma adds a guest. ' + guests.length + ' of ' + MAX + ' places taken.');
          }
          function commit(text) {
            const known = new Set(guests.map(same)), twice = [], over = [], before = guests.length;
            split(text).forEach(t => { if (known.has(same(t))) twice.push(t); else if (guests.length >= MAX) over.push(t); else { known.add(same(t)); guests.push(t); } });
            input.value = over.join(', '); draw();
            const n = guests.length - before;
            G.put($('.ch-read'), [n && n + (n === 1 ? ' guest added' : ' guests added'), twice.length && 'already on the list: ' + twice.join(', '), over.length && 'no chair left for: ' + over.join(', ')].filter(Boolean).join('; ') + '.');
          }
          function remove(i) { const g = guests[i]; guests.splice(i, 1); draw(); G.put($('.ch-read'), g + ' removed.'); }
          input.addEventListener('keydown', e => {
            if (e.isComposing) return;
            if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); commit(input.value); }
            else if (e.key === 'Backspace' && input.value === '' && guests.length && !(e.repeat && $('.ch-hold').checked)) remove(guests.length - 1);
          });
          input.addEventListener('input', () => { if (/[,;]/.test(input.value)) commit(input.value); });
          input.addEventListener('paste', e => { const t = e.clipboardData.getData('text'); if (!/[\s,;<]/.test(t.trim())) return; e.preventDefault(); commit(input.value + ',' + t); });
          input.addEventListener('blur', () => { if (input.value.trim()) commit(input.value); });
          $('.ch-box').addEventListener('click', e => { if (e.target === e.currentTarget) input.focus(); });
          $('.ch-list').addEventListener('click', () => commit('Bo Reed <bo@mail.example>; ANA@mail.example\ncy@mail.example "Dee, D." <dee@mail>\n\neli@mail.example, fay@mail.example'));
          draw();
        },
        read: 'The messy list has six entries: four good ones, one that is not complete, and Ana, who is there already. Each one is accounted for. Untick the box, type some letters and hold Backspace: the text goes, and then the guests go, too.'
      },
      {
        title: 'Cut the list yourself',
        intro: 'Change the text, and compare three ways to read it. The first one is what a one-line field does by itself.',
        markup: `<div class="demo-controls"><label class="sp-label">A copied text <textarea class="sp-text" rows="4" cols="46" spellcheck="false"></textarea></label></div>
          <div class="demo-stage"><dl class="sp-out"></dl></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-label{width:100%}.sp-text{width:100%;box-sizing:border-box;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace}.sp-out dt{font-weight:700;margin-top:8px}.sp-out dd{margin:2px 0 0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}.sp-out .is-no{color:#f87171}:root[data-theme="light"] .sp-out .is-no{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), ok = t => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(t);
          $('.sp-text').value = 'ana@mail.example\n"Reed, Bo" <bo@mail.example>, cy@mail.example';
          const ways = [
            ['the field pastes, then split at commas', t => t.replace(/[\r\n]/g, '').split(',').map(s => s.trim()).filter(Boolean)],
            ['split at every separator', t => t.split(/[\s,;]+/).filter(Boolean)],
            ['our function', t => t.replace(/"[^"]*"/g, ' ').replace(/([^,;<>\n]*)<([^<>]*)>/g, (all, b, a) => b.split(/\s+/).filter(x => x.includes('@')).join(' ') + ' ' + a + ' ').split(/[\s,;]+/).filter(Boolean)]
          ];
          function draw() {
            const text = $('.sp-text').value, good = [];
            G.clear($('.sp-out'));
            ways.forEach(([name, fn]) => { const list = fn(text); good.push(list.filter(ok).length + ' of ' + list.length); $('.sp-out').append(G.el('dt', {}, name), G.el('dd', {}, list.length ? list.map((s, i) => [i ? '  |  ' : '', G.el('span', { class: ok(s) ? null : 'is-no' }, s)]) : 'nothing')); });
            G.put($('.sp-read'), 'Complete addresses among the pieces: ' + good.join(', ') + '.');
          }
          $('.sp-text').addEventListener('input', draw); draw();
        },
        read: 'With the text that stands there at the beginning, the first way finds one of three guests, the second one finds two and some rubbish, and our function finds all three. Red pieces are not complete addresses. Write a list of your own and try to break it.'
      }
    ],
    mistakes: [
      { wrong: 'I keep one string with commas and split it when I draw.', right: 'Then each removal is text surgery. Keep a list for the chips and a text for the draft.' },
      { wrong: 'I listen for the comma in `onKeyDown`.', right: 'On many phones the key event does not name the character. Look for it in the new text.' },
      { wrong: 'Pasting works: I tried it with commas.', right: 'Try it with one address on each line. The field deletes the breaks unless you handle `onPaste`.' },
      { wrong: 'A wrong address is ignored.', right: 'Then a guest is missing, and nobody knows who. Show it, mark it and name it.' },
      { wrong: 'Enter adds a chip, always.', right: 'With an empty field, Enter should send the form. Prevent it only when there is a draft.' },
      { wrong: 'Backspace in the empty field removes a chip, finished.', right: 'A held key then clears the whole list. Ignore events with `repeat`.' },
      { wrong: 'The cross is a `span` with a click handler.', right: 'Nobody can reach it with the keyboard. Use a button with the name "Remove ana@mail.example".' }
    ],
    say: [
      'I keep two things apart: the list of finished values, which belongs to the page, and the draft, which belongs to the field.',
      'One function commits text. Enter, a comma, pasting and leaving the field all call it. It splits at commas, semicolons, spaces and line breaks, and takes the address out of angle brackets. I read the clipboard in onPaste, because a one-line field deletes line breaks.',
      'Adding returns three lists: new, already there, and no room. I tell the user about each of them. A wrong address becomes a marked chip, and the ones without a place stay in the text field.',
      'Each chip has a real button with a full name. When it goes, I move the focus to the next chip first. Backspace in the empty field removes the last one, but not when the key is held. For the form I add a hidden input for each value.'
    ],
    follow: [
      ['How would you add suggestions?', 'The text field becomes a combobox: the list of suggestions opens under it, and the focus stays in the field. Enter then has two meanings, so the marked suggestion wins, and without one the draft is committed. I would take the finished autocomplete box and put the chips in front of it, and leave out people who are already chosen.'],
      ['Should clicking on a chip let me edit it?', 'It is a nice touch for marked ones: the address goes back into the field and the chip disappears. The text of the chip must then be a button, too, and each chip has two stops for the keyboard. I would first commit whatever stands in the field, or that text would be overwritten.'],
      ['Why not `type="email"` with `multiple`?', 'The browser offers exactly this: one field with addresses separated by commas, checked for you. For an internal tool it is perfect and costs nothing. It has no chips, no message for duplicates, and pasting several lines fails as before. I mention it, and build the chips if the product wants them.'],
      ['How do you test the held key?', 'In the test I send a `keydown` with `repeat: true` and check that nothing is removed. By hand I hold the key for two seconds. What the test cannot tell me is the order of events on a real phone, where holding the delete key works differently, so I try it there once.'],
      ['Who decides whether an address is valid?', 'In the page I only look for the rough form, to catch typing mistakes. The truth comes from the mail server, seconds or hours later. So the list of guests needs a state such as "sent", "opened" or "came back", and that is a second page, not a stricter pattern.']
    ],
    quiz: [
      ['There is one chip, and the field is empty. Odalys presses Enter. What happens?', 'The form is sent. There is no draft, so our handler leaves the key alone.'],
      ['Two addresses, one on each line, are pasted, and there is no `onPaste`. What stands in the field?', 'One long word. The field removes the line break, and the two addresses stick together.'],
      ['Six guests are on the list, and four new addresses are pasted. Where are they?', 'Two are chips, and two stay in the text field with the message that the table is full.'],
      ['Somebody pastes the same new address twice in one list. How many chips appear?', 'One. The `Set` grows inside the loop, so the second one counts as already there.'],
      ['Three chips: ana, bo, cy. The cross of cy is pressed. Where is the focus?', 'On the cross of bo. There is no next chip, so it goes to the previous one.'],
      ['The field holds "dee@mail" and somebody clicks on "Send". Is the form sent?', 'No. Leaving the field makes a marked chip of it, and the page asks to correct it first.'],
      ['Why does the comma check look at the text and not at the key?', 'Because the key event of a screen keyboard often does not say which character was typed, and the new text always does.']
    ],
    takeaways: [
      'Two states: the list of finished values and the draft.',
      'One `commit` for Enter, comma, paste and leaving the field.',
      'A one-line field deletes line breaks, so read the clipboard in `onPaste`.',
      'Take addresses out of angle brackets, and test the splitting with random lists.',
      'Nothing disappears silently: new, twice, wrong and too many each get an answer.',
      'Prevent Enter only when there is a draft.',
      'Move the focus before a chip disappears, and ignore a held Backspace.',
      'A hidden input for each chip lets the form send the list.'
    ],
    related: ['todo-list', 'autocomplete-build', 'html-forms', 'otp-input', 'controlled-vs-uncontrolled'],
    staff: [
      'Expect partly failed sending, and leave exactly the failed ones on the page.',
      'Limit sending on the server: this field writes to strangers.',
      'Pass splitting and checking as functions, and the same field serves tags and skills.',
      'Ask whether eighty values belong into chips before you build arrow keys for them.'
    ],
    sources: [
      ['HTML Standard: text state of input, value sanitisation', 'https://html.spec.whatwg.org/multipage/input.html#text-(type=text)-state-and-search-state-(type=search)'],
      ['MDN: paste event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event'],
      ['MDN: KeyboardEvent.repeat', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat'],
      ['MDN: KeyboardEvent.isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'],
      ['MDN: FormData.getAll()', 'https://developer.mozilla.org/en-US/docs/Web/API/FormData/getAll'],
      ['MDN: input type="email", multiple', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/email'],
      ['React Docs: common components, clipboard and keyboard events', 'https://react.dev/reference/react-dom/components/common']
    ],
    portal: {
      good: [
        'List and draft are two states; one `commit()` for Enter, comma (found in the text), paste (`onPaste`, because one-line fields drop line breaks) and blur.',
        '`add()` reports new, twice and over; wrong values are marked chips; focus to the neighbour before removal; `event.repeat` guards Backspace; hidden inputs for the form.'
      ],
      code: { lang: 'js', tags: ['react', 'forms', 'validation'], src: "export function add(guests, texts, max) {\n  const known = new Set(guests.map(g => g.toLowerCase()));\n  const next = [...guests], twice = [], over = [];\n  for (const text of texts) {\n    if (known.has(text.toLowerCase())) twice.push(text);\n    else if (next.length >= max) over.push(text);   // keep it in the field\n    else { known.add(text.toLowerCase()); next.push(text); }\n  }\n  return { guests: next, twice, over };\n}" }
    }
  });
})();
