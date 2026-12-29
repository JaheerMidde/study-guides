(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('modern-colour', {
    schema: 3,
    id: 'modern-colour',
    track: 'styling',
    order: 4,
    level: 'Medium',
    title: 'Colour in modern CSS: oklch, color-mix, light-dark() and dark mode',
    concepts: ['styling', 'colour', 'dark mode', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can read an oklch colour, derive a scale and hover colours from one colour, and build a dark mode that does not flash.',
    ask: ['Should the theme follow the **system**, or may the person choose, or both?', 'Does the page come from a server that knows the choice?', 'Which browsers have to be supported?', 'Are there brand colours that are fixed?', 'Which contrast is demanded: AA or AAA?'],
    plain: '`#1f6feb`: is this light or dark? You cannot tell from the number. Newer CSS has colours that you can read and calculate with. This makes scales, hover colours and a dark mode much simpler.',
    start: {
      know: 'You know colours as `#rrggbb` and `rgb()`, and CSS variables.',
      need: 'We need only three new things: a notation (`oklch`), a function for mixing (`color-mix`) and one for light and dark (`light-dark`).'
    },
    words: [
      ['Lightness', 'The first number in oklch: 0 is black, 1 is white.'], ['Chroma', 'The second number: how strong the colour is. 0 is grey.'], ['Hue', 'The third number: which colour, as an angle from 0 to 360.'], ['oklch', 'A notation made of lightness, chroma and hue.'], ['HSL', 'An older notation in which the lightness misleads.'], ['`color-mix()`', 'Mixes two colours.'], ['`color-scheme`', 'Says which looks an element supports.'], ['`light-dark()`', 'Two values: one for light, one for dark.'], ['Contrast', 'The difference in brightness between text and background.'], ['Flash', 'For a moment the wrong theme is seen on loading.'],
      ['`contrast-color()`', 'The browser chooses black or white itself, whichever is easier to read on a colour.'],
      ['Colour space', 'The set of rules with which numbers become a colour.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Read the three numbers.', 'Build a scale from one colour.', 'Mix hover colours and borders.', 'Give each task two values, light and dark.', 'Respect the choice of the person, without a flash.', 'Measure the contrast, in both.'] }
    ],
    lesson: [
      {
        title: 'Three numbers that you can read',
        body: [
          { word: ['oklch', 'It is written `oklch(0.55 0.17 260)`. From left to right:'] },
          { word: ['Lightness', '0.55: about in the middle between black and white.'] },
          { word: ['Chroma', '0.17: quite strong. With 0 it would be grey, much more than 0.3 hardly occurs.'] },
          { word: ['Hue', '260: blue. About 30 is red, 90 yellow, 145 green, 260 blue, 330 pink.'] },
          { play: { id: 'read', title: 'Try it: change one number', height: 190, html: "<style>\n  div { padding: 12px; border-radius: 8px; margin: 6px 0; color: white; }\n  .a { background: oklch(0.55 0.17 260); }\n  .b { background: oklch(0.35 0.17 260); }\n  .c { background: oklch(0.55 0.05 260); }\n  .d { background: oklch(0.55 0.17 145); }\n</style>\n\n<div class=\"a\">the basis</div>\n<div class=\"b\">only darker</div>\n<div class=\"c\">only weaker</div>\n<div class=\"d\">only another hue</div>", task: 'Make a light, weak pink. Which three numbers do you need?' } },
          { word: ['HSL', 'It looks similar, but there the lightness is only calculated, not seen: yellow and blue at "50 %" are equally light on paper, but for the eye yellow is far lighter.'] },
          { think: { q: 'Why is this bad in practice?', a: 'White text is readable on the blue one and not on the yellow one, although both have "50 %". In oklch, equal numbers look equally light.' } }
        ]
      },
      {
        title: 'A scale from one colour',
        body: [
          'Design systems need each colour in several steps, from very light to very dark. In oklch you leave the hue as it is and change the lightness evenly:',
          { play: { id: 'scale', title: 'Try it: build a scale', height: 130, run: true, html: "<div id=\"row\"></div>\n<style>\n  #row { display: flex; }\n  #row div { flex: 1; height: 70px; display: grid; place-items: center; font-size: 12px; }\n</style>\n<script>\nconst hue = 260;\nconst steps = [[0.95, 0.03], [0.82, 0.09], [0.68, 0.15], [0.55, 0.17], [0.42, 0.14], [0.28, 0.08]];\nconst row = document.getElementById('row');\nsteps.forEach(([light, chroma], i) => {\n  const box = document.createElement('div');\n  box.style.background = `oklch(${light} ${chroma} ${hue})`;\n  box.style.color = light > 0.6 ? 'black' : 'white';\n  box.textContent = (i + 1) * 100;\n  row.append(box);\n});\n</script>", task: 'Change `hue` to 145 and then to 30. The recipe stays the same.' } },
          'At the ends take less chroma: a very light, strong blue does not exist on any screen. The browser then takes the nearest possible colour.',
          { think: { q: 'The brand colour is fixed as `#1f6feb`. Can you still use oklch?', a: 'Yes. The developer tools of the browser convert it. Then you put the brand colour in the scale at the step where its lightness fits, and build the others around it.' } }
        ]
      },
      {
        title: 'Mix instead of choosing',
        body: [
          { word: ['`color-mix()`', 'Hover, pressed, border, light background: you do not need five new colours for this. Mix them out of what you have:'] },
          { lines: { title: 'Derived colours', lang: 'css', rows: [
            ['--action: oklch(0.55 0.17 260);', 'The only one that you choose.'],
            ['--action-hover: color-mix(in oklab, var(--action), black 15%);', '15 percent black in it: darker.'],
            ['--action-soft: color-mix(in oklab, var(--action), white 85%);', 'Very light, for a background.'],
            ['--border: color-mix(in oklab, currentColor 25%, transparent);', 'A quarter of the text colour.']
          ] } },
          '`in oklab` says **how** it is mixed. In this space the steps look even to the eye. For mixing, take it as a rule.',
          { play: { id: 'mix', title: 'Try it: a button with derived colours', height: 110, html: "<style>\n  button { --action: oklch(0.55 0.17 260);\n    background: var(--action); color: white; border: 0; padding: 12px 18px; border-radius: 8px; margin: 4px; }\n  button:hover, button:focus-visible { background: color-mix(in oklab, var(--action), black 20%); }\n  .danger { --action: oklch(0.55 0.2 25); }\n</style>\n\n<button>Save</button> <button class=\"danger\">Delete</button>", task: 'The second button has its own hover colour without anybody having chosen one. Give a third one `--action` in green.' } },
          { think: { q: 'In the dark mode, should hover also be mixed with black?', a: 'Rather with the text colour, `var(--text)`: in light it makes it darker, in dark lighter. Then one rule is right for both.' } }
        ]
      },
      {
        title: 'Why does grey appear in the middle?',
        body: [
          'You mix blue and yellow, or draw a gradient between them, and in the middle there is a dirty grey. Nobody chose this grey. Where does it come from?',
          { word: ['Colour space', 'A set of rules: which numbers stand for a colour, and what lies **between** two colours. Another space means another way from one to the other.'] },
          'In sRGB the browser takes the middle of red, green and blue separately. Blue is `0 0 255`, yellow `255 255 0`. The middle is `128 128 128`, and that is grey.',
          { play: { id: 'middle', title: 'Try it: the middle between two colours', task: 'Calculate the way from red `[255, 0, 0]` to cyan `[0, 255, 255]`. What is in the middle?', js: "const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));\nconsole.log('in sRGB:');\nfor (const t of [0, 0.25, 0.5, 0.75, 1]) console.log(' ', mix([0, 0, 255], [255, 255, 0], t).join(' '));\n// in oklch: lightness, chroma and hue separately, the hue goes round the circle\nconst blue = [0.45, 0.31, 264], yellow = [0.97, 0.21, 110];\nconsole.log('in oklch:');\nfor (const t of [0, 0.25, 0.5, 0.75, 1]) console.log(' ', blue.map((v, i) => (v + (yellow[i] - v) * t).toFixed(i === 2 ? 0 : 2)).join(' '));" } },
          'In oklch the chroma stays high the whole way, and the hue walks round the circle over green. So the middle is a strong green. In oklab the way goes straight through, without a detour: the middle is weaker, but the lightness is even.',
          { table: { title: 'Which space for what?', head: ['For', 'Take'], rows: [
            ['darker, lighter, soft backgrounds', '`in oklab`. The hue should not wander.'],
            ['colourful gradients, for example for a map', '`in oklch`. The colours stay strong.'],
            ['compare with an old design', '`in srgb`, as formerly']
          ] } },
          { lines: { title: 'A gradient without grey', lang: 'css', rows: [
            ['.old { background: linear-gradient(to right, blue, yellow); }', 'Without a statement about the space, sRGB applies here: grey in the middle.'],
            ['.new { background: linear-gradient(in oklch to right, blue, yellow); }', '`in oklch` comes at the beginning. The way leads over green.']
          ] } },
          { think: { q: 'Why `in oklab` for `color-mix(…, black 15%)` and not `in oklch`?', a: 'Black has no hue. In oklab this does not matter. In oklch the browser has to ignore it, and with some mixtures the colour shifts unexpectedly.' } }
        ]
      },
      {
        title: 'Light and dark in one line',
        body: [
          { word: ['`color-scheme`', 'First tell the browser that your page can do both. Without this line nothing of what follows works:'] },
          { word: ['`light-dark()`', 'Then each task gets two values:'] },
          { lines: { title: 'theme.css', lang: 'css', rows: [
            [':root {', '`:root` is the `<html>` element. Variables that are set here are valid everywhere.'],
            ['  color-scheme: light dark;', 'The page can do both, and follows the setting of the system.'],
            ['  --surface: light-dark(white, oklch(0.2 0.02 260));', 'The background. The first value is for light, the second for dark.'],
            ['  --text:    light-dark(oklch(0.25 0.02 260), oklch(0.93 0.01 260));', 'The text: dark on light, and light on dark.'],
            ['  --action:  light-dark(oklch(0.5 0.17 260), oklch(0.8 0.1 260));', 'The colour for buttons. In the dark it is lighter and less strong.'],
            ['}', ''],
            [':root[data-theme="light"] { color-scheme: light; }', 'The person has chosen "light". This beats the system.'],
            [':root[data-theme="dark"]  { color-scheme: dark; }', 'And here "dark".']
          ] } },
          'The components know nothing about it. And if the person chooses for themselves, only `color-scheme` changes, in one single line.',
          { list: ['In the dark no pure black, but a very dark grey. Shadows cannot be seen there, so what lies on top gets a **lighter** surface.', 'Accent colours become lighter and weaker. A strong blue on black flickers.'] },
          { think: { q: 'Is dark mode simply "turning all colours round"?', a: 'No. Pictures would look like negatives, and strong colours would be far too strong. It is a second set of values, chosen on purpose.' } }
        ]
      },
      {
        title: 'Without a flash',
        body: [
          { word: ['Flash', 'The person has chosen "dark". On loading, the page is white for a moment and only then dark. In a dark room that is unpleasant.'] },
          { stepper: 'flash' },
          'The reason: the choice is in `localStorage`, and React reads it only after the first painting. The solution is a tiny script in the `<head>`, **before** the CSS and without `defer`:',
          { code: { label: 'in the head', lang: 'html', src: "<script>\n  try {\n    const theme = localStorage.getItem('theme');\n    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;\n  } catch {}\n</script>\n<link rel=\"stylesheet\" href=\"/theme.css\">" } },
          'And offer three possibilities: light, dark and **system**. With "system" you store nothing but delete the entry. Then the page also follows when the computer changes in the evening.',
          { demo: 0 },
          { think: { q: 'Otherwise one avoids scripts in the head that stop everything. Why is it right here?', a: 'It is only a few lines and has to run before the first painting. That is exactly what it is for.' } }
        ]
      },
      {
        title: 'Measure',
        body: [
          { word: ['Contrast', 'It is a number from 1 to 21. Normal text needs at least **4.5**, large text and the borders of inputs at least **3** (level AA).'] },
          'oklch helps with planning: if the lightness of text and background is far apart, about 0.45 or more, it usually fits. But this is a rule of thumb. The number has to be measured, in light **and** in dark.',
          { demo: 1 },
          'And never say something only with colour. "The red fields are wrong" is of no use to someone who cannot tell red from green. Add an icon or a text.',
          { think: { q: 'The brand demands a bright yellow button. How do you make it readable?', a: 'With dark text on it, in both themes. Yellow is always light, so white text on it never reaches 4.5.' } }
        ]
      },
      {
        title: 'Let the browser choose black or white',
        body: [
          'Users choose a colour for their calendar. Which text colour fits on it? You cannot test every colour beforehand.',
          { word: ['`contrast-color()`', '`contrast-color(var(--colour))` gives `black` or `white`, whichever has more contrast. In all current browsers since April 2026.'] },
          { lines: { title: 'Text on a colour that one does not know', lang: 'css', rows: [
            ['.event {', 'An entry in the calendar.'],
            ['  background: var(--colour);', 'Chosen by a person.'],
            ['  color: white;', 'For older browsers. They do not know the next line and skip it.'],
            ['  color: contrast-color(var(--colour));', 'Black or white, by calculation.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'pick', title: 'Try it: do the same by hand', task: 'Try `#2277d3`. Which one wins, and would you have chosen it?', js: "const channel = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;\nconst bright = hex => { const [r, g, b] = hex.match(/\\w\\w/g).map(h => channel(parseInt(h, 16))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };\nconst contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);\nfor (const colour of ['#ffd166', '#1b1f3b', '#2277d3']) {\n  const l = bright(colour), black = contrast(l, 0), white = contrast(l, 1);\n  console.log(colour, 'black', black.toFixed(1), 'white', white.toFixed(1), '->', black > white ? 'black' : 'white');\n}" } },
          'Look at the last line. Black wins by calculation, and yet most people find white easier to read there. The usual formula is not perfect for medium blue. So for colours **you** choose, decide by eye **and** by number. `contrast-color()` is for colours that you do not know.',
          'It only gives black or white, and no finely tuned dark blue. And it does not guarantee that the contrast is sufficient. For small text on a medium colour, both can be weak.',
          { think: { q: 'Can you do without contrast tests now?', a: 'No. The function takes the better of two. Whether the better one is good enough, only a measurement says.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Changing one number', body: [
        '`oklch(from var(--action) calc(l - 0.1) c h)` takes a colour apart and makes it a bit darker, with exactly the same hue. It is called relative colour. It has been in the large browsers since 2024.'
      ] },
      { title: 'Stronger colours', body: [
        'Many newer screens can show more colours than `#rrggbb` can name (P3). oklch can describe them. On older screens the browser takes the nearest one.'
      ] },
      { title: 'Pictures in dark mode', body: [
        'Slightly less brightness helps: `img { filter: brightness(0.9) }`. For logos with dark text provide a second version, with `<picture>` and `media="(prefers-color-scheme: dark)"`.'
      ] },
      { title: 'Forced colours', body: [
        'Windows has a mode in which the person chooses all colours, and yours are ignored. Do not hide borders and focus only with `box-shadow` then, because shadows disappear in it.'
      ] }
    ],
    walk: [
      'The whole colour system of a small shop, in one file:',
      { code: { label: 'theme.css', lang: 'css', src: ":root {\n  color-scheme: light dark;\n\n  /* 1. raw values: one hue, several steps */\n  --blue-300: oklch(0.82 0.09 260);\n  --blue-600: oklch(0.5 0.17 260);\n  --grey-50:  oklch(0.98 0.003 260);\n  --grey-900: oklch(0.22 0.02 260);\n  --grey-950: oklch(0.17 0.02 260);\n\n  /* 2. tasks: light, dark */\n  --surface:   light-dark(white, var(--grey-950));\n  --raised:    light-dark(white, var(--grey-900));         /* lies on top: lighter in the dark */\n  --text:      light-dark(var(--grey-900), var(--grey-50));\n  --action:    light-dark(var(--blue-600), var(--blue-300));\n  --on-action: light-dark(white, var(--grey-950));\n\n  /* 3. derived: right in both */\n  --action-hover: color-mix(in oklab, var(--action), var(--text) 15%);\n  --border:       color-mix(in oklab, var(--text) 25%, transparent);\n}\n:root[data-theme=\"light\"] { color-scheme: light; }\n:root[data-theme=\"dark\"]  { color-scheme: dark; }\n\nbody    { background: var(--surface); color: var(--text); }\n.card   { background: var(--raised); border: 1px solid var(--border); }\n.button { background: var(--action); color: var(--on-action); }\n.button:hover { background: var(--action-hover); }" } },
      { lines: { title: 'The important lines', lang: 'css', rows: [
        ['color-scheme: light dark;', 'Without it, always the first value is taken.'],
        ['--raised', 'In the light a shadow shows what lies on top, in the dark the lighter surface.'],
        ['--on-action', 'White on dark blue, almost black on light blue.'],
        ['var(--text) 15%', 'Mixing with the text colour is right in both.']
      ] } },
      { code: { label: 'theme.js', lang: 'js', src: "export function setTheme(choice) {            // 'light', 'dark' or 'system'\n  if (choice === 'system') {\n    localStorage.removeItem('theme');\n    delete document.documentElement.dataset.theme;\n  } else {\n    localStorage.setItem('theme', choice);\n    document.documentElement.dataset.theme = choice;\n  }\n}" } }
    ],
    mistakes: [
      { wrong: '"Dark mode means turning the colours round."', right: 'A second set of values: lighter accents, no pure black.' },
      { wrong: '`light-dark()` without `color-scheme`.', right: 'First `color-scheme: light dark`.' },
      { wrong: 'Setting the theme in `useEffect`.', right: 'In a small script in the head, before the first painting.' },
      { wrong: 'Storing "dark" because the system is dark just now.', right: 'Store only a real choice.' },
      { wrong: '"oklch guarantees the contrast."', right: 'It helps with planning. It still has to be measured.' },
      { wrong: 'A gradient from blue to yellow without naming a colour space.', right: 'In the middle there is grey. Write `linear-gradient(in oklch, …)` or `in oklab`.' }
    ],
    say: [
      'In HSL, yellow and blue have the same lightness, although one shines and the other is dark. In oklch the number matches the eye.',
      'I build a scale with one hue and fixed steps of lightness. Hover and borders I mix from it.',
      '`color-scheme` decides, `light-dark` takes the right value, and the components know nothing of it.',
      'The own choice is set in the head before the first painting, so nothing flashes.'
    ],
    follow: [
      ['What if the page comes from a server?', 'Then store the choice in a cookie. The server can write `data-theme` into the HTML at once, and you do not even need the script.'],
      ['How do you test for the flash?', 'Slow the network down in the developer tools, reload, and look at the recorded pictures. Or a test that checks the background before the scripts have run.'],
      ['What about older browsers?', 'Write a normal colour in front of it: `color: #1f5fbf; color: oklch(…)`. Anyone who does not know the second line keeps the first one.'],
      ['How do you check that the contrast stays right?', 'A test goes through all pairs of text and surface, in both themes, and fails below 4.5.'],
      ['Why does a gradient become grey in the middle, and what do you do?', 'In sRGB red, green and blue are averaged separately, and opposite colours give grey. I name another space, such as `in oklch`.'],
      ['What does `contrast-color()` do?', 'It gives black or white, whichever contrasts more with a colour. Good for colours chosen by users. It does not promise that the contrast is enough.']
    ],
    quiz: [
      ['What are the three numbers in oklch?', 'Lightness, chroma, hue.'],
      ['How do you build a scale?', 'Same hue, even steps of lightness, less chroma at the ends.'],
      ['What does `color-mix(in oklab, var(--action), black 15%)` give?', 'A slightly darker action colour.'],
      ['What does light-dark() need?', '`color-scheme: light dark`.'],
      ['How do you prevent the flash?', 'A small script in the head, before the CSS.'],
      ['Which contrast does normal text need?', '4.5 to 1.'],
      ['Which two values can `contrast-color()` return?', '`black` or `white`.']
    ],
    takeaways: [
      'oklch: lightness, chroma, hue.',
      'Choose one colour, mix the rest.',
      '`color-scheme` first, then `light-dark()`.',
      'Set the choice before the first painting.',
      'Measure the contrast in both.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 160', title: 'How to read an oklch colour',
        desc: 'oklch(0.55 0.17 260): lightness from black to white, chroma from grey to strong, hue as an angle.',
        caption: 'You change exactly one property without touching the other two.',
        svg: `${T(180, 26, 'oklch( 0.55  0.17  260 )', 'd-bold d-mid')}${[['0.55', 'lightness', 'black to white'], ['0.17', 'chroma', 'grey to strong'], ['260', 'hue', 'which colour']].map(([a, b, c], i) => A(`M${124 + i * 56} 36 L${62 + i * 118} 66`) + B(6 + i * 118, 70, 112, 50, ['f-grey', 'f-yellow', 'f-blue'][i], b, c) + T(62 + i * 118, 144, a, 'd-dim d-small d-mid')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'flash', viewBox: '0 0 360 170', title: 'Where the flash comes from',
        desc: 'With useEffect: HTML, painted light, script, painted dark. With script in the head: HTML, choice, painted dark.',
        svg: frames([[1, 'The HTML arrives. In both cases nothing is known about the choice yet.'], [2, 'At the top the browser paints: light. At the bottom the small script in the head runs first.'], [3, 'At the top React only starts now. At the bottom it is painted dark right away.'], [4, 'At the top it switches to dark. That was the flash. At the bottom nobody noticed anything.']].map(([n, t]) => [t, `${T(6, 18, 'in an effect', 'd-dim d-small')}${[['HTML', 'f-blue'], ['light!', 'f-red'], ['React', 'f-blue'], ['dark', 'f-green']].slice(0, n).map(([s, c], i) => B(6 + i * 88, 26, 82, 42, c, s)).join('')}${T(6, 98, 'in the head', 'd-dim d-small')}${[['HTML', 'f-blue'], ['script', 'f-yellow'], ['dark', 'f-green']].slice(0, n).map(([s, c], i) => B(6 + i * 88, 106, 82, 42, c, s)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Light, dark, system',
        intro: 'What does the person see?',
        markup: `<div class="demo-controls"><label>Choice on the page <select class="lds-c"><option value="0">system (nothing stored)</option><option value="1">light</option><option value="2">dark</option></select></label><label>The computer is <select class="lds-s"><option value="1">light</option><option value="2">dark</option></select></label></div><div class="demo-stage"><p>stored: <b class="lds-t"></b></p><p>seen: <b class="lds-o"></b></p></div><p class="demo-readout lds-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['', 'light', 'dark'];
          function draw() { const c = +$('.lds-c').value, s = +$('.lds-s').value; G.put($('.lds-t'), c ? N[c] : 'nothing'); G.put($('.lds-o'), N[c || s]); G.put($('.lds-r'), c ? 'The choice of the person wins, whatever the computer says.' : 'If the computer switches in the evening, the page switches with it.'); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'If one stored "dark" with "system", the page would never become light again.'
      },
      {
        title: 'Lightness and contrast',
        intro: 'Set the lightness of text and background (grey, without chroma).',
        markup: `<div class="demo-controls"><label>Text <input type="range" class="lc-t" min="0" max="100" value="60"></label><label>Background <input type="range" class="lc-b" min="0" max="100" value="100"></label></div><div class="demo-stage"><p class="lc-s">This is a sentence to read.</p><b class="lc-o"></b></div><p class="demo-readout lc-r" aria-live="polite"></p>`,
        css: '.lc-s { padding: 12px; border-radius: 8px; border: 1px solid var(--line); }',
        js(root, G) {
          const $ = s => root.querySelector(s); const Y = l => l ** 3;
          function draw() { const t = $('.lc-t').value / 100, b = $('.lc-b').value / 100, hi = Math.max(Y(t), Y(b)), lo = Math.min(Y(t), Y(b)), c = (hi + 0.05) / (lo + 0.05); $('.lc-s').style.color = 'oklch(' + t + ' 0 0)'; $('.lc-s').style.background = 'oklch(' + b + ' 0 0)'; G.put($('.lc-o'), 'Contrast ' + c.toFixed(1)); G.put($('.lc-r'), 'Lightness ' + t.toFixed(2) + ' on ' + b.toFixed(2) + ', difference ' + Math.abs(t - b).toFixed(2) + '. ' + (c >= 4.5 ? 'Enough for normal text.' : c >= 3 ? 'Only enough for large text.' : 'Too little.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'For grey you can calculate the contrast directly from the lightness. With colours it is only nearly right.'
      }
    ],
    prereqs: [['css-basics', 'colours and the cascade'], ['accessibility-basics', 'why contrast matters']],
    related: ['custom-properties-tokens', 'styling-approaches', 'accessibility-basics', 'css-animation', 'hydration-mismatch-production'],
    staff: [
      'Brand colour and button colour are two pots.',
      'A script makes the scale, a person looks at it.',
      'Strong P3 colours only as an extra.',
      'Both looks belong to "done".'
    ],
    sources: [
      ['MDN: `oklch()`', 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch'],
      ['MDN: `color-mix()`', 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix'],
      ['MDN: `light-dark()`', 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark'],
      ['MDN: The `color-scheme` property', 'https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme'],
      ['W3C: the CSS colour module, level 4', 'https://www.w3.org/TR/css-color-4/'],
      ['WCAG 2.2: contrast (minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html']
    ],
    portal: {
      good: ['`oklch(L C H)`: how light, how strong, which hue. Scale: same H, even steps of L, small C at the ends. HSL 50 % is far lighter for yellow than for blue. Hover and borders with `color-mix(in oklab, …)`.', '`color-scheme: light dark` first, then `light-dark(a, b)` per task; `data-theme` only sets `color-scheme`. Blocking script in the head against the flash; "system" = delete the stored value. Measure text 4.5, controls 3, in both looks; accents lighter in the dark.'],
      code: { lang: 'css', tags: ['css', 'dark mode'], src: ":root {\n  color-scheme: light dark;                                          /* without it, always the first value */\n  --blue-300: oklch(0.82 0.09 260);  --blue-600: oklch(0.5 0.17 260);  /* same hue, two lightnesses */\n\n  --surface:   light-dark(white, oklch(0.17 0.02 260));\n  --text:      light-dark(oklch(0.22 0.02 260), oklch(0.98 0.003 260));\n  --action:    light-dark(var(--blue-600), var(--blue-300));          /* lighter in the dark */\n  --on-action: light-dark(white, oklch(0.17 0.02 260));\n\n  --action-hover: color-mix(in oklab, var(--action), var(--text) 15%);\n  --border:       color-mix(in oklab, var(--text) 25%, transparent);\n}\n:root[data-theme=\"light\"] { color-scheme: light; }\n:root[data-theme=\"dark\"]  { color-scheme: dark; }\n\n/* in the head, before the stylesheet, blocking on purpose:\n   try { const t = localStorage.getItem('theme');\n         if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch {} */" }
    }
  });
})();
