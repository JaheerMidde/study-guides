(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-system-component-library', {
    schema: 3,
    id: 'design-system-component-library',
    track: 'method',
    order: 7,
    level: 'Hard',
    title: 'Design a design system and component library: API, theming, versioning and adoption',
    concepts: ['system-design', 'architecture', 'accessibility', 'css'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a set of shared components for many teams: how they are cut, how they get their colours, how they are delivered and how they change without breaking anything.',
    ask: ['How many teams and apps will use it?', 'One brand, or several? Is there a dark mode?', 'Only React, or other frameworks as well?', 'Who looks after it, and with how many people?'],
    plain: 'Twelve teams build pages for the same company. There are 14 different buttons, five of them cannot be used with the keyboard, and nobody knows the right blue. "We build a component library." That is quickly said. But after a year the card has 30 properties, one team is stuck on version 2, and another builds its own again. What makes the difference?',
    start: {
      know: 'You know CSS custom properties, components with `children`, and what npm packages are.',
      need: 'A design system is a **product**, and its customers are the other teams. The components are only one part. As important are **names** for colours and distances, a package that you can take apart, and a calm way of changing something.'
    },
    words: [
      ['Design system', 'Shared rules, names and components.'], ['Token', 'A name for a design value, for example `action`.'], ['Raw value', 'The bare colour or number, `#2456d6`.'], ['Purpose', 'What a colour is for, not what it looks like.'], ['Theme', 'One set of values for all tokens.'], ['@layer', 'Orders CSS, so that others can overwrite it easily.'], ['Headless', 'A component with behaviour but without looks.'], ['Tree shaking', 'The bundler leaves out what is not used.'], ['SemVer', 'Version numbers with a meaning: 3.2.1.'], ['Codemod', 'A program that changes code automatically.']
    ],
    big: [
      { figure: 'layers' },
      { ordered: ['Begin with the teams.', 'Parts instead of switches.', 'Colours by purpose.', 'Themes, also nested.', 'A package that can be taken apart.', 'Change calmly.'] }
    ],
    lesson: [
      {
        title: 'Begin with the teams',
        body: [
          { word: ['Design system', 'Do not begin with a button. Look first: what do the teams build again and again, and what do they get **wrong**?'] },
          'Often it is the form field: label, hint, error, and the connection between them for screen readers. Anyone who takes this off the teams is welcome.',
          { play: { id: 'first', title: 'Try it: what first?', js: "const parts = [\n  { name: 'Button', used: 400, wrong: 0.1, days: 3 },\n  { name: 'Form field', used: 250, wrong: 0.6, days: 6 },\n  { name: 'Date picker', used: 20, wrong: 0.8, days: 25 },\n  { name: 'Dialog', used: 60, wrong: 0.7, days: 5 },\n];\nfor (const p of parts) p.worth = Math.round(p.used * p.wrong / p.days);\nconsole.log(parts.sort((a, b) => b.worth - a.worth).map(p => p.name + ' ' + p.worth));", task: 'Why does the date picker come last, although almost everybody gets it wrong?' } },
          { think: { q: 'When is a design system **not** worth it?', a: 'With one or two teams that sit together. A folder with shared components is enough. The effort pays off only with several apps.' } }
        ]
      },
      {
        title: 'Parts instead of switches',
        body: [
          'A card gets a title. Then an icon. Then a button at the top right, but only for one team. After a year:',
          { code: { label: 'Too many switches', lang: 'jsx', src: "<Card title=\"Pen\" icon=\"star\" showMenu menuItems={items} footerAlign=\"right\" noPadding compact />" } },
          'Each wish is one more property, and each combination has to work. Instead cut it into parts:',
          { code: { label: 'Parts', lang: 'jsx', src: "<Card>\n  <CardHeader><h3>Pen</h3> <Menu items={items} /></CardHeader>\n  <CardBody>…</CardBody>\n</Card>" } },
          'What is in between belongs to the team. The library only takes care of distances and borders. Two more rules: **pass on** what you do not know (`...rest`), and be **safe** by default:',
          { play: { id: 'button', title: 'Try it: safe by default', js: "function buttonProps({ kind = 'plain', className = '', ...rest }) {\n  return { type: 'button', ...rest, className: ['btn', 'btn-' + kind, className].filter(Boolean).join(' ') };\n}\nconsole.log(buttonProps({ kind: 'main', 'aria-describedby': 'hint' }));\nconsole.log(buttonProps({ type: 'submit', className: 'wide' }));", task: 'Put `type` behind `...rest`. Which button can then no longer be built?' } },
          { word: ['Headless', 'For difficult behaviour (menu, date picker, combobox) take a finished library without looks, such as React Aria or Radix, and put your looks on it.'] },
          { think: { q: 'Why `type="button"` by default?', a: 'In a form, a button without `type` sends the form. This is one of the most frequent mistakes, and the library can prevent it for all.' } }
        ]
      },
      {
        title: 'Colours by purpose',
        body: [
          { word: ['Token', 'If `#2456d6` appears in 300 places, nobody can change it. So give the value a name.'] },
          { word: ['Raw value', 'But which? `blue-600` is only another way of writing the raw value. If the second brand is green, `blue-600` is green.'] },
          { word: ['Purpose', 'So name it by what it is **for**:'] },
          { stepper: 'tokens' },
          { table: { title: 'A dozen names go a long way', head: ['Name', 'For'], rows: [
            ['`--surface`, `--on-surface`', 'background, and text on it'],
            ['`--action`, `--on-action`', 'the main button, and text on it'],
            ['`--border`, `--focus`', 'lines and focus frame'],
            ['`--danger`, `--success`', 'error and success']
          ] } },
          'The pairs with `on-` matter: for each pair a test can calculate whether the contrast is sufficient, in every theme.',
          { play: { id: 'contrast', title: 'Try it: check all pairs', js: "const light = c => { const n = parseInt(c.slice(1), 16);\n  const [r, g, b] = [n >> 16, n >> 8 & 255, n & 255].map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);\n  return 0.2126 * r + 0.7152 * g + 0.0722 * b; };\nconst contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };\n\nconst themes = {\n  blue: { action: '#2456d6', 'on-action': '#ffffff' },\n  green: { action: '#4caf50', 'on-action': '#ffffff' },\n};\nfor (const [name, t] of Object.entries(themes)) {\n  const c = contrast(t.action, t['on-action']);\n  console.log(name, c.toFixed(2), c >= 4.5 ? 'fine' : 'TOO LITTLE');\n}", task: 'Set the text on green to a very dark colour. Is it enough now?' } },
          { think: { q: 'May a team use `blue-600` directly?', a: 'Better not. A linter can forbid it. Otherwise this place stays blue in the dark mode and with the second brand.' } }
        ]
      },
      {
        title: 'Themes, also nested',
        body: [
          { word: ['Theme', 'A theme is nothing but another set of values for the same names. The components do not change at all:'] },
          { play: { id: 'nested', title: 'Try it: a dark area in a light page', html: '<div class="box" data-theme="light">light <button class="a">wrong</button> <button class="b">right</button>\n  <div class="box" data-theme="dark">dark <button class="a">wrong</button> <button class="b">right</button></div>\n</div>\n<style>\n:root, [data-theme=light] { --surface: #ffffff; --on-surface: #222222; --action: #2456d6; --on-action: #ffffff }\n[data-theme=dark] { --surface: #1b1e27; --on-surface: #eeeeee; --action: #a9c1ff; --on-action: #10131c }\n:root { --button: var(--action) }              /* is worked out HERE */\n.box { background: var(--surface); color: var(--on-surface); padding: 14px }\nbutton { color: var(--on-action); border: 0; padding: 8px }\n.a { background: var(--button) }\n.b { background: var(--button-own, var(--action)) }\n</style>', height: 170, task: 'Why does the left button in the dark area keep the light colour?' } },
          'The trap: `--button: var(--action)` at `:root` is worked out **there**, once, and its result is inherited. In the dark area it is still the light blue. So put the detour into the component itself: `var(--button-own, var(--action))`.',
          { word: ['@layer', 'And put all CSS of the library into a layer. CSS without a layer always wins over it. So a team can adjust something without `!important`.'] },
          { think: { q: 'The dark mode flashes light when loading. Why?', a: 'The theme is only set after React has started. A tiny script in the `<head>` has to set `data-theme` before anything is drawn.' } }
        ]
      },
      {
        title: 'Languages and directions',
        body: [
          '"Does it also work in Arabic?" If this question comes only after a year, you change forty components. It costs little if you follow four rules from the first day:',
          { ordered: ['**No left and right** in the CSS: `margin-inline-start`, `inset-inline-end`, `text-align: start`. A lint rule forbids the others.', '**No fixed texts** in the library. The word "Close" on the X comes from outside, or from one place where the app hands in translations.', '**No fixed widths** for things with text. German is a third longer, and with Hindi the line needs more height.', '**Directions in props by meaning**: `side="start"` instead of `side="left"`.'] },
          { lines: { title: 'Texts of the library in one place', lang: 'jsx', rows: [
            ["const defaults = { close: 'Close', loading: 'Loading', items: n => `${n} items` };", 'English as a default. `items` is a function because of the plural.'],
            ['const Texts = createContext(defaults);', 'The library asks here, never in the component itself.'],
            ['export const TextProvider = ({ texts, children }) => (', 'The app wraps its page in it once.'],
            ['  <Texts value={{ ...defaults, ...texts }}>{children}</Texts>', 'What is missing stays English.'],
            [');', 'The end.']
          ] } },
          { play: { id: 'direction', title: 'Try it: keys in a row of tabs', task: 'Which key means "next" in Arabic?', js: "function nextIndex(key, index, count, rtl) {\n  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';\n  const back = rtl ? 'ArrowRight' : 'ArrowLeft';\n  if (key === forward) return (index + 1) % count;\n  if (key === back) return (index - 1 + count) % count;\n  if (key === 'Home') return 0;\n  if (key === 'End') return count - 1;\n  return index;\n}\nfor (const rtl of [false, true]) for (const key of ['ArrowRight', 'ArrowLeft']) console.log(rtl ? 'rtl' : 'ltr', key, '-> tab', nextIndex(key, 1, 4, rtl));" } },
          'Look at what is easily forgotten: arrow keys in tabs, menus and sliders have to turn round as well. Icons that show the reading direction are mirrored, a tick or a clock is not.',
          'Test each component in four pictures: light and dark, each time left to right and right to left. And once with a **pretend language** with long words. These pictures are made by a machine at each change.',
          { think: { q: 'A team wants `<Drawer side="left">`. What do you offer?', a: '`side="start"`. In English this is left, in Arabic right. Only with things that really belong to a side, such as a map, is "left" right.' } }
        ]
      },
      {
        title: 'A package that can be taken apart',
        body: [
          { word: ['Tree shaking', 'A team imports **one** button. Then only this should land in its bundle, not all 40 components. The bundler can only leave out what it can prove to be unused.'] },
          { list: ['One file per component, not one large one.', '`CardHeader` as its own name and not `Card.Header = …`. Such an assignment ties both together.', 'In `package.json` say which files do something when loaded: `"sideEffects": ["*.css"]`.'] },
          { play: { id: 'shake', title: 'Try it: what comes along?', js: "const files = { Button: [6, []], Card: [4, []], Dialog: [18, ['Button']], DatePicker: [70, ['Button', 'Dialog']] };   // KB, needs\nfunction bundle(wanted) {\n  const all = new Set();\n  const add = n => { if (!all.has(n)) { all.add(n); files[n][1].forEach(add); } };\n  wanted.forEach(add);\n  return [...all].reduce((s, n) => s + files[n][0], 0) + ' KB (' + [...all].join(', ') + ')';\n}\nconsole.log('one file per part:', bundle(['Button']));\nconsole.log('dialog:           ', bundle(['Dialog']));\nconsole.log('all in one file:  ', bundle(Object.keys(files)));", task: 'Now someone lets `Button` show a date picker. What does each button cost from then on?' } },
          'React itself does not belong in the package but in `peerDependencies`. Otherwise there are two Reacts on the page, and hooks break.',
          { think: { q: 'Why not `"sideEffects": false`?', a: 'Then the bundler may also leave out the CSS files, since nobody uses a value from them. The button comes, but without its looks.' } }
        ]
      },
      {
        title: 'What would one like to know? Documentation that works',
        body: [
          'A library that nobody understands is not used. People do not read documentation, they **search** for an answer. So each page of a component answers the same five questions, in this order:',
          { table: { title: 'One page per component', head: ['Question', 'Answer in the form of'], rows: [
            ['What does it look like?', 'all variants, live, light and dark'],
            ['When do I take it, and when not?', 'two sentences: "For a single choice up to five. For more take Select."'],
            ['What do I copy?', 'one example that runs, with the import line'],
            ['Which props are there?', 'made **from the types**, never by hand'],
            ['How do keyboard and screen reader behave?', 'a short list, because teams have to test it']
          ] } },
          '"When not" is the most valuable line. Without it there is a dialog in one place and a popover for the same thing in another.',
          'Everything that is written by hand goes out of date. So let the types produce the table of props. Let the examples be real files that run in the tests. If an example breaks, the pipeline turns red.',
          { lines: { title: 'A story is example, picture and test in one', lang: 'jsx', rows: [
            ["export default { component: Button, args: { children: 'Save' } };", 'Which component, and its usual props.'],
            ['export const Primary = {};', 'The simplest example. Storybook shows it, and a tool takes a picture of it.'],
            ['export const Loading = { args: { loading: true } };', 'Another state, with one line.'],
            ['export const Clicked = { play: async ({ canvas, userEvent }) => {', 'A test that runs in the browser.'],
            ["  await userEvent.click(canvas.getByRole('button', { name: 'Save' }));", 'Press like a person. If the button had no name, it would already fail here.'],
            ['} };', 'The end.']
          ] } },
          { think: { q: 'How do you find out whether the documentation is good?', a: 'Look at which questions come in the help channel. If a question comes three times, the answer is missing on the page or is in the wrong place.' } }
        ]
      },
      {
        title: 'Change calmly',
        body: [
          { word: ['SemVer', '3.2.1: a mistake was corrected in the last number, something new was added in the middle one, something **breaks** in the first one.'] },
          'You want to rename `color` to `kind`. Twelve teams use it. Never in one step:',
          { ordered: ['Version 3.4: both work. The old one gives a warning in development.', 'A codemod changes the code of the teams.', 'Count how many still use the old one.', 'Only when almost nobody does: version 4.0 without the old one.'] },
          { word: ['Codemod', 'It should also **report** what it could not change:'] },
          { play: { id: 'codemod', title: 'Try it: a small codemod', js: "const code = [\n  '<Button color=\"red\">Delete</Button>',\n  '<Button color=\"blue\">Save</Button>',\n  '<Button color={x}>?</Button>',\n  '<Icon color=\"red\" />',\n];\nconst names = { red: 'danger', blue: 'main' };\nconst byHand = [];\nconst done = code.map((line, i) => line.replace(/<Button color=(?:\"(\\w+)\"|\\{(.+?)\\})/, (all, word) => {\n  if (names[word]) return '<Button kind=\"' + names[word] + '\"';\n  byHand.push('line ' + (i + 1)); return all;\n}));\nconsole.log(done.join('\\n'));\nconsole.log('please look yourself:', byHand);", task: 'Why must `<Icon color>` stay as it is? A real codemod reads the code as a tree, for example with jscodeshift.' } },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'How do you notice whether the library is liked?', a: 'Count: how many buttons come from the library, how old are the versions, what is overwritten most often. The last one shows what is missing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Testing', body: [
        'Behaviour with Testing Library, accessibility with axe, and pictures of all variants in all themes (visual regression). The pictures find what no other test finds.'
      ] },
      { title: 'Finished or own?', body: [
        'With shadcn/ui one copies the source into your own project. This is a good beginning, but then there are twelve copies again. For many teams a package is better.'
      ] },
      { title: 'Several frameworks', body: [
        'The tokens work everywhere, since they are CSS. For components there are web components, or only shared CSS classes. Begin with the tokens.'
      ] },
      { title: 'Who may join in?', body: [
        'A small core team decides, and everybody may contribute. A clear way for this: propose, try it in one app, then move it into the library. Without it, the core team becomes a bottleneck.'
      ] }
    ],
    walk: [
      'One component with everything that has been said:',
      { code: { label: 'Field.jsx', lang: 'jsx', src: "import { useId } from 'react';\n\n// takes label, hint and error off the teams, together with their connections\nexport function Field({ label, hint, error, children }) {\n  const id = useId();\n  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;\n  return (\n    <div className=\"ds-field\">\n      <label htmlFor={id}>{label}</label>\n      {hint && <p id={`${id}-hint`} className=\"ds-hint\">{hint}</p>}\n      {children({ id, 'aria-describedby': described, 'aria-invalid': error ? true : undefined })}\n      {error && <p id={`${id}-error`} className=\"ds-error\">{error}</p>}\n    </div>\n  );\n}\n\nexport function Button({ kind, color, className = '', ...rest }) {\n  if (color !== undefined && process.env.NODE_ENV !== 'production') {\n    console.warn('Button: \"color\" is now called \"kind\". It will be removed in version 4.');\n  }\n  const old = { red: 'danger', blue: 'main' };                     // both names, for a while\n  const look = kind ?? old[color] ?? 'plain';\n  return <button type=\"button\" {...rest} className={`ds-button ds-${look} ${className}`.trim()} />;\n}" } },
      { code: { label: 'button.css', lang: 'css', src: "@layer tokens, parts;\n@layer tokens {\n  :root, [data-theme='light'] { --surface: #fff; --on-surface: #222; --action: #2456d6; --on-action: #fff; }\n  [data-theme='dark'] { --surface: #1b1e27; --on-surface: #eee; --action: #a9c1ff; --on-action: #10131c; }\n}\n@layer parts {\n  .ds-main { background: var(--ds-button, var(--action)); color: var(--on-action); }\n  .ds-button:focus-visible { outline: 3px solid var(--focus, currentColor); outline-offset: 2px; }\n}\n/* in the app, without a layer: always wins */\n.checkout .ds-button { border-radius: 0; }" } },
      'And in use:',
      { code: { label: 'In a team', lang: 'jsx', src: "function OrderForm({ error, onSubmit }) {\n  return (\n    <form onSubmit={onSubmit}>\n      <Field label=\"Email\" hint=\"We only use it for the order.\" error={error}>\n        {props => <input type=\"email\" {...props} />}\n      </Field>\n      <Button kind=\"main\" type=\"submit\">Order</Button>\n    </form>\n  );\n}" } }
    ],
    mistakes: [
      { wrong: 'One more property for each wish.', right: 'Cut into parts. What is between belongs to the team.' },
      { wrong: '`blue-600` in a component.', right: 'The purpose: `action`.' },
      { wrong: '`--button: var(--action)` at `:root`.', right: 'Put the detour into the component, otherwise nested themes break.' },
      { wrong: 'All components in one file.', right: 'One file per component, and `sideEffects` only for CSS.' },
      { wrong: 'A break, and the teams shall see how they manage.', right: 'Both names, codemod, count, then remove.' },
      { wrong: '`side="left"` and "Close" written into the component.', right: '`side="start"`, and texts from outside with a default.' }
    ],
    say: [
      'I treat the design system as a product for the teams. First I look at what they build again and again and get wrong. That is often the form field and not the button.',
      'I cut components into parts instead of giving them ever more switches. They pass on what they do not know and are safe by default. For difficult behaviour I take a headless library.',
      'Colours are named by their purpose. A theme is another set of values, and a test checks the contrast of all pairs. The CSS is in a layer, so that the teams have the last word.',
      'It is delivered with one file per component. I change something in steps: both names, a codemod, count, and only then the large version.'
    ],
    follow: [
      ['One team does not want to join in. What do you do?', 'Ask why. Often something is missing or gets in their way. This is the most valuable feedback. Forcing them only leads to copies.'],
      ['How do you handle a component that only one team needs?', 'It stays with the team. Only when two or three need it does it move into the library. Too early is worse than too late, because you can hardly take it back.'],
      ['Does it fit Server Components?', 'Most components are only HTML and CSS and need no `"use client"`. Put it only into the files that need state, so that a team can use the rest on the server.'],
      ['How large should the team be?', 'Two to four people for about a dozen teams, designers among them. More important than the size: a fixed time for questions, and a short way for contributions.'],
      ['How do you prepare a library for several languages?', 'Logical properties in the CSS, `start` and `end` in the props, texts through a provider, no fixed widths, arrow keys by direction. Pictures of all components in both directions at each change.'],
      ['What belongs in the documentation of a component?', 'How it looks, when to take it and when not, an example to copy, props from the types, and how the keyboard behaves.']
    ],
    quiz: [
      ['Why parts instead of switches?', 'Each switch multiplies the combinations. Parts can be put together freely.'],
      ['What should a colour be named after?', 'After its purpose.'],
      ['Why does a nested theme break with `--button: var(--action)` at the root?', 'It is worked out there and the result is inherited.'],
      ['What does `@layer` do here?', 'Styles of the app without a layer always win.'],
      ['What belongs in `sideEffects`?', 'The CSS files.'],
      ['In which order do you rename?', 'Both names, codemod, count, remove.'],
      ['In Arabic, which arrow key leads to the next tab?', 'The left one.']
    ],
    takeaways: [
      'The teams are the customers.',
      'Cut parts, not switches.',
      'Names say what something is for.',
      'One button costs one button.',
      'Break only what nobody uses.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 190', title: 'What rests on what',
        desc: 'Tokens at bottom, components, team parts; versions beside.',
        caption: 'The lower a layer, the more rests on it, and the more rarely it should change.',
        svg: `${B(60, 8, 240, 48, 'f-grey', 'pages of the teams', 'many, change daily')}${B(40, 70, 280, 48, 'f-blue', 'components', 'about 40, change weekly')}${B(20, 132, 320, 48, 'f-yellow', 'tokens and themes', 'a few dozen, change rarely')}`
      }
    ],
    steppers: [
      {
        id: 'tokens', viewBox: '0 0 360 130', title: 'From value to purpose',
        desc: 'Raw in button; name blue; purpose action; second theme.',
        svg: frames([[['#2456d6'], 'f-blue', 'The raw value in the button. In 300 places.'], [['#2456d6', 'blue-600'], 'f-blue', 'A name, but it only says what it looks like.'], [['#2456d6', 'action'], 'f-blue', 'The purpose: the colour of the main button.'], [['#1c7a45', 'action'], 'f-green', 'Another brand: only the value changes. The button knows nothing of it.']].map(([v, c, t]) => [t, `${v.length === 1 ? A('M124 60 H232') : A('M124 60 H134') + B(138, 40, 94, 40, 'f-yellow', v[1]) + A('M234 60 H246')}${B(6, 40, 114, 40, 'f-grey', v[0])}${B(v.length === 1 ? 236 : 250, 36, v.length === 1 ? 118 : 104, 48, c, 'Button')}`]))
      }
    ],
    demos: [
      {
        title: 'Another theme, the same card',
        intro: 'The components stay the same. Only a dozen values change.',
        markup: `<div class="demo-controls"><label>Theme <select class="th-s"><option value="0">blue, light</option><option value="1">blue, dark</option><option value="2">green, light</option></select></label><label><input type="checkbox" class="th-r"> one place uses the raw value</label></div><div class="demo-stage"><div class="th-c"><b>Pen</b><p>In stock</p><button type="button" class="th-a">Buy</button> <button type="button" class="th-b">Remember</button></div></div><p class="demo-readout th-o" aria-live="polite"></p>`,
        css: `.th-c{padding:16px;border-radius:10px;background:var(--tc-s);color:var(--tc-t);border:1px solid var(--tc-l)}.th-c button{border:0;border-radius:6px;padding:8px 14px}.th-a{background:var(--tc-a);color:var(--tc-o)}.th-b{background:var(--tc-b,transparent);color:var(--tc-t);outline:1px solid var(--tc-l)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), T = [['#ffffff', '#222222', '#c9ccd6', '#2456d6', '#ffffff'], ['#1b1e27', '#eeeeee', '#4a4f60', '#a9c1ff', '#10131c'], ['#ffffff', '#222222', '#c9ccd6', '#1c7a45', '#ffffff']];
          function draw() { const i = +$('.th-s').value, c = $('.th-c').style; ['s', 't', 'l', 'a', 'o'].forEach((k, n) => c.setProperty('--tc-' + k, T[i][n])); $('.th-r').checked ? c.setProperty('--tc-b', '#ffffff') : c.removeProperty('--tc-b'); G.put($('.th-o'), $('.th-r').checked && i === 1 ? 'The second button can no longer be read: white on light text.' : $('.th-r').checked ? 'Nothing can be seen of the mistake. Try the dark theme.' : 'Five values were exchanged, and no component.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'A single raw value is only noticed in the theme that nobody looked at.'
      },
      {
        title: 'When may the old name go?',
        intro: 'Twelve teams use the old property. Go week by week.',
        markup: `<div class="demo-controls"><button type="button" class="wn-n">Next week</button><label><input type="checkbox" class="wn-c" checked> there is a codemod</label><button type="button" class="wn-d">Remove the old name now</button><button type="button" class="wn-x">Begin again</button></div><div class="demo-stage"><p>Still on the old name: <b class="wn-t"></b> of 12 teams</p></div><p class="demo-readout wn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let w, t;
          const show = m => { G.put($('.wn-t'), t); G.put($('.wn-r'), m); }; const reset = () => { w = 0; t = 12; show('Week 0: version 3.4 knows both names.'); };
          $('.wn-n').addEventListener('click', () => { w++; t = Math.max(0, t - ($('.wn-c').checked ? 4 : 1)); show('Week ' + w + (t ? '.' : ': nobody uses the old name any more.')); });
          $('.wn-d').addEventListener('click', () => show(t ? 'Version 4.0: ' + t + (t === 1 ? ' team cannot' : ' teams cannot') + ' update. Some will stay on version 3 for a long time.' : 'Version 4.0: nobody notices anything. That is how it should be.')); $('.wn-x').addEventListener('click', reset); reset();
        },
        read: 'A good break is boring, because it no longer breaks anything.'
      }
    ],
    prereqs: [['component-api-design', 'how one component is cut'], ['custom-properties-tokens', 'variables in CSS'], ['tabs-compound-components', 'parts that know each other']],
    related: ['component-api-design', 'custom-properties-tokens', 'mfe-design-system-distribution', 'accessible-modal-component', 'web-components-production'],
    staff: [
      'Two large versions at most, with the number in the class name.',
      'One source for tokens, for code and drawing tool.',
      'Tokens and CSS as a package of their own, for teams without React.',
      'Take parts out again when only one team uses them.'
    ],
    sources: [
      ['W3C: CSS Custom Properties, when var() is resolved', 'https://www.w3.org/TR/css-variables-1/'],
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer'],
      ['webpack: Tree Shaking and sideEffects', 'https://webpack.js.org/guides/tree-shaking/'],
      ['WCAG 2.2: Understanding contrast', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'],
      ['Semantic Versioning', 'https://semver.org/'],
      ['React Aria', 'https://react-aria.adobe.com/'],
      ['React: use', 'https://react.dev/reference/react/use']
    ],
    portal: {
      good: ['Cut components into parts instead of adding switches, pass on unknown props, be safe by default (`type="button"`). Name colours by purpose, with pairs such as `action` and `on-action`, and test the contrast in every theme. `--button: var(--action)` at `:root` is worked out there, so nested themes break.', 'Packaging: one file per component, own names instead of `Card.Header = …`, `sideEffects: ["*.css"]`, React as a peer. CSS in `@layer`, so that the app always wins. Rename in steps: both names, a codemod that reports leftovers, count, then the major version.'],
      code: { lang: 'css', tags: ['design system', 'tokens', 'theming', 'layers'], src: "@layer tokens, parts;\n@layer tokens {\n  :root, [data-theme='light'] { --action: #2456d6; --on-action: #fff; }\n  [data-theme='dark'] { --action: #a9c1ff; --on-action: #10131c; }\n}\n@layer parts {\n  .ds-main {\n    background: var(--ds-button, var(--action));   /* worked out here: nested themes work */\n    color: var(--on-action);\n  }\n}\n.checkout .ds-button { border-radius: 0; }         /* no layer: the app always wins */" }
    }
  });
})();
