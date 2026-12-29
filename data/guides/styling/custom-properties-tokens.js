(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-properties-tokens', {
    schema: 3,
    id: 'custom-properties-tokens',
    track: 'styling',
    order: 1,
    level: 'Medium',
    title: 'CSS custom properties, @property and design tokens',
    concepts: ['styling', 'css variables', 'design tokens', 'theming'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a dark mode and several brands with CSS variables, and explain how design tokens are divided into layers.',
    ask: ['**How many** brands and themes are there, today and in two years?', 'Can a **part** of the page be dark while the rest is light?', 'Do an app or the emails need the same values too?', 'Who decides about a colour, and where do they write it down?', 'Which browsers have to be supported?'],
    plain: 'The colour `#1f6feb` stands in 140 places in your CSS. Now the designers want another blue, and a dark mode as well. How do you build it so that such a change touches only one place?',
    start: {
      know: 'You know selectors, the cascade, and that some properties are inherited, such as `color`.',
      need: 'The questions above are for a design round: you ask them before you build. The tool for all of it is the CSS variable. The more important thing, though, is **how you name it**.'
    },
    words: [
      ['Custom property', 'A CSS variable: `--name: value`.'], ['var()', 'Reads the variable.'], ['Inheritance', 'Children get the value from their parents.'], ['Design token', 'A design decision with a name, for example a colour or a distance.'], ['Primitive', 'The raw value: which blue there is.'], ['Semantic', 'What it is for: colour for actions.'], ['Component token', 'A setting for one single component.'], ['Theme', 'A set of values for the same names.'], ['Fallback', 'What is taken if the variable is missing.'], ['@property', 'Gives a variable a type.'], ['`color-scheme`', 'Tells the browser whether something is light or dark.'], ['Contrast', 'How clearly text stands out from its background.'],
      ['Invalid value', 'A value that does not fit the property. With a variable this is noticed only late.']
    ],
    big: [
      { figure: 'layers' },
      { ordered: ['Collect the raw values.', 'Give the tasks names.', 'Components know only tasks.', 'A theme fills the same names differently.', 'Avoid the trap at `:root`.', 'Keep one source for everything, and check it.'] }
    ],
    lesson: [
      {
        title: 'What a CSS variable can do',
        body: [
          { word: ['Custom property', 'Its name begins with two hyphens. You write it like a normal property.'] },
          { word: ['var()', 'With this you read it, wherever a value is allowed.'] },
          { play: { id: 'first', title: 'Try it: one variable, two places', height: 170, html: "<style>\n  :root { --main: seagreen; }\n  button { background: var(--main); color: white; border: 0; padding: 10px 16px; border-radius: 8px; }\n  a { color: var(--main); }\n  .sale { --main: crimson; }\n</style>\n\n<p><button>Buy</button> <a href=\"#\">More</a></p>\n<div class=\"sale\">\n  <p><button>Buy</button> <a href=\"#\">More</a></p>\n</div>", task: 'Change `seagreen` once. Then give `.sale` a colour of your own. How many rules did you have to touch?' } },
          { word: ['Inheritance', 'The value applies to the element on which it stands, and to **everything inside it**. That is why the second pair has another colour, without a new rule for buttons.'] },
          'This is the great difference from a variable in Sass: a Sass variable is replaced while building and is then gone. A CSS variable lives in the browser and may be different at each place.',
          { think: { q: 'Can JavaScript change a CSS variable?', a: 'Yes: `element.style.setProperty(\'--main\', \'purple\')`. Everything that uses it follows at once.' } }
        ]
      },
      {
        title: 'Three layers of names',
        body: [
          { word: ['Design token', 'If you call the variable `--blue`, you have a problem in the dark mode: there "blue" is suddenly a light one, or for another brand it is green. So separate **what it is** from **what it is for**.'] },
          { word: ['Primitive', 'Layer 1: the raw values. Here `--blue-600` is allowed. Nobody but layer 2 may use them.'] },
          { word: ['Semantic', 'Layer 2: the tasks. `--color-action`, `--color-text`, `--color-surface`. Components use only these.'] },
          { word: ['Component token', 'Layer 3, only where needed: a setting for a single component, such as `--button-background`.'] },
          { lines: { title: 'tokens.css', lang: 'css', rows: [
            [':root {', 'The top element. What stands here is inherited by the whole page.'],
            ['  --blue-600: #1f5fbf;', 'What it **is**.'],
            ['  --blue-300: #9cc3ff;', 'A second raw value, the lighter blue for dark areas.'],
            ['  --color-action: var(--blue-600);', 'What it is **for**.'],
            ['  --color-surface: white;', 'The task "background". Components use this name.'],
            ['}', 'The end of `:root`.'],
            ['.button { background: var(--color-action); }', 'The component knows only the task.']
          ] } },
          { think: { q: 'A colleague writes `.button { background: var(--blue-600) }`. It looks the same. What is wrong?', a: 'In the dark mode this button stays dark blue, because it has bypassed the layer that is exchanged.' } }
        ]
      },
      {
        title: 'A theme is one block',
        body: [
          { word: ['Theme', 'For the dark mode you do not write any new rules for components. You fill the **same names** with other values:'] },
          { play: { id: 'theme', title: 'Try it: light, dark, and both on one page', height: 260, html: "<style>\n  :root {\n    --blue-600: #1f5fbf; --blue-300: #9cc3ff;\n    color-scheme: light;\n    --color-surface: white; --color-text: #1b1f24; --color-action: var(--blue-600); --color-on-action: white;\n  }\n  [data-theme=\"dark\"] {\n    color-scheme: dark;\n    --color-surface: #14181f; --color-text: #e8ebf0; --color-action: var(--blue-300); --color-on-action: #10141a;\n  }\n  .card { background: var(--color-surface); color: var(--color-text); padding: 14px; border-radius: 10px; margin: 8px 0; border: 1px solid #8886; }\n  .card button { background: var(--color-action); color: var(--color-on-action); border: 0; padding: 8px 14px; border-radius: 8px; }\n</style>\n\n<div class=\"card\">Light <button>Buy</button> <input placeholder=\"Name\"></div>\n<div class=\"card\" data-theme=\"dark\">Dark <button>Buy</button> <input placeholder=\"Name\"></div>", task: 'Delete the line `color-scheme: dark`. What changes in the lower input?' } },
          { word: ['`color-scheme`', 'With this the browser also draws its own things in dark: input fields, scroll bars, date pickers.'] },
          'The attribute may stand on `<html>` for the whole page or on a single section. A second brand works in the same way: `[data-brand="b"] { … }`.',
          { think: { q: 'Why is `--color-on-action` needed in addition?', a: 'It is the text colour on the action colour. In the dark mode the button is light, and white text on it could no longer be read.' } }
        ]
      },
      {
        title: 'The trap at :root',
        body: [
          'This is the question with which interviewers like to test whether someone has really used it:',
          { code: { label: 'does not work as one hopes', lang: 'css', src: ":root {\n  --color-action: blue;\n  --button-background: var(--color-action);   /* calculated HERE: blue */\n}\n.sale { --color-action: red; }\n.button { background: var(--button-background); }   /* stays blue in .sale */" } },
          'A `var()` is resolved on the element **on which the line stands**. At `:root`, `--color-action` is blue. What the children inherit is the finished value "blue", and no longer the reference.',
          { stepper: 'trap' },
          { word: ['Fallback', 'The solution: do not set the component token at `:root`. Read it in the component, with the task as the replacement:'] },
          { code: { label: 'works', lang: 'css', src: ".button { background: var(--button-background, var(--color-action)); }" } },
          'Now everything is resolved on the button itself. And anyone who wants to change just one button sets `--button-background` there.',
          { think: { q: '`color: var(--size, black)`, and `--size` is `12px`. Is the text black?', a: 'No. The fallback helps only if the variable is **missing**. Here it exists, but does not fit. Then the inherited value applies, as if the line were `unset`.' } }
        ]
      },
      {
        title: 'What if the value makes no sense?',
        body: [
          'With an ordinary mistake the browser throws the line away while reading, and an earlier line still counts. With a variable this does **not** work. Why? While reading, the browser does not know yet what will be in it.',
          { code: { label: 'a protection that does not protect', lang: 'css', src: ".price {\n  color: black;              /* meant as a safety net */\n  color: var(--accent);      /* --accent is \"12px\" */\n}" } },
          'When it turns out that `12px` is no colour, the first line has long been forgotten. The second one was read correctly and has won. What does the browser do now?',
          { word: ['Invalid value', '"Invalid at computed-value time". The property then behaves as if **nothing** had been written: inherited properties take the value of the parent, others their initial value.'] },
          { table: { title: 'What is the result?', head: ['Property', 'Inherited?', 'Result'], rows: [
            ['`color`, `font-size`', 'yes', 'as with the parent'],
            ['`background`, `width`, `margin`', 'no', 'initial value: transparent, `auto`, 0']
          ] } },
          { play: { id: 'invalid', title: 'Try it: three cases, one look', task: 'Which box has a border, and why? Then define `--accent: red` for all.', html: "<style>\n  main { color: seagreen; }\n  .a { --accent: 12px; color: red; color: var(--accent); }\n  .b { background: gold; background: var(--missing); }\n  .c { border: 2px solid var(--missing, hotpink); }\n</style>\n<main>\n  <p class=\"a\">a: \"red\" was not kept, the colour is inherited</p>\n  <p class=\"b\">b: gold was not kept either</p>\n  <p class=\"c\">c: the fallback inside var() works</p>\n</main>" } },
          'From this follow three rules. The safety net belongs **into** the `var()`: `var(--accent, black)`. But it only helps if the variable is **missing**, not if there is nonsense in it. And anyone who wants protection against nonsense takes `@property` with a type.',
          'An empty value is a trap too. `--gap: ;` is valid and means "nothing". The fallback does not apply then. To really "delete" a variable, write `--gap: initial`.',
          { think: { q: 'In the developer tools the line is not crossed out, and yet it has no effect. What do you look at?', a: 'The computed value of the variable, for example in the "Computed" tab. There you see that it is empty or has a value of the wrong kind.' } }
        ]
      },
      {
        title: 'Give it a type',
        body: [
          { word: ['@property', 'For the browser a variable is only text. So it cannot be animated. With a type it can:'] },
          { play: { id: 'typed', title: 'Try it: animate a variable', height: 130, html: "<style>\n  @property --filled {\n    syntax: \"<percentage>\";\n    inherits: false;\n    initial-value: 0%;\n  }\n  .bar { height: 26px; border-radius: 8px; border: 1px solid #888;\n         background: linear-gradient(to right, seagreen var(--filled), transparent var(--filled));\n         transition: --filled 600ms; }\n  .box:hover .bar, .box:focus-within .bar { --filled: 80%; }\n</style>\n\n<div class=\"box\"><p><button>Move here or press Tab</button></p><div class=\"bar\"></div></div>", task: 'Delete the whole `@property` block. What happens to the movement?' } },
          'All three lines must be there, otherwise the browser ignores the block. You need it only for a few variables: those that you want to animate, or that should be protected from wrong values.',
          { think: { q: 'Why not `@media (min-width: var(--tablet))`?', a: 'That does not work. The conditions of media queries do not belong to any element, so there is nothing there from which you could read a variable. Write a fixed number.' } }
        ]
      },
      {
        title: 'One source, and a check',
        body: [
          'If an app and emails need the same colours, CSS alone is not enough. Then the values stand in **one** file, often JSON, and a small program writes the CSS, the file for the app and so on.',
          { word: ['Contrast', 'And the program checks: is text on its background readable in **each** theme? At least 4.5 to 1 for normal text.'] },
          { play: { id: 'contrast', title: 'Try it: calculate the contrast', js: "function light(hex) {\n  const parts = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)\n    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));\n  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];\n}\nfunction contrast(a, b) {\n  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);\n  return (hi + 0.05) / (lo + 0.05);\n}\n\nconst pairs = {\n  'light: white on blue-600': ['#ffffff', '#1f5fbf'],\n  'dark: white on blue-300': ['#ffffff', '#9cc3ff'],\n  'dark: black on blue-300': ['#10141a', '#9cc3ff'],\n};\nfor (const [name, [a, b]] of Object.entries(pairs)) {\n  const c = contrast(a, b);\n  console.log(c.toFixed(1), c >= 4.5 ? 'ok ' : 'TOO WEAK', name);\n}", task: 'Which pair shows why `--color-on-action` is needed?' } },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'The designers want to delete a token. How do you find out whether it is still used?', a: 'Search the code for `var(--name`. A check in the build can do this always: unknown and unused names are reported.' } }
        ]
      }
    ],
    deeper: [
      { title: 'White flash on loading', body: [
        'If the choice "dark" is in `localStorage`, it is known only when JavaScript runs. So put a tiny script in the `<head>`, before the CSS, that sets `data-theme`. Then the first picture is already right.'
      ] },
      { title: 'light-dark()', body: [
        '`--color-surface: light-dark(white, #14181f)` chooses by itself according to `color-scheme`. Handy for exactly two themes. With several brands, blocks with an attribute remain clearer.'
      ] },
      { title: 'Into an old project', body: [
        'First count which colours occur how often. Usually ten of them make up most of it. Give these names, replace them page by page, and forbid new fixed values with a lint rule.'
      ] },
      { title: 'How many tokens?', body: [
        'As few as possible. If two always change together, they are one. If nobody can explain the difference between two, delete one.'
      ] }
    ],
    walk: [
      'A small complete system with two themes and one component:',
      { code: { label: 'tokens.css', lang: 'css', src: "/* 1. what it is: only used below */\n:root {\n  --blue-600: #1f5fbf;\n  --blue-300: #9cc3ff;\n  --grey-950: #14181f;\n  --grey-50:  #f6f7f9;\n}\n\n/* 2. what it is for: light */\n:root {\n  color-scheme: light;\n  --color-surface: white;\n  --color-text: var(--grey-950);\n  --color-action: var(--blue-600);\n  --color-on-action: white;\n}\n\n/* the same names: dark, on html or on one section */\n[data-theme=\"dark\"] {\n  color-scheme: dark;\n  --color-surface: var(--grey-950);\n  --color-text: var(--grey-50);\n  --color-action: var(--blue-300);\n  --color-on-action: var(--grey-950);\n}" } },
      { code: { label: 'button.css', lang: 'css', src: ".button {\n  background: var(--button-background, var(--color-action));\n  color: var(--button-text, var(--color-on-action));\n  border: 0;\n  border-radius: 8px;\n  padding: 0.6rem 1rem;\n}\n\n/* one single exception */\n.danger-zone .button {\n  --button-background: #b3261e;\n  --button-text: white;\n}" } },
      { lines: { title: 'The important lines', lang: 'css', rows: [
        ['--color-text: var(--grey-950)', 'Layer 2 points to layer 1.'],
        ['[data-theme="dark"] { … }', 'Exactly the same names. If one is missing, the light value stays.'],
        ['var(--button-background, var(--color-action))', 'The setting, otherwise the task. Resolved on the button.'],
        ['.danger-zone .button { --button-background: … }', 'An exception without a new rule for `background`.']
      ] } },
      { code: { label: 'theme.js', lang: 'js', src: "const saved = localStorage.getItem('theme');\nconst wanted = saved ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');\ndocument.documentElement.dataset.theme = wanted;\n\nexport function setTheme(theme) {\n  document.documentElement.dataset.theme = theme;\n  localStorage.setItem('theme', theme);\n}" } },
      'The first three lines belong in the `<head>`. If someone has not chosen anything, the setting of the computer applies.'
    ],
    mistakes: [
      { wrong: '`.button { background: var(--blue-600) }`', right: '`background: var(--color-action)`' },
      { wrong: 'A task called `--green`.', right: '`--color-success`. In another brand it may be blue.' },
      { wrong: '`:root { --button-background: var(--color-action) }`', right: 'In the component, as a fallback in `var()`.' },
      { wrong: 'Hoping that the fallback catches a wrong value.', right: 'It helps only if the variable is missing.' },
      { wrong: 'Dark mode without `color-scheme`.', right: 'With it, otherwise inputs and scroll bars stay light.' },
      { wrong: 'A safety line above a line with `var()`.', right: 'It is forgotten. Write the fallback into the `var(--x, …)`.' }
    ],
    say: [
      'I separate what a colour is from what it is for. Components know only the task.',
      'A theme is one block that fills the same names differently. So I can also put it on a single section.',
      'I watch on which element a variable is resolved, because below only the finished value arrives.',
      'The values are in one file, and the build checks names and contrast before it writes the CSS.'
    ],
    follow: [
      ['Is it slow to have many variables?', 'Not noticeably. It can cost something if you change a variable at the very top many times per second, because everything below is calculated again. For animations set it as far down as possible.'],
      ['Attribute or class for the theme?', 'Both work. With an attribute it is clear that there is only one theme at a time: `data-theme="dark"`.'],
      ['How do you use a token in a canvas or a chart?', 'Read it: `getComputedStyle(element).getPropertyValue(\'--color-action\')`. And read it again when the theme changes, because the canvas does not notice.'],
      ['What about Sass?', 'It goes well together: Sass for what is fixed while building, CSS variables for everything that may change in the browser.'],
      ['What happens if a variable contains a wrong value?', 'The browser notices it only when calculating. Then the property behaves as if nothing were there: inherited or initial value. An earlier line does not come back.']
    ],
    quiz: [
      ['To what does a CSS variable apply?', 'To the element on which it stands, and to everything inside it.'],
      ['Which three layers are there?', 'Raw value, task, component.'],
      ['Which layer do components use?', 'The tasks.'],
      ['What is a dark theme?', 'A block with the same names and other values.'],
      ['Where is `var()` resolved?', 'On the element on which the line stands.'],
      ['What does @property make possible?', 'A type, and with it animations.'],
      ['`color: red; color: var(--x)`, and `--x` is `12px`. Which colour?', 'The inherited one. `red` was already replaced while reading.']
    ],
    takeaways: [
      'Name what it is for, not what it is.',
      'Components know only tasks.',
      'A theme is one block with the same names.',
      'Component tokens do not belong at `:root`.',
      'Check the contrast in every theme.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 200', title: 'Three layers',
        desc: 'Raw values blue-600 and blue-300. The task, the colour for actions, points to one of them. The button uses only the task.',
        caption: 'For the dark mode only the arrow in the middle is moved.',
        svg: `${T(4, 38, 'what it is', 'd-dim d-small')}${B(96, 10, 124, 44, 'f-blue', 'blue-600')}${B(230, 10, 124, 44, 'f-blue', 'blue-300')}${A('M190 78 L164 58')}${T(4, 106, 'what it is for', 'd-dim d-small')}${B(130, 80, 190, 44, 'f-yellow', 'color-action')}${A('M225 150 V128')}${T(4, 178, 'where', 'd-dim d-small')}${B(96, 154, 78, 40, 'f-green', 'link')}${B(186, 154, 78, 40, 'f-green', 'button')}${B(276, 154, 78, 40, 'f-green', 'tab')}`
      }
    ],
    steppers: [
      {
        id: 'trap', viewBox: '0 0 360 200', title: 'Resolved at the wrong place',
        desc: 'At root the action colour is blue, and the button background is resolved to blue. In sale the action colour is red, but the button gets the finished blue.',
        svg: frames([[1, 'At :root the action colour is blue.'], [2, 'In the same place button-background is resolved. Its value is now "blue".'], [3, 'In .sale the action colour becomes red. The finished "blue" is only passed through.'], [4, 'The button reads button-background and stays blue. Nobody expected that.']].map(([n, t]) => [t, `${T(4, 34, ':root', 'd-dim d-small')}${B(60, 8, 140, 46, 'f-blue', 'color-action', 'blue')}${n > 1 ? B(210, 8, 146, 46, 'f-blue', 'button-back…', 'blue, finished') : ''}${T(4, 100, '.sale', 'd-dim d-small')}${n > 2 ? B(60, 74, 140, 46, 'f-red', 'color-action', 'red') + B(210, 74, 146, 46, 'f-blue d-dash', 'button-back…', 'inherited: blue') + A('M283 54 V70') : ''}${T(4, 166, '.button', 'd-dim d-small')}${n > 3 ? B(210, 140, 146, 46, 'f-blue', 'stays blue') + A('M283 120 V136') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which layer?',
        intro: 'Where does this name belong?',
        markup: `<div class="demo-stage"><code class="wl-q"></code></div><div class="demo-controls"><button type="button" data-a="0">What it is</button><button type="button" data-a="1">What it is for</button><button type="button" data-a="2">One component</button><button type="button" class="wl-n">Next</button></div><p class="demo-readout wl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['what it is', 'what it is for', 'one component']; const Q = [['--green-500', 0, 'A raw value. No component should use it directly.'], ['--color-error', 1, 'It says the task. In another brand it may be orange.'], ['--card-padding', 2, 'Only the card knows it.'], ['--space-4', 0, 'A step on a scale of distances: a raw value.'], ['--color-border', 1, 'For lines, whatever they look like today.']]; let at = 0;
          function draw() { G.put($('.wl-q'), Q[at][0]); G.put($('.wl-r'), 'Name ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wl-r'), (+b.dataset.a === a ? 'Right. ' : 'I would say: ' + N[a] + '. ') + w); });
          $('.wl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A test: could the value be completely different tomorrow, and the name would still be right? Then it is a task.'
      },
      {
        title: 'Change the blue',
        intro: 'The designers want another blue. How many places do you touch?',
        markup: `<div class="demo-controls"><label>In the code there is <select class="cb-s"><option value="0">the number of the colour, everywhere</option><option value="1">--blue-600 in all components</option><option value="2">only tasks in the components</option></select></label><label>Wish <select class="cb-w"><option value="0">a slightly different blue</option><option value="1">a dark mode</option><option value="2">a brand in green</option></select></label></div><div class="demo-stage"><b class="cb-o"></b></div><p class="demo-readout cb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = +$('.cb-s').value, w = +$('.cb-w').value; const D = [['140 places', '140 places', '140 places'], ['1 place', '140 places', '140 places'], ['1 place', '1 block', '1 block']]; const R = [['Search and replace, and hope that none is forgotten.', 'Each place needs a second rule.', 'Each place needs a second rule.'], ['For this one variable is enough.', 'A dark "blue-600" that is light? The name would be a lie.', 'A "blue-600" that is green. Nobody understands this any more.'], ['One raw value.', 'The same names, other values.', 'The same names, other values.']]; G.put($('.cb-o'), D[s][w]); G.put($('.cb-r'), R[s][w]); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'With one single theme, the second layer looks unnecessary. It pays off at the second one.'
      }
    ],
    prereqs: [['css-basics', 'selectors, cascade and inheritance'], ['specificity', 'which rule wins'], ['modern-colour', 'colours and light-dark()']],
    related: ['modern-colour', 'styling-approaches', 'container-queries', 'specificity', 'css-animation'],
    staff: [
      'Rename tokens like an API.',
      'Decide which side is the source.',
      'Let a script check every pair.',
      'Set fast-changing values low down.'
    ],
    sources: [
      ['MDN: Using CSS custom properties', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties'],
      ['MDN: @property', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@property'],
      ['W3C: CSS Custom Properties for Cascading Variables', 'https://www.w3.org/TR/css-variables-1/'],
      ['MDN: The `color-scheme` property', 'https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme'],
      ['Design Tokens Community Group: first stable version', 'https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/'],
      ['WCAG 2.2: contrast (minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html']
    ],
    portal: {
      good: ['Three layers: raw (--blue-600), task (--color-action), component (var(--button-background, var(--color-action))). Components read only tasks; a theme or brand is one block with the same names, also on a single section; add color-scheme.', 'var() is resolved on the element where the line stands, then the finished value is inherited: never :root { --button-background: var(--color-action) }. Fallback only if missing; a value that does not fit gives the inherited/initial value. @property needs syntax, inherits, initial-value.'],
      code: { lang: 'css', tags: ['css', 'theming'], src: ":root { --blue-600: #1f5fbf; --blue-300: #9cc3ff; --grey-950: #14181f; }                          /* what it is */\n\n:root               { color-scheme: light; --color-surface: white;           --color-action: var(--blue-600); --color-on-action: white; }   /* what it is for */\n[data-theme=\"dark\"] { color-scheme: dark;  --color-surface: var(--grey-950); --color-action: var(--blue-300); --color-on-action: var(--grey-950); }   /* html or one section */\n\n.button { background: var(--button-background, var(--color-action)); color: var(--color-on-action); }   /* resolved here */\n\n/* trap: at :root this is resolved once, light, and inherited finished */\n/* :root { --button-background: var(--color-action); } */\n\n@property --filled { syntax: \"<percentage>\"; inherits: false; initial-value: 0%; }   /* all three, or it is ignored */\n.bar { background: linear-gradient(to right, var(--color-action) var(--filled), transparent var(--filled)); transition: --filled 400ms; }\n\n/* from JavaScript */\n/* bar.style.setProperty('--filled', '40%'); */" }
    }
  });
})();
