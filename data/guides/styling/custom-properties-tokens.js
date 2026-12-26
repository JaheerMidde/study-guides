(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: three nested boxes (page, section, button), which one is asked, the question, the answer, a note.
  const fr = (at, q, a, k, note) => `${[['html', 'spruce-700'], ['section, dark', 'spruce-300'], ['button', 'nothing of its own']].map(([n, v], i) => `<rect class="${at === i ? ye : gr}" x="${12 + i * 16}" y="${12 + i * 46}" width="${300 - i * 32}" height="${158 - i * 62}" rx="8"/>${T(24 + i * 16, 32 + i * 46, n, 'd-bold')}${T(288 - i * 16, 32 + i * 46, v, S + ' d-end')}`).join('')}${T(336, 24, 'the question', S)}${B(336, 32, 372, 42, gr, [q, M])}${T(336, 98, 'the answer', S)}${B(336, 106, 372, 42, k, [a, M])}${T(12, 198, note)}`;

  registerGuide('custom-properties-tokens', {
    schema: 2,
    id: 'custom-properties-tokens', track: 'styling', order: 1, level: 'Medium',
    title: 'CSS custom properties, @property and design tokens',
    concepts: ['styling', 'css variables', 'design tokens', 'theming'],
    verified: '2026-12-26',
    goal: 'The workshop Holm builds sledges, and its website is green. Now the children\'s brand Pip is added, in yellow, and at night both should be dark. In the old CSS, the green stands in 61 places. By the end of this guide you will be able to build three small layers of names, so that a new brand is one block of four lines. You will also know the one trap in which nearly everybody gets caught, and what `@property` is good for.',
    question: ['Our site is getting a second brand and a dark mode. How would you build this with CSS custom properties and design tokens?'],
    ask: [
      '**How many** brands and themes are there, today and in two years?',
      'Can a **part** of the page be dark while the rest is light?',
      'Do an app or the emails need the same values too?',
      'Who decides about a colour, and where do they write it down?',
      'Which browsers have to be supported?'
    ],
    plain: 'They want to know whether you only put colours into variables, or whether you separate two things: what a colour **is**, and what it is **for**. Whoever separates them can add a brand without touching a single button.',
    expects: [
      'The difference from Sass: the browser still knows the variable while the page is running.',
      'The layers: raw value, job, component.',
      'That components never use a raw value.',
      'A theme as a block that only fills the same names differently.',
      'That a value is worked out **where it is written**, and then inherited.',
      '`@property` with its three parts, and a real reason for it.',
      'A check for contrast and for forgotten names.'
    ],
    words: [
      ['Custom property', 'A property of your own with two dashes: `--space: 8px`.'],
      ['var()', 'Reads it: `var(--space, 8px)`. The second part is the fallback.'],
      ['Inheritance', 'Children get the value from their parent.'],
      ['Cascade', 'The rules for which of several values wins.'],
      ['Sass variable', 'Replaced while building. The browser never sees it.'],
      ['Token', 'A design decision with a name.'],
      ['Primitive', 'The raw value: `--paint-spruce-700`.'],
      ['Semantic', 'The job: `--color-action`.'],
      ['Component token', 'A place to turn one component: `--button-paint`.'],
      ['Theme', 'Other values for the same names.'],
      ['Computed value', 'What stands on an element after everything has been worked out.'],
      ['@property', 'Gives a custom property a type, a start value and a rule for inheriting.'],
      ['`color-scheme`', 'Tells the browser whether its own parts should be light or dark.'],
      ['Contrast', 'How well text stands out. 4.5 is the lower limit for normal text.']
    ],
    prereqs: [
      ['css-basics', 'selectors, cascade and inheritance'],
      ['specificity', 'which rule wins'],
      ['modern-colour', 'colours and light-dark()']
    ],
    analogy: {
      title: 'the paint pots and the notes on the shelf',
      paras: [
        'In Holm\'s workshop there is a shelf with paint. On the pots it says what is inside: "Spruce 700". Rosalie, who does the design, has stuck notes on the edge of the shelf: "for handles", "for the frame". Whoever paints a handle looks for the **note** and takes the pot that stands above it. They do not have to know which green it is.',
        'If the children\'s sledges come along, Rosalie puts up a second shelf with **the same notes** and other pots. Nobody in the workshop has to learn anything new. But if somebody has written "Spruce 700" on the plan for the handle, the children\'s sledge gets a green one, and nobody notices until it is dry.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 190', title: 'Three layers, one direction',
        desc: 'On the left the paint: spruce-700, spruce-300, amber-800, amber-300. In the middle the jobs: surface, text, action, on-action. On the right the parts: button, card, link. Arrows from the parts to the jobs, and from the jobs to the paint. A crossed out dashed line from the part directly to the paint.',
        caption: 'A part asks for a job. A job points to a pot. **Never** a part to a pot.',
        svg: `${[['paint: what it is', ['spruce-700', 'spruce-300', 'amber-800'], gr], ['job: what it is for', ['surface', 'action', 'on-action'], ok], ['part: who needs it', ['button', 'card', 'link'], bl]].map(([t, l, f], i) => T(12 + i * 252, 24, t, 'd-bold') + l.map((s, k) => B(12 + i * 252, 38 + k * 48, 190, 38, f, [s, M])).join('')).join('')}${A('M512 104 H458')}${A('M260 104 H206')}${T(485, 94, 'asks', S + ' d-mid')}${T(233, 94, 'points', S + ' d-mid')}`
      },
      {
        id: 'four', viewBox: '0 0 720 214', title: 'The same four names, filled four times',
        desc: 'Table. Rows surface, text, action, on-action. Columns Holm light: paper, ink, spruce-700, white. Holm dark: night, paper, spruce-300, ink. Pip light: paper, ink, amber-800, white. Pip dark: night, paper, amber-300, ink.',
        caption: 'Light and dark do not only swap. In the dark, the action needs the **pale** pot, or one cannot read it.',
        svg: `${['Holm, light', 'Holm, dark', 'Pip, light', 'Pip, dark'].map((s, i) => T(192 + i * 144, 24, s, 'd-bold d-mid')).join('')}${[['surface', ['paper', 'night', 'paper', 'night']], ['text', ['ink', 'paper', 'ink', 'paper']], ['action', ['spruce-700', 'spruce-300', 'amber-800', 'amber-300']], ['on-action', ['white', 'ink', 'white', 'ink']]].map(([n, l], j) => T(12, 60 + j * 44, n, M) + l.map((s, i) => B(124 + i * 144, 38 + j * 44, 136, 36, j === 2 ? ye : gr, [s, M])).join('')).join('')}`
      },
      {
        id: 'trap', viewBox: '0 0 720 226', title: 'The trap: worked out at the top, arrives finished',
        desc: 'On the left, button-paint is written on root: there it is worked out as spruce-700 and inherited as a finished value, also into the dark section. The button is dark green on dark. On the right, it is written on the button: there action is already spruce-300.',
        caption: 'What is inherited is the **finished colour**, not the sentence "whatever action is just now".',
        svg: `${[['written on :root', 'worked out here: spruce-700', 'action is spruce-300 here', 'gets: spruce-700', bad, 0], ['written on .button', 'nothing', 'action is spruce-300 here', 'worked out here: spruce-300', ok, 366]].map(([t, a, b, c, f, x]) => `${T(12 + x, 22, t, M)}${B(12 + x, 34, 330, 44, gr, ['root', 'd-bold'], [a, S])}${A(`M${177 + x} 80 V96`)}${B(12 + x, 100, 330, 44, gr, ['dark section', 'd-bold'], [b, S])}${A(`M${177 + x} 146 V162`)}${B(12 + x, 166, 330, 44, f, ['button', 'd-bold'], [c, 'd-small'])}`).join('')}<path class="d-line d-dash" d="M359 14 V216"/>`
      },
      {
        id: 'broken', viewBox: '0 0 720 200', title: 'Nothing there, or nonsense there',
        desc: 'Two rows. First: var of nobody, with fallback: nobody is not set, the fallback is used. Second: x is 20px, used as a background: x is there, so no fallback. 20px is no colour, so the declaration falls away, and the background becomes transparent, not the earlier rule.',
        caption: 'With an ordinary typing error, the rule before it would win. With `var()`, the browser has already thrown that rule away.',
        svg: `${[['var(--nobody, grey)', 'is not set', 'the fallback: grey', ok], ['--x: 20px;  var(--x, grey)', 'is set, but no colour', 'transparent, not grey', bad]].map(([a, b, c, f], j) => B(12, 20 + j * 86, 250, 52, gr, [a, M]) + A(`M266 ${46 + j * 86} H292`) + B(298, 20 + j * 86, 180, 52, ye, [b, 'd-small']) + A(`M482 ${46 + j * 86} H508`) + B(514, 20 + j * 86, 194, 52, f, [c, 'd-small'])).join('')}${T(12, 184, 'A fallback is a net for forgetting, not for mistakes.', S)}`
      },
      {
        id: 'typed', viewBox: '0 0 720 200', title: 'Why @property can move something',
        desc: 'Two rows with five bars each for the time from 0 to 400 milliseconds. Without a type, all five are full: it jumps at once. With the type percentage: 0, 25, 50, 75, 100 percent.',
        caption: 'Without a type, the value is only text for the browser. What lies halfway between two texts? So a transition does not even begin, and in `@keyframes` it flips in the middle.',
        svg: `${[['no type', [1, 1, 1, 1, 1], bad], ['&lt;percentage&gt;', [0, .25, .5, .75, 1], ok]].map(([n, l, f], j) => T(12, 46 + j * 74, n, M) + l.map((v, i) => `<rect class="${gr}" x="${134 + i * 116}" y="${24 + j * 74}" width="104" height="34" rx="6"/>` + (v ? `<rect class="${f}" x="${134 + i * 116}" y="${24 + j * 74}" width="${104 * v}" height="34" rx="6"/>` : '')).join('')).join('')}${['0 ms', '100', '200', '300', '400 ms'].map((s, i) => T(186 + i * 116, 160, s, S + ' d-mid')).join('')}${T(12, 188, '--snow goes from 0% to 100%', S)}`
      }
    ],
    steppers: [{
      id: 'ask', viewBox: '0 0 720 210', title: 'Where does the button get its colour from?',
      desc: 'Seven frames. The button in a dark section asks for button-paint. The button has none, neither has the section or html. So the fallback counts: color-action. The nearest one with an answer is the section: spruce-300. This points to the paint a7d8bd. The button is painted.',
      svg: `<g class="step-frame" data-caption="Step 1: a button sits in a dark section. Its rule asks for --button-paint and falls back on the action.">${fr(2, 'background-color: ?', 'not yet known', no, 'Three boxes in one another. Each may have its own answers.')}</g>
        <g class="step-frame" data-caption="Step 2: first it asks for the special value. Neither the button nor anybody above has one.">${fr(2, '--button-paint?', 'nobody has set it', gr, 'This is a place where somebody could turn it from outside.')}</g>
        <g class="step-frame" data-caption="Step 3: so the fallback counts, and this is another question.">${fr(2, '--color-action?', 'the button has none of its own', gr, 'So it looks at what it has inherited from its parent.')}</g>
        <g class="step-frame" data-caption="Step 4: the parent is the dark section, and this has an answer.">${fr(1, '--color-action?', 'var(--paint-spruce-300)', ok, 'The nearest one wins. The green of the whole page is not asked any more.')}</g>
        <g class="step-frame" data-caption="Step 5: the answer is itself a pointer, to a pot. The pots stand right at the top.">${fr(0, '--paint-spruce-300?', '#a7d8bd', ok, 'The pots are the same everywhere. So they stand only once.')}</g>
        <g class="step-frame" data-caption="Step 6: now the button has a real colour. This is its computed value.">${fr(2, 'background-color: ?', '#a7d8bd', ok, 'The button knows nothing of dark or of Holm.')}</g>
        <g class="step-frame" data-caption="Step 7: the section loses data-theme. The browser asks everything again, without any JavaScript.">${fr(0, '--color-action?', 'var(--paint-spruce-700)', ye, 'A Sass variable could not do that. It has long been replaced.')}</g>`
    }],
    bigPicture: [
      'A CSS variable by itself solves nothing. If the button says `background: var(--spruce-700)`, then for Pip we are standing in front of the same 61 places as before. Only now they have nicer names.',
      { figure: 'layers' },
      'What helps is the layer in between. The button says "I am an **action**". Which pot belongs to it is decided in one place for each brand and each theme. In the interview, draw these three columns first. Everything else follows from them.'
    ],
    stepsIntro: [
      'Four files: the decisions as JSON, a small script that checks them and makes CSS out of them, the parts, and the tests.'
    ],
    steps: [
      {
        title: 'collect the pots',
        body: [
          'Search the old CSS for all colours, by hex value and also by name, because somewhere there is always a `white` and an `rgba(0,0,0,.1)`. You will find three greys that nobody can tell apart. Put what is left into **raw values** with a plain name: `spruce-700`, not `primary`. The name says what is in the pot, so it stays true.',
          'For distances, corners and shadows the same. Eight steps for distances are enough for nearly everything. If somebody needs 13 pixels, it is mostly the 12 that was meant.'
        ]
      },
      {
        title: 'give the jobs a name',
        body: [
          'Now the notes on the shelf: `surface`, `text`, `action`, and `on-action` for what stands **on** the action. Do not call it `green-button`. For Pip it is yellow.',
          { figure: 'four' },
          'Begin with few. A new job is created only when two places would really have to differ. A list of four hundred names helps nobody, because nobody finds the right one.'
        ]
      },
      {
        title: 'let the parts know only jobs',
        body: [
          '`.button { background-color: var(--color-action) }`. In the files of the components, there must be no pot and no hex value. This can be checked by a lint rule, and it should be.',
          { stepper: 'ask' },
          'If one place wants to be different, you give the part a **screw**: `var(--button-paint, var(--color-action))`. If nobody turns it, everything is as before.'
        ]
      },
      {
        title: 'fill the same names again for each theme',
        body: [
          'A theme is a block: `[data-theme="dark"]` with the same names. It works on `html` and also on a **single section**, because the values are inherited from there. That is why we take an attribute, and not only the media query for the system setting.',
          'Do not forget `color-scheme: dark`. Without it, scroll bars and form fields stay bright white. And the choice of theme has to be on the page **before** the first painting, otherwise it flashes white.'
        ]
      },
      {
        title: 'step round the trap',
        body: [
          'Now somebody tidies up and writes all the component tokens to the top too: `:root { --button-paint: var(--color-action) }`. Everything looks right. Only in the dark section, the button is dark green on nearly black.',
          { figure: 'trap' },
          'The reason: `var()` is worked out on the element where the line **stands**. Below, the finished colour arrives. So: what points to a job has to stand on the component, or in the same block as the theme. We tested both, and it is exactly like this.',
          { figure: 'broken' }
        ]
      },
      {
        title: 'give a type to the few that need one',
        body: [
          '`@property` needs three parts: `syntax`, `inherits` and `initial-value`. If one is missing, the browser silently ignores the whole block. Only with the syntax `*` may the start value be left out.',
          { figure: 'typed' },
          'It is worth it in two cases. You want to **move** something, like the snow in the progress bar. Or you want to **protect** something: if a typed value is nonsense, the start value counts, or the inherited one. For all the others, leave it.',
          'It has been in all large browsers since July 2024. If an older one does not know it, the bar jumps instead of gliding. That is bearable.'
        ]
      },
      {
        title: 'keep one source, and check it',
        body: [
          'The decisions stand in `tokens.json`. The script makes the CSS from it, and tomorrow perhaps a file for the app. Before that, it asks three questions: does each theme have **the same names**? Does each job point to a pot that **exists**? Can one **read** each pair, with at least 4.5?',
          'If not, the build stops, with a sentence that one understands: "pip light: on-action on action has only 1.5". So Rosalie hears it on the same morning, and not from a customer in January.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Where does it belong?' },
      { table: { title: 'Three layers and who may touch them', head: ['Layer', 'Example', 'Changed when', 'Used by'], rows: [['paint', '`--paint-spruce-700: #1f5a3c`', 'the brand gets a new green', 'only the jobs'], ['job', '`--color-action: var(--paint-…)`', 'a brand or a theme is added', 'all components'], ['part', '`var(--button-paint, …)`', 'one place wants to be different', 'this one component'], ['typed', '`@property --snow`', 'something has to glide', 'this one component']] } },
      { h3: 'What does a new brand cost now?' },
      'Count it out in the interview, it is the best argument. **Before**: 61 places with green, in 19 files. For Pip each of them would get a second rule, for the dark mode a third and a fourth, and with every new component it starts again. **Now**: two pots and eight lines in `tokens.json`. No component file is opened. Rosalie can do it alone, and the check says at once whether one can read it.',
      'And say honestly what it costs. There is one more layer between the button and its colour, so in the dev tools one has to follow two pointers until one sees the hex value. Newcomers have to learn ten names. And somebody has to say no when the eleventh is asked for without a reason. For a page with one brand and no dark mode, the pots alone are enough. The jobs can still come when they are needed.',
      { h3: 'How to search when a colour is wrong' },
      'Three looks are enough. First the element in the dev tools: which **job** does it ask for? If a pot or a hex value stands there, that is already the bug. Then the job: on which element was it set last? Mostly it is the wrong block, or the attribute is missing. Then the pot: does it exist at all? A typing error in a name gives no message. The colour is simply gone, and one searches for an hour. That is exactly why the script asks this question before every build. And if everything seems right and it is still wrong, think of the trap: was the value worked out further up?',
      { h3: 'Sass or custom property?' },
      'They do not exclude each other. Sass works **before** the page is delivered, so it is good for loops and for media queries, because `@media (min-width: var(--x))` does not work. Custom properties work **in** the page, so they are good for everything that changes there. For themes, only the second one counts.',
      { callout: { kind: 'staff', paras: ['In the interview, tell the trap without being asked: "One thing I always look at is **where** a variable is worked out." It shows in one sentence that you have really built a theme and have not only read about it.'] } }
    ],
    staffIntro: 'With two brands, tokens are a CSS question. With six teams, they are an agreement, and agreements need care.',
    staffPoints: [
      { title: 'A token name is a public interface', body: [
        'If forty components read `--color-action`, you can no longer simply rename it. So treat it like an API: add the new name, let the old one point to it, warn with a lint rule, count the places that are left, and only then remove it. Write into the list of changes what a theme author has to do. And be mean with new names, because each of them has to be filled in **each** theme, for years.'
      ] },
      { title: 'One source, but whose?', body: [
        'Sooner or later the values stand in the design tool **and** in the code, and they differ. Decide once which side counts. I prefer the repository: there one sees who changed what and why, and the check runs. The design tool then takes the values from there. Since October 2025 there has been a first stable format for such files from the Design Tokens Community Group. Whoever begins today should take it instead of inventing a form of their own, as we did here for the short example.'
      ] },
      { title: 'Check what no human checks', body: [
        'Four looks, three pairs: already twelve contrasts. With a third brand eighteen. Nobody clicks through that before each release. A script does it in milliseconds, and it also finds forgotten names. What it does not see is taste, and text on pictures. For that, make one page on which every component stands in every look, and take pictures of it automatically.'
      ] },
      { title: 'Themes at runtime are not free', body: [
        'If a variable changes on `html`, the browser has to look at the style of all elements that could read it. With one change per click that does not matter. But whoever sets a variable on `:root` at each movement of the mouse will notice it. Set such values as low down as possible, on the element that needs them, and with `inherits: false` if nobody below needs them. We did not measure this here, because it depends on your page: look in the Performance panel.'
      ] }
    ],
    walks: [
      { label: 'tokens.json: the decisions', lang: 'json',
        code: `{
  "paint": {
    "spruce-300": "#a7d8bd", "spruce-700": "#1f5a3c", "amber-300": "#f3cf5b", "amber-800": "#6f4e00",
    "paper": "#fbfaf7", "ink": "#1c2430", "night": "#121820", "white": "#ffffff"
  },
  "job": {
    "holm": {
      "light": { "surface": "paper", "text": "ink",   "action": "spruce-700", "on-action": "white" },
      "dark":  { "surface": "night", "text": "paper", "action": "spruce-300", "on-action": "ink" }
    },
    "pip": {
      "light": { "surface": "paper", "text": "ink",   "action": "amber-800", "on-action": "white" },
      "dark":  { "surface": "night", "text": "paper", "action": "amber-300", "on-action": "ink" }
    }
  },
  "pairs": [["text", "surface"], ["on-action", "action"], ["action", "surface"]]
}`,
        notes: [
          '`paint` are the pots. Only here are there hex values.',
          '`job` are the notes: brand, theme, and always the same four names.',
          '`pairs` says what stands on what. From this, the script knows which contrasts it has to work out.'
        ] },
      { label: 'build.js: check, then write', lang: 'js',
        code: `// tokens.json -> tokens.css, with three questions asked before anything is written.
import { readFileSync, writeFileSync } from 'node:fs';

const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function check({ paint, job, pairs }) {
  const problems = [], themes = Object.entries(job).flatMap(([brand, modes]) => Object.entries(modes).map(([mode, jobs]) => [\`\${brand} \${mode}\`, jobs]));
  const names = Object.keys(themes[0][1]);
  for (const [theme, jobs] of themes) {
    for (const name of names) if (!(name in jobs)) problems.push(\`\${theme}: "\${name}" is missing\`);                         // 1. the same names everywhere
    for (const [name, pot] of Object.entries(jobs)) if (!(pot in paint)) problems.push(\`\${theme}: "\${name}" points to "\${pot}", there is no such paint\`);   // 2. no raw values
    for (const [front, back] of pairs) {                                                                                       // 3. can one read it?
      const [f, b] = [paint[jobs[front]], paint[jobs[back]]]; if (!f || !b) continue;
      const ratio = contrast(f, b); if (ratio < 4.5) problems.push(\`\${theme}: \${front} on \${back} has only \${ratio.toFixed(1)}\`);
    }
  }
  return problems;
}

export function toCss({ paint, job }) {
  const block = (selector, lines) => \`\${selector} {\\n\${lines.map(l => \`  \${l};\\n\`).join('')}}\\n\`;
  const jobs = list => Object.entries(list).map(([name, pot]) => \`--color-\${name}: var(--paint-\${pot})\`);
  let css = block(':root', Object.entries(paint).map(([name, hex]) => \`--paint-\${name}: \${hex}\`));
  Object.entries(job).forEach(([brand, { light, dark }], i) => {
    const here = \`[data-brand="\${brand}"]\`;
    css += block(i ? here : \`:root, \${here}\`, ['color-scheme: light', ...jobs(light)]);
    css += block(i ? \`\${here}[data-theme="dark"], \${here} [data-theme="dark"]\` : '[data-theme="dark"]', ['color-scheme: dark', ...jobs(dark)]);
  });
  return css;
}

if (process.argv[1]?.endsWith('build.js')) {
  const tokens = JSON.parse(readFileSync(new URL('tokens.json', import.meta.url))), problems = check(tokens);
  if (problems.length) { console.error(problems.join('\\n')); process.exit(1); }
  writeFileSync(new URL('tokens.css', import.meta.url), toCss(tokens));
  console.log('tokens.css written,', toCss(tokens).split('\\n').filter(l => l.includes('--')).length, 'lines with tokens, no problems');
}`,
        notes: [
          'It printed: `tokens.css written, 24 lines with tokens, no problems`.',
          '`contrast` follows the formula of WCAG 2. White on black gives 21.',
          'The first brand also stands on `:root`, so a page without any attributes looks right.',
          'For Pip in the dark there are two selectors: the attribute on the same element, or further inside.'
        ] },
      { label: 'parts.css: the components', lang: 'css',
        code: `/* The parts know only jobs, no colours. */
body    { background: var(--color-surface); color: var(--color-text); }
.button { background-color: var(--button-paint, var(--color-action)); color: var(--color-on-action); }
.card   { background-color: var(--color-surface); color: var(--color-text); }

/* A typed property: the browser knows that it is a length, and can move it. */
@property --snow { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
.meter  { background: linear-gradient(to right, var(--color-action) var(--snow), transparent var(--snow)); transition: --snow 400ms; }
@media (prefers-reduced-motion: reduce) { .meter { transition: none; } }`,
        notes: [
          'No colour stands here. This file does not change when a brand is added.',
          '`--button-paint` is set nowhere. It is only an offer.',
          'The snow only glides for people who have not asked for less movement.'
        ] },
      { label: 'tokens.test.js: seven checks', lang: 'js',
        code: `import { readFileSync } from 'node:fs';
import { transform } from 'lightningcss';
import { beforeEach, expect, test } from 'vitest';
import { check, contrast, toCss } from './build.js';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8'), tokens = JSON.parse(read('tokens.json'));
const page = (html, css = '') => { document.head.innerHTML = \`<style>\${toCss(tokens)}\${read('parts.css')}\${css}</style>\`; document.body.innerHTML = html; };
const paint = id => getComputedStyle(document.getElementById(id)).backgroundColor;
const rgb = name => { const h = tokens.paint[name]; return \`rgb(\${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ')})\`; };
beforeEach(() => { document.documentElement.removeAttribute('data-theme'); });

test('our own tokens have no problems, and white on black is 21', () => { expect(check(tokens)).toEqual([]); expect(contrast('#ffffff', '#000000')).toBeCloseTo(21); });
test('the check finds a missing job, a wrong pot and a pale pair', () => {
  const t = structuredClone(tokens); delete t.job.pip.dark.text; t.job.holm.dark.action = 'spruse-300'; t.job.pip.light.action = 'amber-300';
  expect(check(t)).toEqual(['holm dark: "action" points to "spruse-300", there is no such paint', 'pip light: on-action on action has only 1.5', 'pip light: action on surface has only 1.4', 'pip dark: "text" is missing']);
});
test('one button, four looks', () => {
  page('<b class="button" id="a"></b><i data-theme="dark"><b class="button" id="b"></b></i><div data-brand="pip"><b class="button" id="c"></b><i data-theme="dark"><b class="button" id="d"></b></i></div>');
  expect(['a', 'b', 'c', 'd'].map(paint)).toEqual(['spruce-700', 'spruce-300', 'amber-800', 'amber-300'].map(rgb));
});
test('the trap: a value that is worked out at the top arrives finished at the bottom', () => {
  const html = '<i data-theme="dark"><b class="button" id="a"></b></i>';
  page(html, ':root { --button-paint: var(--color-action); }'); expect(paint('a')).toBe(rgb('spruce-700'));      // light, in the dark
  page(html, '.button { --button-paint: var(--color-action); }'); expect(paint('a')).toBe(rgb('spruce-300'));    // right
});
test('the fallback helps only if nothing is there, not if nonsense is there', () => {
  page('<b id="a"></b><b id="b"></b>', '#a { background-color: var(--nobody, rgb(1, 2, 3)); } #b { --x: 20px; background-color: rgb(9, 9, 9); background-color: var(--x, rgb(1, 2, 3)); }');
  expect(paint('a')).toBe('rgb(1, 2, 3)'); expect(paint('b')).toBe('rgba(0, 0, 0, 0)');                          // not 9, 9, 9 either
});
test('JavaScript can change it while the page is running', () => {
  page('<b class="button" id="a"></b>'); document.getElementById('a').style.setProperty('--button-paint', 'rgb(4, 5, 6)'); expect(paint('a')).toBe('rgb(4, 5, 6)');
});
test('a parser understands both files, and @property keeps its three parts', () => {
  expect(() => transform({ filename: 't.css', code: Buffer.from(toCss(tokens)) })).not.toThrow();
  expect(transform({ filename: 'p.css', code: Buffer.from(read('parts.css')), minify: true }).code.toString()).toContain('@property --snow{syntax:"<percentage>";inherits:false;initial-value:0%}');
});`,
        notes: [
          'All seven passed, with jsdom 31.3 and Lightning CSS 1.33.',
          'jsdom works out variables and inheritance, but paints nothing. So we have not seen how the snow glides, nor the look in a real browser.',
          'The fourth test holds the trap fast. If somebody "tidies up" later, it turns red.'
        ] }
    ],
    demos: [
      {
        title: 'Two brands, two themes, one component',
        intro: 'Switch the brand and the theme of the page. The card on the right can be dark by itself. The CSS of the button never changes.',
        markup: `<div class="demo-controls"><label>Brand <select class="tk-brand"><option value="holm">Holm</option><option value="pip">Pip</option></select></label><label><input type="checkbox" class="tk-dark"> page in dark</label><label><input type="checkbox" class="tk-card" checked> right card in dark</label></div>
          <div class="demo-stage"><div class="tk-page"><div class="tk-box"><p>For the slope</p><button type="button" class="tk-btn">Build my sledge</button></div><div class="tk-box tk-right"><p>For the night run</p><button type="button" class="tk-btn">Add a lamp</button></div></div></div><p class="demo-readout tk-read" aria-live="polite"></p>`,
        css: '.tk-page{--tk-surface:#fbfaf7;--tk-text:#1c2430;--tk-action:#1f5a3c;--tk-on:#fff;color-scheme:light;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;padding:14px;border-radius:10px;border:1px solid #64748b;background:var(--tk-surface)}.tk-dark-on{--tk-surface:#121820;--tk-text:#fbfaf7;--tk-action:#a7d8bd;--tk-on:#1c2430;color-scheme:dark}.tk-pip{--tk-action:#6f4e00}.tk-pip.tk-dark-on,.tk-pip .tk-dark-on{--tk-action:#f3cf5b}.tk-box{background:var(--tk-surface);color:var(--tk-text);border:1px solid #64748b;border-radius:8px;padding:12px}.tk-box p{color:var(--tk-text);margin:0 0 10px}.tk-page .tk-btn{background:var(--tk-action);color:var(--tk-on);border:0;border-radius:8px;padding:8px 14px}',
        js(root, G) {
          const $ = s => root.querySelector(s), page = $('.tk-page'), right = $('.tk-right');
          const pots = { holm: ['spruce-700', 'spruce-300'], pip: ['amber-800', 'amber-300'] };
          function draw() {
            const b = $('.tk-brand').value, d = $('.tk-dark').checked, c = $('.tk-card').checked;
            page.classList.toggle('tk-pip', b === 'pip'); page.classList.toggle('tk-dark-on', d); right.classList.toggle('tk-dark-on', c);
            G.put($('.tk-read'), 'Left button: action is ' + pots[b][d ? 1 : 0] + '. Right button: action is ' + pots[b][d || c ? 1 : 0] + (c && !d ? ', because its card has its own block.' : c ? ', and its card says the same as the page.' : ', inherited from the page.'));
          }
          for (const s of ['.tk-brand', '.tk-dark', '.tk-card']) $(s).addEventListener('change', draw); draw();
        },
        read: 'These are real custom properties. The script only sets classes, and the browser does the rest.'
      },
      {
        title: 'Where is the variable worked out?',
        intro: 'The page is light, the section dark. Choose where the line with --button-paint stands, and see what the button gets.',
        markup: `<div class="demo-controls"><label><code>--button-paint: var(--color-action)</code> stands on <select class="tw-where"><option value="none">nowhere (only the fallback)</option><option value="root">the page (:root)</option><option value="section">the dark section</option><option value="button">the button</option></select></label></div><div class="demo-stage"><div class="tw-page"><p>page, light</p><div class="tw-section"><p>section, dark</p><button type="button" class="tw-btn">Reserve</button></div></div></div><p class="demo-readout tw-read" aria-live="polite"></p>`,
        css: '.tw-page{--tw-action:#1f5a3c;background:#fbfaf7;border:1px solid #64748b;border-radius:10px;padding:12px}.tw-page p{color:#1c2430;margin:0 0 8px}.tw-section{--tw-action:#a7d8bd;background:#121820;border-radius:8px;padding:12px}.tw-section p{color:#fbfaf7}.tw-page .tw-btn{background:var(--tw-paint,var(--tw-action));color:#1c2430;border:0;border-radius:8px;padding:8px 14px}.tw-at-page,.tw-at-section,.tw-page .tw-at-btn{--tw-paint:var(--tw-action)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const w = $('.tw-where').value; $('.tw-page').classList.toggle('tw-at-page', w === 'root'); $('.tw-section').classList.toggle('tw-at-section', w === 'section'); $('.tw-btn').classList.toggle('tw-at-btn', w === 'button');
            G.put($('.tw-read'), w === 'root' ? 'Worked out on the page, where action is still spruce-700. This finished colour is inherited: dark text on dark green.' : w === 'section' ? 'Worked out in the section, where action is already spruce-300. Right.' : w === 'button' ? 'Worked out on the button, with what it has inherited: spruce-300. Right.' : 'Nobody has set it, so the button asks for action itself: spruce-300. Right.');
          }
          $('.tw-where').addEventListener('change', draw); draw();
        },
        read: 'Only one of the four choices is wrong, and it is the one that looks tidiest.'
      }
    ],
    mistakes: [
      { wrong: '.button { background: var(--paint-spruce-700) }', right: '`background: var(--color-action)`. A part knows no pots.' },
      { wrong: 'A job called --green.', right: '`--color-action`. For Pip it is yellow.' },
      { wrong: '`:root { --button-paint: var(--color-action) }`', right: 'On the button, or as a fallback in var().' },
      { wrong: 'Hoping that the fallback catches a wrong value.', right: 'It only catches a missing one.' },
      { wrong: '@property without initial-value.', right: 'All three parts, or the block is ignored.' },
      { wrong: '@media (min-width: var(--tablet))', right: 'Does not work. A fixed number, or a container query.' },
      { wrong: 'Dark mode without `color-scheme`.', right: 'With it, or fields and scroll bars stay white.' }
    ],
    say: [
      'I separate what a colour is from what it is for. Components only know the job.',
      'A theme is one block that fills the same names differently. So I can also put it on a single section.',
      'I watch where a variable is worked out, because below only the finished value arrives.',
      'The values stand in one file, and the build checks names and contrast before it writes CSS.'
    ],
    follow: [
      ['How do you avoid that it flashes white when loading?', 'The choice has to be fixed before the browser paints for the first time. If it stands in a cookie, the server writes the attribute straight into the html. If it stands in localStorage, a very small script right at the top of the head reads it and sets the attribute. It must not wait for the framework. For people who have chosen nothing, I use the setting of their system. And I set `color-scheme` too, because this already colours the empty page.'],
      ['Data attribute or light-dark()?', '`light-dark(white, black)` is short and nice if there are exactly two themes and only colours. The browser chooses according to `color-scheme`, which can also be set on a single section. As soon as there are brands, or shadows and pictures differ as well, I need blocks with an attribute. The two go together: the attribute only sets `color-scheme`, and the jobs use light-dark.'],
      ['How do you bring a big old code base to tokens?', 'Not in one go. First the pots, by search and replace, without any visible difference. Then I take one component that appears everywhere, mostly the button, and give it jobs. A lint rule forbids new hex values straight away, so it does not get worse. The old ones stay on a list that becomes shorter with each change. After the button, the text and the surface, a first dark page is possible, and from then on everybody wants to join in.'],
      ['What can JavaScript do with custom properties?', 'Read with `getComputedStyle(el).getPropertyValue("--x")` and set with `el.style.setProperty("--x", value)`. I like this as a border between the two: the script says only `--snow: 40%`, and the CSS decides what it looks like. For a chart on a canvas I read the colours in this way, so that it follows the theme. But then I have to read them again when the theme changes, because the canvas does not notice it.'],
      ['How many tokens are right?', 'As few as possible, and as many as there are real differences. I start with about ten jobs for colours: surface, raised surface, text, quiet text, border, action, on-action, danger, success, focus. If somebody wants a new one, I ask in which theme it would have another value than the nearest one. If there is no such theme, it is not needed. I create tokens for components only when somebody really wants to turn something.']
    ],
    quiz: [
      ['Why can a Sass variable not switch to dark mode?', 'It was replaced with a fixed value while building.'],
      ['`--x` is 20px. What does `background-color: var(--x, grey)` give?', 'Transparent. The fallback counts only if --x is missing.'],
      ['`:root` sets `--button-paint: var(--color-action)`. A section is dark. Which colour does its button get?', 'The light theme\'s one, because it was worked out on :root.'],
      ['What are the three parts of @property?', 'syntax, inherits, initial-value.'],
      ['Why can an ordinary variable not glide?', 'For the browser it is text, and there is nothing between two texts. It jumps.'],
      ['Where may a hex value stand?', 'Only with the pots.'],
      ['What does `color-scheme: dark` do?', 'It makes the browser\'s own parts dark too, such as fields and scroll bars.']
    ],
    takeaways: [
      'What it is, what it is for, who needs it.',
      'Parts never touch a pot.',
      'A theme fills the same names.',
      'Worked out where it stands.',
      'The fallback is for missing, not for wrong.',
      '@property: three parts or nothing.',
      'One source, checked in the build.',
      'A name is an API.'
    ],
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
      good: [
        'Three layers: paint (raw, --paint-spruce-700), job (`--color-action`), part (`var(--button-paint, var(--color-action))`). Components read only jobs; a theme or brand is one block with the same names, also on a single section; add `color-scheme`.',
        'var() is worked out on the element where the line stands, then the finished value is inherited: never `:root { --button-paint: var(--color-action) }`. Fallback only if missing; wrong type gives the inherited/initial value. @property needs syntax, inherits, initial-value.'
      ],
      code: { lang: 'css', tags: ['css', 'theming'], src: ":root { --paint-spruce-700: #1f5a3c; --paint-spruce-300: #a7d8bd; --paint-paper: #fbfaf7; --paint-night: #121820; }   /* what it is */\n\n:root               { color-scheme: light; --color-surface: var(--paint-paper); --color-action: var(--paint-spruce-700); }   /* what it is for */\n[data-theme=\"dark\"] { color-scheme: dark;  --color-surface: var(--paint-night); --color-action: var(--paint-spruce-300); }   /* html or one section */\n\n.button { background: var(--button-paint, var(--color-action)); }   /* a screw for one place */\n\n/* trap: on :root this is worked out once, light, and inherited finished */\n/* :root { --button-paint: var(--color-action); } */\n\n@property --snow { syntax: \"<percentage>\"; inherits: false; initial-value: 0%; }   /* all three, or it is ignored */\n.meter { background: linear-gradient(to right, var(--color-action) var(--snow), transparent var(--snow)); transition: --snow 400ms; }\n\n/* from JavaScript */\n/* meter.style.setProperty('--snow', '40%'); */" }
    }
  });
})();
