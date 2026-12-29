(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('toggle-switch', {
    schema: 3,
    id: 'toggle-switch',
    track: 'machine',
    order: 2,
    level: 'Easy',
    title: 'Toggle Switch',
    concepts: ['react', 'accessibility', 'forms', 'css', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '15 min', needs: ['Turns on and off by click, Space and Enter', 'Uses role="switch" or a real checkbox', 'Disabled state', 'Visible focus and a label'], hints: ['Begin with a real `<button>` that has `role="switch"` and `aria-checked`.', 'Style both looks from the attribute: `[aria-checked="true"]`. Then the look and the state cannot disagree.', 'Show the new value at once. If saving fails, set it back and show a message.'] },
    goal: 'After this guide you can build a switch that works with the mouse, the keyboard and a screen reader, and that tells the truth while it is saving.',
    ask: ['Build a switch that works with **click**, **Space** and **Enter**.', 'Would you use a **button** with `role="switch"` or a real **checkbox**? Why?', 'What should happen if **saving** the setting fails?', 'When is a switch the **wrong** control?'],
    plain: 'A small control for on and off, as in the settings of a phone. How do I build it properly?',
    start: {
      know: 'You know components, props and state in React.',
      need: 'The nice picture is the smaller part of this task. More important is that everybody can use it. We begin with that, and paint it afterwards.'
    },
    words: [
      ['Switch', 'A control with two states that takes effect at once.'], ['role="switch"', 'Tells the browser: this is a switch.'], ['aria-checked', 'Says whether it is on: `true` or `false`.'], ['Label', 'The text that says what the switch is for.'], ['Track', 'The long rounded area.'], ['Thumb', 'The circle that moves in it.'], ['Controlled', 'The parent holds the state.'], ['Optimistic', 'Show the new state at once and go back if saving fails.'],
      ['Logical property', 'A CSS property that says "start" and "end" and not "left" and "right". It turns round with the writing direction.'],
      ['Mixed', 'The third value of `aria-checked`. It means: partly on.']
    ],
    big: [
      'A switch is, at its heart, a **button that remembers whether it is on**. Three things belong together:',
      { figure: 'parts' },
      { lines: { title: 'The heart of the solution', lang: 'html', rows: [
        ['<button type="button"', 'A real button. So click, Space, Enter and focus work by themselves.'],
        ['  role="switch"', 'A screen reader says "switch" and not "button".'],
        ['  aria-checked="true">', '"on". With `false` it says "off".']
      ] } },
      'Everything else is CSS and a little care.'
    ],
    lesson: [
      {
        title: 'Is a switch right at all?',
        body: [
          { word: ['Switch', 'You press it, and it applies **immediately**, like a light switch.'] },
          { table: { title: 'Which control?', head: ['Situation', 'Control'], rows: [['Dark mode, notifications: applies at once', 'Switch'], ['"I accept the terms", then press Send', 'Checkbox'], ['Several choices from a list', 'Checkboxes'], ['Three possibilities: on, off, automatic', 'Radio buttons']] } },
          'Say this at the beginning of the interview. It shows that you think about the user and not only about the code.',
          { think: { q: 'A form has a "Save" button at the bottom. Switch or checkbox?', a: 'Checkbox. The user expects from a switch that it works at once, without saving.' } }
        ]
      },
      {
        title: 'Begin with a real button',
        body: [
          { word: ['Controlled', 'The component gets `checked` and `onChange`. The parent holds the state.'] },
          { word: ['role="switch"', 'Changes only what is announced. The behaviour comes from the button.'] },
          { word: ['aria-checked', 'Must always have a value, also when it is off.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Switch({ checked, onChange, label }) {', 'Three props.'],
            ['  return (', 'What is on the page:'],
            ['    <button', 'A real button.'],
            ['      type="button"', 'So it does not send a form.'],
            ['      role="switch"', 'This is a switch.'],
            ['      aria-checked={checked}', 'On or off.'],
            ['      onClick={() => onChange(!checked)}', 'Tell the parent the opposite.'],
            ['    >', 'The opening tag ends here. What is drawn in the button follows.'],
            ['      {label}', 'The name, for example "Dark mode".'],
            ['    </button>', 'The end of the button.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          'You need **no** function for the keyboard. The browser turns Space and Enter into a click.',
          { think: { q: 'Why not a `<div>` with `role="switch"`?', a: 'You would have to build focus, Space and Enter yourself. The role alone gives none of this.' } }
        ]
      },
      {
        title: 'The name never changes',
        body: [
          { word: ['Label', 'It says what is being switched: "Dark mode". Not "Switch on".'] },
          'A typical mistake is a text that changes together with the state:',
          { table: { title: 'What is announced?', head: ['Label', 'State', 'The user hears'], rows: [['"Dark mode"', 'on', '"Dark mode, switch, on". Clear.'], ['"Dark mode is on"', 'on', '"Dark mode is on, switch, on". Twice.'], ['"Switch off"', 'on', '"Switch off, switch, on". Nobody understands this.']] } },
          'If the label should stand **beside** the switch, connect both with ids:',
          { lines: { lang: 'jsx', rows: [
            ['const id = useId();', 'An id that is unique on the page.'],
            ['<span id={id}>Dark mode</span>', 'The visible text.'],
            ['<button role="switch" aria-labelledby={id} … />', '"My name is over there."']
          ] } },
          { think: { q: 'There are five switches on the page, and none has a label. What does a blind user hear?', a: 'Five times "switch, off". Without a name, a control is useless.' } }
        ]
      },
      {
        title: 'Painting it',
        body: [
          { word: ['Track', 'A `<span>` with round corners.'] },
          { word: ['Thumb', 'Another one inside it. We move it with `transform`.'] },
          'The trick: CSS reads the state from `aria-checked`. So the picture and what is announced can never be different.',
          { lines: { lang: 'css', rows: [
            ['.track { width: 48px; height: 28px; border-radius: 14px; background: #888; }', 'The area, grey for off.'],
            ['.thumb { width: 24px; height: 24px; border-radius: 50%; background: white; }', 'The circle.'],
            ["[aria-checked='true'] .track { background: green; }", 'On: another colour.'],
            ["[aria-checked='true'] .thumb { transform: translateX(20px); }", 'On: the circle on the right.']
          ] } },
          { play: { id: 'paint', title: 'Try it: a switch in plain HTML', run: true, height: 150, task: 'Click, and also use Tab and the space bar. Then add an animation: `transition: transform 0.2s;` for `.thumb`.', html: "<style>\n  button { display: flex; gap: 10px; align-items: center; font: inherit; border: 0; background: none; color: inherit; padding: 8px; }\n  .track { width: 48px; height: 28px; border-radius: 14px; background: #888; padding: 2px; box-sizing: border-box; }\n  .thumb { display: block; width: 24px; height: 24px; border-radius: 50%; background: white; }\n  [aria-checked='true'] .track { background: green; }\n  [aria-checked='true'] .thumb { transform: translateX(20px); }\n</style>\n\n<button type=\"button\" role=\"switch\" aria-checked=\"false\">\n  Dark mode <span class=\"track\"><span class=\"thumb\"></span></span>\n</button>\n\n<script>\nconst b = document.querySelector('button');\nb.addEventListener('click', () => {\n  const on = b.getAttribute('aria-checked') === 'true';\n  b.setAttribute('aria-checked', !on);\n  console.log('on:', !on);\n});\n</script>" } },
          'Do not show the state **only by colour**. About 1 in 12 men cannot tell some colours apart. Here the position of the circle also shows it.',
          { think: { q: 'Why `transform` and not `left` for the movement?', a: '`transform` moves only the picture and does not make the browser calculate the layout again. That is smoother.' } }
        ]
      },
      {
        title: 'In Arabic and Hebrew: from right to left',
        body: [
          'Arabic and Hebrew are read from right to left. The whole page is mirrored there, with `<html dir="rtl">`. A switch must be mirrored too: "off" is on the right side, and "on" is on the left.',
          '`translateX(20px)` always moves to the **right**. In a mirrored page the circle would leave the track. There are two ways to repair it:',
          { word: ['Logical property', 'CSS properties such as `margin-inline-start` or `inset-inline-start`. "Inline" is the direction in which the text runs. "Start" is left in English and right in Arabic.'] },
          { lines: { title: 'The two ways', lang: 'css', rows: [
            ["[aria-checked='true'] .thumb { transform: translateX(20px); }", 'The rule for left to right, as before.'],
            ["[aria-checked='true']:dir(rtl) .thumb { transform: translateX(-20px); }", '`:dir(rtl)` matches if the element stands in a mirrored part. Then the circle moves to the left.'],
            ['.thumb { margin-inline-start: 0; }', 'The second way: no transform. The distance is counted from the start side.'],
            ["[aria-checked='true'] .thumb { margin-inline-start: 20px; }", 'In Arabic this is a distance on the right side, all by itself.']
          ] } },
          { play: { id: 'rtl', title: 'Try it: the same switch, mirrored', task: 'Click on both. Then remove the line with `:dir(rtl)` and click on the second one again.', html: "<style>\n  button { border: 0; background: none; padding: 8px; font: inherit; }\n  .track { display: block; width: 48px; height: 28px; border-radius: 14px; background: #888; padding: 2px; box-sizing: border-box; }\n  .thumb { display: block; width: 24px; height: 24px; border-radius: 50%; background: white; transition: transform .2s; }\n  [aria-checked='true'] .track { background: green; }\n  [aria-checked='true'] .thumb { transform: translateX(20px); }\n  [aria-checked='true']:dir(rtl) .thumb { transform: translateX(-20px); }\n</style>\n<p>English <button role=\"switch\" aria-checked=\"false\" aria-label=\"Dark mode\"><span class=\"track\"><span class=\"thumb\"></span></span></button></p>\n<p dir=\"rtl\">عربي <button role=\"switch\" aria-checked=\"false\" aria-label=\"Dark mode, mirrored\"><span class=\"track\"><span class=\"thumb\"></span></span></button></p>\n<script>\n  document.querySelectorAll('button').forEach(b => b.onclick = () =>\n    b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'));\n</script>" } },
          { table: { title: 'Which one do you take?', head: ['Way', 'Good', 'Not so good'], rows: [
            ['`transform` with `:dir(rtl)`', 'the movement is cheap for the browser', 'one more line'],
            ['`margin-inline-start`', 'one rule for both directions', 'an animation calculates the layout again at each step']
          ] } },
          'For one small circle you will not see the difference in speed. In a list with hundreds of rows, take `transform`.',
          { think: { q: 'Does the state change in a mirrored page?', a: 'No. `aria-checked` says the same. Only the picture is mirrored.' } }
        ]
      },
      {
        title: 'The second way: a real checkbox',
        body: [
          'You can also put the role on a checkbox:',
          { lines: { lang: 'jsx', rows: [
            ['<label>', 'The label contains both. A click on the text works too.'],
            ['  <input type="checkbox" role="switch" name="news" />', 'A real field. The state is in `checked`, and `aria-checked` is not necessary.'],
            ['  Newsletter', 'The name.'],
            ['</label>', 'The end.']
          ] } },
          { table: { title: 'Button or checkbox?', head: ['', 'Button', 'Checkbox'], rows: [['Is sent with a form', 'No', '**Yes**'], ['Works without JavaScript', 'No', '**Yes**'], ['Enter switches', '**Yes**', 'No, only Space'], ['Takes effect at once', 'Fits well', 'Fits too']] } },
          'Both are right. Say which one you take and why: in a form the checkbox, for a setting that applies at once the button.',
          { think: { q: 'What does a form send for a checkbox that is not ticked?', a: 'Nothing at all. The server must know that a missing field means "off".' } }
        ]
      },
      {
        title: 'Can a switch be "half on"?',
        body: [
          'Imagine one switch "All notifications" above five single ones. Three are on, two are off. What does the upper one show?',
          'For a **checkbox** there is an answer: the dash. In the code this is `indeterminate`, or `aria-checked="mixed"`.',
          { word: ['Mixed', 'The third value of `aria-checked`. It means: some of the things below are on, others not. Only for the role `checkbox` and its relatives.'] },
          'For a **switch** this value is not allowed. The standard says: a browser treats `mixed` on a switch like `false`. A blind person would then hear "off", although three notifications are on.',
          { table: { title: 'What do you do instead?', head: ['Wish', 'Solution'], rows: [
            ['show "some of them"', 'a checkbox with a dash above the list'],
            ['one switch above everything', 'on only if **all** are on, and write "3 of 5 on" next to it'],
            ['switch everything off', 'two plain buttons: "All on" and "All off"']
          ] } },
          { lines: { title: 'the text next to it', lang: 'jsx', rows: [
            ['const onCount = settings.filter(s => s.on).length;', 'Count, do not store. The single switches are the truth.'],
            ['<Switch label="All notifications" checked={onCount === settings.length} onChange={setAll} />', 'On only if every single one is on.'],
            ['<p>{onCount} of {settings.length} on</p>', 'The words tell what the switch cannot show.']
          ] } },
          { think: { q: 'Somebody clicks on the upper switch while 3 of 5 are on. What should happen?', a: 'It shows "off", so a click switches all five on. This is what people expect: from "not all" to "all".' } }
        ]
      },
      {
        title: 'Saving, and when it fails',
        body: [
          'The setting should be saved on the server. This takes time and can go wrong. What should the switch show in the meantime?',
          { word: ['Optimistic', 'Switch over at once, because it nearly always works. If it fails: go back **and say so**.'] },
          { stepper: 'saving' },
          { lines: { lang: 'jsx', rows: [
            ['async function change(next) {', 'Runs at a click.'],
            ['  setChecked(next);', 'Show it at once.'],
            ['  setError(null);', 'Remove an old message.'],
            ['  setSaving(true);', 'Ignore more clicks for now.'],
            ['  try {', 'Try to save.'],
            ['    await save(next);', 'Send the wanted **state**, and not "switch over".'],
            ['  } catch {', 'It went wrong:'],
            ['    setChecked(!next);', 'back to the old state,'],
            ["    setError('Could not save. Please try again.');", 'and a message.'],
            ['  } finally {', 'In both cases:'],
            ['    setSaving(false);', 'the switch can be used again.'],
            ['  }', 'The end of `finally`. It runs in both cases, after success and after an error.'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why send the state and not the command "switch over"?', a: 'If the request arrives twice, "switch over" is off again. "Set to on" stays right, no matter how often it arrives.' } }
        ]
      }
    ],
    deeper: [
      { title: 'disabled or aria-disabled?', body: [
        'If a setting is not available at all, use `disabled`. While saving, `aria-disabled` is better: the button keeps the focus, and you ignore the clicks in your function.'
      ] },
      { title: 'Less movement', body: [
        'Animate only for those who want it: `@media (prefers-reduced-motion: no-preference) { .thumb { transition: transform 0.2s; } }`.'
      ] },
      { title: 'High contrast', body: [
        'On Windows, users can choose their own colours. The browser then removes your background colours. Give the track and the thumb a border, so that you can still see both.'
      ] },
      { title: 'useOptimistic', body: [
        'React 19 has a hook for this. `useOptimistic` shows a temporary value while an action is running, and goes back by itself to the real one. You still need the message about the error.'
      ] }
    ],
    walk: [
      'The finished component, and a setting that uses it:',
      { code: { label: 'Switch.jsx', lang: 'jsx', src: "function Switch({ checked, onChange, label, busy = false }) {\n  return (\n    <button\n      type=\"button\"\n      role=\"switch\"\n      className=\"switch\"\n      aria-checked={checked}\n      aria-disabled={busy}\n      onClick={() => { if (!busy) onChange(!checked); }}\n    >\n      {label}\n      <span className=\"track\" aria-hidden=\"true\">\n        <span className=\"thumb\" />\n      </span>\n    </button>\n  );\n}", notes: [
        '**No `useState`** in it. The parent decides.',
        '**`aria-hidden`** on the picture: it says nothing that is not already in `aria-checked`.',
        '**`busy`** ignores clicks but keeps the focus.'
      ] } },
      { code: { label: 'Newsletter.jsx', lang: 'jsx', src: "function Newsletter({ initial, save }) {\n  const [checked, setChecked] = useState(initial);\n  const [saving, setSaving] = useState(false);\n  const [error, setError] = useState(null);\n\n  async function change(next) {\n    setChecked(next);\n    setError(null);\n    setSaving(true);\n    try {\n      await save(next);\n    } catch {\n      setChecked(!next);\n      setError('Could not save. Please try again.');\n    } finally {\n      setSaving(false);\n    }\n  }\n\n  return (\n    <>\n      <Switch label=\"Newsletter\" checked={checked} onChange={change} busy={saving} />\n      <p role=\"alert\">{error}</p>\n    </>\n  );\n}", notes: [
        '**`save` comes from outside.** So you can test it without a server.',
        '**`role="alert"`** reads the message aloud as soon as it appears. The paragraph is there from the beginning, only the text changes.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A `<div>` with a click function.', right: 'Use `<button>`. Focus and keyboard are then included.' },
      { wrong: 'A label that changes: "On" and "Off".', right: 'The label says what it is about. The state is in `aria-checked`.' },
      { wrong: 'Leaving out `aria-checked` when it is off.', right: 'Always write `true` or `false`.' },
      { wrong: 'Going back silently when saving fails.', right: 'The user thinks that they missed the button. Show a message.' },
      { wrong: 'A switch in a form with "Save".', right: 'Take a checkbox there.' },
      { wrong: '`aria-checked="mixed"` on a switch.', right: 'Not allowed there, it is read as "off". Take a checkbox with a dash, or write "3 of 5 on".' }
    ],
    say: [
      'First I ask whether the setting applies at once. If yes, a switch fits, otherwise I take a checkbox. I build it from a real button with role switch and aria-checked, so click, Space, Enter and focus work by themselves.',
      'The label says what is being switched and never changes. The picture reads the state from aria-checked with CSS, so both always fit together. The state is shown by position and not only by colour.',
      'When saving, I show the new state at once. If it fails, I go back and show a message. I send the wanted state and not a command to switch over.'
    ],
    follow: [
      ['Why not simply a checkbox that looks like a switch?', 'That works. With `role="switch"` the screen reader also says "on" and "off" and not "checked". It is only one attribute more.'],
      ['How do you handle very fast clicks?', 'I ignore them while something is being saved. Or I remember only the last wish and save it afterwards.'],
      ['What do you test?', 'Click, Space and Enter, the name, `aria-checked` in both states, and that it goes back with a message after an error.'],
      ['Can a switch have three states?', 'No. For on, off and automatic I take radio buttons.'],
      ['How does your switch behave in Arabic?', 'The page is mirrored, so "on" is on the left. I turn the movement round with `:dir(rtl)`, or I use `margin-inline-start`, which turns round by itself. The state stays the same.']
    ],
    quiz: [
      ['Which HTML element is the base for the switch?', 'A `<button type="button">`, or a checkbox.'],
      ['Which attribute says whether it is on?', '`aria-checked`.'],
      ['Do you need a `keydown` function for the button?', 'No. The browser makes a click out of Space and Enter.'],
      ['What is a good label: "Dark mode" or "Switch on dark mode"?', '"Dark mode".'],
      ['What do you do if saving fails?', 'Go back to the old state and show a message.'],
      ['How does CSS know the state?', "With `[aria-checked='true']`."],
      ['Can a switch have the state "mixed"?', 'No. A switch is only on or off. The third state belongs to the checkbox.']
    ],
    takeaways: [
      'A switch applies at once. Otherwise take a checkbox.',
      'Real button, `role="switch"`, `aria-checked`.',
      'The label stays the same.',
      'CSS reads the state from `aria-checked`.',
      'Show it at once, and go back with a message if it fails.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 170', title: 'The parts of a switch',
        desc: 'Left the label Dark mode, right the track with the thumb on the right. Below: name, role and state as a screen reader gets them.',
        caption: 'Above what you see, below what a screen reader says.',
        svg: `${T(30, 48, 'Dark mode', 'd-bold')}<rect class="f-green" x="216" y="20" width="96" height="46" rx="23"/><circle class="f-grey" cx="288" cy="43" r="17"/>${T(240, 90, 'track', 'd-dim d-small d-mid')}${T(290, 90, 'thumb', 'd-dim d-small d-mid')}${B(6, 112, 112, 48, 'f-blue', 'Dark mode', 'name')}${B(124, 112, 112, 48, 'f-yellow', 'switch', 'role')}${B(242, 112, 112, 48, 'f-green', 'on', 'state')}`
      }
    ],
    steppers: [
      {
        id: 'saving', viewBox: '0 0 360 120', title: 'Saving fails',
        desc: 'Four steps: off, click, shown as on while saving, error, back to off with a message.',
        svg: frames([
          ['The switch is off. The server knows "off".', `${B(20, 30, 140, 60, 'f-grey', 'switch', 'off')}${B(200, 30, 140, 60, 'f-grey', 'server', 'off')}`],
          ['A click. The switch shows "on" at once, and the request is sent.', `${B(20, 30, 140, 60, 'f-yellow', 'switch', 'on (saving)')}${B(200, 30, 140, 60, 'f-grey', 'server', 'off')}${A('M164 60 H196')}`],
          ['The server answers with an error. There, it is still "off".', `${B(20, 30, 140, 60, 'f-yellow', 'switch', 'on (saving)')}${B(200, 30, 140, 60, 'f-red', 'server', 'error')}${A('M196 60 H164')}`],
          ['The switch goes back to "off" and shows a message. Now both say the same again.', `${B(20, 30, 140, 60, 'f-red', 'switch', 'off + message')}${B(200, 30, 140, 60, 'f-grey', 'server', 'off')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'A switch that saves',
        intro: 'Saving takes one second. Tick the box, so that it fails.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sw-f"> Saving fails</label></div><div class="demo-stage"><button type="button" role="switch" aria-checked="false" class="sw-b">Newsletter <span class="sw-t" aria-hidden="true"><span class="sw-c"></span></span></button><p>The server knows: <b class="sw-s">off</b></p></div><p class="demo-readout sw-r" aria-live="polite">Press the switch.</p>`,
        css: '.sw-b{display:flex;gap:12px;align-items:center;min-height:44px}.sw-t{display:block;box-sizing:border-box;width:48px;height:28px;border-radius:14px;border:2px solid var(--line);background:var(--card);padding:2px}.sw-c{display:block;width:20px;height:20px;border-radius:50%;background:var(--muted)}.sw-b[aria-checked=true] .sw-c{transform:translateX(20px);background:var(--good)}.sw-b[aria-disabled=true]{opacity:.7}@media (prefers-reduced-motion:no-preference){.sw-c{transition:transform .2s}}',
        js(root, G) {
          const $ = s => root.querySelector(s), b = $('.sw-b'); let on = false, busy = false;
          function draw(t) { b.setAttribute('aria-checked', on); b.setAttribute('aria-disabled', busy); G.put($('.sw-r'), t); }
          b.addEventListener('click', () => {
            if (busy) return; on = !on; busy = true; draw('Shown at once: ' + (on ? 'on' : 'off') + '. Saving…');
            setTimeout(() => { busy = false; if ($('.sw-f').checked) { on = !on; draw('Could not save. Back to ' + (on ? 'on' : 'off') + '.'); } else { G.put($('.sw-s'), on ? 'on' : 'off'); draw('Saved.'); } }, 1000);
          });
        },
        read: 'Imagine the switch went back without a message. You would think that you had not pressed it properly.'
      }
    ],
    prereqs: [['react-basics', 'state, props and events'], ['html-forms', 'labels and checkboxes'], ['semantic-html-landmarks', 'what a real button gives you']],
    related: ['counter-quantity-stepper', 'html-forms', 'accessibility-basics', 'react-basics', 'controlled-vs-uncontrolled'],
    staff: [
      'Send the wanted value to the server, not "toggle".',
      'Make the label required in the design system.',
      'Treat safety settings with a visible warning.',
      'Think about the time before the script has loaded.'
    ],
    sources: [
      ['W3C ARIA APG: Switch pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/'],
      ['W3C ARIA APG: Switch using HTML checkbox', 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox/'],
      ['MDN: ARIA switch role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role'],
      ['MDN: the forced colours media feature', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors'],
      ['MDN: prefers-reduced-motion', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'],
      ['MDN: input type="checkbox"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox'],
      ['React Docs: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['Web platform status: switch control', 'https://webstatus.dev/features/switch-control']
    ],
    portal: { good: ['A button with `role="switch"` and `aria-checked`, or a real checkbox with the role. A real label that never changes.', 'Show the wish at once, mark busy while saving, go back on failure. Move the thumb with `inset-inline-start`.'], code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: '<button type="button" role="switch" id={id}\n  aria-checked={checked} onClick={() => onChange(!checked)}>\n  <span aria-hidden="true">{checked ? \'On\' : \'Off\'}</span>\n</button>' } },
  });
})();
