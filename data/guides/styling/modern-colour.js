(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  const line = ['HTML arrives', 'script in head', 'CSS arrives', 'first painting', 'React starts'];
  // One stepper frame: which moment is active, data-theme, what the eye sees, a note. see: 0 nothing, 1 white, 2 dark.
  const fr = (at, attr, see, note, script = true) => `${line.map((s, i) => B(12 + i * 141, 12, 132, 38, i === 1 && !script ? no : at === i ? ye : i < at ? ok : gr, [i === 1 && !script ? 'no script' : s, 'd-small'])).join('')}${T(12, 82, 'on the html element', S)}${B(12, 90, 330, 70, attr ? bl : no, [attr || 'no data-theme', M])}${T(366, 82, 'what the eye sees', S)}${B(366, 90, 342, 70, [no, bad, ok][see], [['nothing yet', 'WHITE', 'dark, as chosen'][see], see ? 'd-bold' : S])}${T(12, 188, note)}`;

  registerGuide('modern-colour', {
    schema: 2,
    id: 'modern-colour', track: 'styling', order: 4, level: 'Medium',
    title: 'Colour in modern CSS: oklch, color-mix, light-dark() and dark mode',
    concepts: ['styling', 'colour', 'dark mode', 'accessibility'],
    verified: '2026-12-26',
    goal: 'Viggo makes neon signs: pink, green and blue tubes. The website should have a colour scale for each tube, and it should be dark at night, because neon only looks good in the dark. With hex and HSL this meant a lot of trying out. By the end of this guide you will be able to build a scale by a recipe, let hover and border colours follow by themselves, write dark mode in one line for each colour, and prevent the page from flashing white when it loads.',
    question: ['How would you build a colour system with dark mode today?'],
    ask: [
      'Should the theme follow the **system**, or may the person choose, or both?',
      'Does the page come from a server that knows the choice?',
      'Which browsers have to be supported?',
      'Are there brand colours that are fixed?',
      'Which contrast is demanded: AA or AAA?'
    ],
    plain: 'There are three questions in one: how do I choose colours that go together? How does one page get two looks without everything being written twice? And how do I make sure that one can read it in both?',
    expects: [
      'Why the lightness in HSL deceives, with yellow and blue as the example.',
      'The three numbers of `oklch`.',
      '`color-mix()` for what follows from another colour.',
      '`color-scheme` first, then `light-dark()`.',
      'System setting and own choice together.',
      'The flash when loading, and the small script in the head.',
      'Contrast **measured** in both themes.'
    ],
    words: [
      ['sRGB', 'The colours that every screen can show.'],
      ['P3', 'A bigger range that many newer screens can show.'],
      ['HSL', 'Hue, saturation, lightness. The lightness does not match the eye.'],
      ['oklch', 'Lightness, strength and hue, fitted to the eye.'],
      ['L', 'How light it looks, from 0 to 1.'],
      ['C, chroma', 'How strong the colour is. 0 is grey.'],
      ['H, hue', 'The place on the colour wheel, in degrees.'],
      ['oklab', 'The same space with straight axes. Good for mixing.'],
      ['`color-mix()`', 'Mixes two colours in CSS.'],
      ['`color-scheme`', 'Tells the browser which looks are allowed here.'],
      ['`light-dark()`', 'Two colours, and the one that fits the scheme counts.'],
      ['Contrast', 'Normal text needs at least 4.5 to 1.'],
      ['Flash', 'The wrong theme can be seen for a moment while loading.'],
      ['Forced colours', 'A Windows mode in which the person decides all colours.']
    ],
    prereqs: [
      ['custom-properties-tokens', 'pots, jobs and themes'],
      ['css-basics', 'colours and the cascade'],
      ['accessibility-basics', 'why contrast matters']
    ],
    analogy: {
      title: 'the volume knob',
      paras: [
        'You have three radios. On each of them you turn the knob to 5. One whispers, one plays normally, one shouts. The number on the knob says where the **knob** stands, and not how loud it is in the **room**. This is how HSL works: "50 % lightness" shouts with yellow and whispers with blue.',
        'With oklch, somebody has measured each radio with a sound meter and marked the knobs anew. If you now set all three to 5, they are about equally loud. So you can write down one recipe, "quiet, normal, loud", and it works for each new radio that comes along.'
      ]
    },
    figures: [
      {
        id: 'knob', viewBox: '0 0 720 206', title: 'Three times 50 % in HSL',
        desc: 'Bars for the lightness measured in oklch. Yellow 0.97, pink 0.65, blue 0.45, all with HSL lightness 50 percent. White text on them has a contrast of 1.1, 3.8 and 8.6.',
        caption: 'The same number, three completely different lightnesses. On the yellow, white text cannot be seen at all.',
        svg: `${T(110, 22, 'how light it looks (L)', S)}${T(610, 22, 'white text on it', S + ' d-mid')}${[['yellow', .97, '1.1', bad], ['pink', .65, '3.8', ye], ['blue', .45, '8.6', ok]].map(([n, l, c, f], i) => T(12, 60 + i * 50, n) + `<rect class="${gr}" x="110" y="${36 + i * 50}" width="400" height="36" rx="6"/><rect class="${bl}" x="110" y="${36 + i * 50}" width="${400 * l}" height="36" rx="6"/>` + T(120, 60 + i * 50, 'L ' + l, 'd-bold') + B(550, 36 + i * 50, 120, 36, f, [c + ' to 1', 'd-bold'])).join('')}${T(12, 196, 'the knob stands at 50 % for all of them', S)}`
      },
      {
        id: 'three', viewBox: '0 0 720 178', title: 'oklch(0.5 0.17 350)',
        desc: 'Three boxes. 0.5: how light, 0 black, 1 white. 0.17: how strong, 0 grey, about 0.4 the limit. 350: which hue in degrees: 30 red, 100 yellow, 150 green, 255 blue, 350 pink.',
        caption: 'Say it in this order: how light, how strong, which one.',
        svg: `${[['0.5', 'how light', '0 black, 1 white', bl], ['0.17', 'how strong', '0 grey, over 0.3 very loud', ye], ['350', 'which hue', '30 red, 100 yellow, 150 green', ok]].map(([n, a, b, f], i) => B(12 + i * 236, 14, 224, 100, f, [n, 'd-bold'], [a], [b, S])).join('')}${T(12, 144, 'Same first two numbers, other hue: about as light and as strong, another tube.')}${T(12, 168, 'Not every combination exists on a screen: at L 0.65, turquoise ends at 0.11, pink only at 0.27.', S)}`
      },
      {
        id: 'mix', viewBox: '0 0 720 212', title: 'Half yellow, half blue: three answers',
        desc: 'In srgb the result is a grey with strength 0.02. In oklab a pale blue with strength 0.05. In oklch a strong turquoise with strength 0.23, because one walks round the wheel.',
        caption: 'Worked out from our program. For hover and borders take `oklab`: it goes the straight way and brings in no foreign hue.',
        svg: `${[['in srgb', 'a dirty grey', 'C 0.02', bad], ['in oklab', 'a pale blue', 'C 0.05', ok], ['in oklch', 'a loud turquoise', 'C 0.23', ye]].map(([a, b, c, f], i) => B(12, 14 + i * 62, 130, 48, gr, ['yellow'])
          + A(`M146 ${38 + i * 62} H232`) + B(240, 14 + i * 62, 240, 48, f, [b, 'd-bold'], [c, S]) + A(`M574 ${38 + i * 62} H488`) + B(578, 14 + i * 62, 130, 48, gr, ['blue']) + T(189, 28 + i * 62, a, S + ' d-mid')).join('')}`
      },
      {
        id: 'chain', viewBox: '0 0 720 196', title: 'Who decides whether it is dark?',
        desc: 'A chain from left to right. The person chooses: data-theme is dark. If they choose nothing, the system counts. This sets color-scheme. light-dark takes the second value. The token surface has one value, and the card reads it.',
        caption: 'Only the first link knows of the person. The card at the end only knows "surface".',
        svg: `${B(12, 20, 150, 56, bl, ['the person', 'd-bold'], ['data-theme', M])}${B(12, 106, 150, 56, gr, ['the system', 'd-bold'], ['if nothing is chosen', S])}${A('M166 48 H200 V82 H214')}${A('M166 134 H200 V100 H214')}${B(220, 62, 140, 58, ye, ['color-scheme', M], ['dark', 'd-bold'])}${A('M364 91 H384')}${B(390, 62, 140, 58, ok, ['light-dark(a, b)', M], ['b', 'd-bold'])}${A('M534 91 H554')}${B(560, 62, 148, 58, gr, ['--surface', M], ['the card reads it', S])}${T(12, 188, 'fields and scroll bars listen to color-scheme too, without any work', S)}`
      },
      {
        id: 'pairs', viewBox: '0 0 720 214', title: 'Measured in both themes',
        desc: 'Table of contrasts. Text on surface: light 15.2, dark 14.8. Quiet text: 6.3 and 7.2. Text on the button: 6.6 and 10.0. The button on the surface: 6.2 and 10.0. If one had kept the light button in the dark: 2.8.',
        caption: 'The last line is the usual mistake: taking the same pink for both.',
        svg: `${T(400, 22, 'light', 'd-bold d-mid')}${T(560, 22, 'dark', 'd-bold d-mid')}${[['text on the surface', '15.2', '14.8'], ['quiet text', '6.3', '7.2'], ['text on the button', '6.6', '10.0'], ['button on the surface', '6.2', '10.0'], ['the light pink-600 kept in the dark', '6.2', '2.8']].map(([n, a, b], i) => T(12, 54 + i * 36, n, 'd-small') + B(330, 34 + i * 36, 140, 30, ok, [a, 'd-small']) + B(490, 34 + i * 36, 140, 30, i === 4 ? bad : ok, [b, 'd-small'])).join('')}`
      }
    ],
    steppers: [{
      id: 'flash', viewBox: '0 0 720 200', title: 'Loading at night, without and with the small script',
      desc: 'Seven frames. The person has chosen dark. Without the script: HTML arrives, CSS arrives, the page is painted white, and only when React starts does it become dark. With the script in the head: data-theme is set before the first painting, and the page is dark straight away.',
      svg: `<g class="step-frame" data-caption="Step 1: without the script. The HTML arrives. The choice stands in localStorage, but nobody has looked there.">${fr(0, '', 0, 'The person chose dark yesterday. Their system is set to light.', false)}</g>
        <g class="step-frame" data-caption="Step 2: the CSS is there, and the browser paints for the first time. White.">${fr(3, '', 1, 'At eleven at night, in bed. Nobody forgets this.', false)}</g>
        <g class="step-frame" data-caption="Step 3: only now React starts, reads the choice and sets it. The page jumps to dark.">${fr(4, 'data-theme="dark"', 2, 'Right, but too late. This is the flash.', false)}</g>
        <g class="step-frame" data-caption="Step 4: once more, with a small script right at the top in the head.">${fr(0, '', 0, 'It is not loaded separately and not deferred. It should block, on purpose.')}</g>
        <g class="step-frame" data-caption="Step 5: it reads localStorage and sets the attribute, while the body has not even begun.">${fr(1, 'data-theme="dark"', 0, 'Four lines. If reading fails, the system simply counts.')}</g>
        <g class="step-frame" data-caption="Step 6: the CSS finds the attribute and switches the scheme to dark.">${fr(2, 'data-theme="dark"', 0, 'From here, light-dark() takes the second value everywhere.')}</g>
        <g class="step-frame" data-caption="Step 7: the first painting is already right. React comes later and changes nothing.">${fr(3, 'data-theme="dark"', 2, 'If a server knows the choice from a cookie, one does not even need the script.')}</g>`
    }],
    bigPicture: [
      'Many answers begin with dark mode and stop there. But dark mode is only hard if the colours have been collected by chance. If they have been built by a recipe, it is a second column in a table.',
      { figure: 'knob' },
      'That is why we begin with the lightness. It decides whether one can read something, and it decides whether two colours look like siblings. With HSL one cannot plan it. With `oklch` one can, and all browsers have been able to do it since 2023.'
    ],
    stepsIntro: [
      'First the scale, then what follows from it, then the second look, and at the end the choice of the person. For each step there is a number that we have worked out.'
    ],
    steps: [
      {
        title: 'learn to read the three numbers',
        body: [
          { figure: 'three' },
          'If you know a hex value, the dev tools turn it into oklch: hold Shift and click on the little square beside the colour. After ten minutes of playing you can read it without help.'
        ]
      },
      {
        title: 'build a scale by a recipe',
        body: [
          'Keep the hue. Let the lightness go down in steps: 0.95, 0.8, 0.65, 0.5, 0.35. Make the strength small at both ends, because very light and very dark colours cannot be strong.',
          'We used the same recipe for pink, green and blue. On step 4, white text had a contrast of 6.4, 5.7 and 6.0. So the rule "white on step 4" holds for **each** tube. With HSL there is no such rule.',
          'Close, but not exactly the same. So oklch replaces the guessing, and not the measuring.',
          'And do not take more steps than you need. Five for each hue and seven greys were enough for the whole neon page. Every further step is one more answer to the question "which of these two?", and nobody wants to answer it at five in the afternoon.'
        ]
      },
      {
        title: 'let the small ones follow',
        body: [
          'For the hover colour, the border and the pale background, you do not need values of your own. `color-mix(in oklab, var(--action), var(--text) 15%)` takes the button colour and moves it a bit towards the text. In the light it gets darker, in the dark lighter. That is just what one wants.',
          { figure: 'mix' },
          'In which space one mixes is not a detail. With neighbouring colours, such as a pink and a slightly darker pink, one hardly sees it. With opposite ones, sRGB turns grey, and oklch takes a walk round the colour wheel.'
        ]
      },
      {
        title: 'tell the browser that both are allowed',
        body: [
          '`:root { color-scheme: light dark }` says: this page can do both. With this one line, the browser already makes fields, scroll bars and the empty background dark if the system is dark.',
          'Without it, `light-dark()` always takes the **first** value. If dark mode "does not work", look here first.',
          { figure: 'chain' }
        ]
      },
      {
        title: 'give each job two values',
        body: [
          '`--surface: light-dark(…, …)`. The two looks stand side by side in one line, so nobody forgets the second.',
          'Dark is not light turned inside out. The surface is not black but very dark with a touch of pink, because light text on pure black flickers for many. The button takes the **lighter** pink, 300 instead of 600. And strong colours become a little quieter.',
          { figure: 'pairs' }
        ]
      },
      {
        title: 'respect the choice, without a flash',
        body: [
          'Some want it light in the evening although their phone is dark. So three positions: system, light, dark. `data-theme` on the html element sets only `color-scheme`, and everything else follows from it.',
          { stepper: 'flash' },
          'If the person goes back to "system", **remove** the attribute and the stored value. Do not store what the system is just now, otherwise it stays like that forever.'
        ]
      },
      {
        title: 'measure, in both looks',
        body: [
          'Our test reads the CSS file, works out each pair for light and for dark, and compares: text 7, quiet text and buttons 4.5, the outline of a control 3. If somebody makes the pink a bit prettier, it turns red before anybody has to squint.',
          'Then look by hand: pictures with a white background, shadows (hardly to be seen in the dark, so take a lighter surface instead), the focus ring. And switch on the high contrast mode of Windows once: there the browser replaces your colours, and a button without a border is suddenly only text.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Why there is no trap here' },
      'In the guide on tokens there was a trap: a variable that is worked out at the top arrives finished at the bottom. With `light-dark()`, this is different. An ordinary custom property does not store a colour but the **text** `light-dark(a, b)`. It is only decided on the element that uses it, according to its own `color-scheme`. So `color-scheme: dark` on a single section is enough, and everything in it turns dark.',
      'With one exception: if you register the property with `@property` as a `<color>`, it is worked out at the top again. This follows from the specification. We could not look at it in a real browser here.',
      'So how does one choose between the two ways? If there are exactly two looks and only colours differ, take `light-dark()`. As soon as a second brand is added, or shadows and pictures change as well, you need blocks with an attribute. The two get on well: the attribute picks the brand, and inside each brand the jobs have two values.',
      { h3: 'What is from when?' },
      { table: { title: 'In all large browsers since', head: ['What', 'Since', 'Without it'], rows: [['`oklch()`', 'May 2023', 'write a hex value on the line before it'], ['`color-mix()`', 'May 2023', 'a fixed colour'], ['`light-dark()`', 'May 2024', 'a block with a media query and one with the attribute'], ['`oklch(from …)`', 'September 2024', '`color-mix()`'], ['`contrast-color()`', 'April 2026', 'a job of its own for the text on it']] } },
      'With custom properties, the line before it does **not** help as a safety net: an unknown value is only noticed when it is used, and then the earlier line is long gone. So ask with `@supports (color: light-dark(red, red))`.',
      { callout: { kind: 'staff', paras: ['If the interviewer has little time, show **one** line: `--action: light-dark(var(--tube-600), var(--tube-300));`. It holds everything: a scale with the same hue, a name for the job, two looks, and the lighter value for the dark.'] } }
    ],
    staffIntro: 'With a colour system, the difficult part is not CSS. It is that design, brand and accessibility all want something from the same pink.',
    staffPoints: [
      { title: 'The brand colour is not the button colour', body: [
        'Nearly every brand has a colour on which white text cannot be read well. Do not argue about the brand. Keep it as a pot for logo and big areas, and work out from it, with the same hue, a step for buttons with enough contrast. Show the two side by side, with the number beside it. Most brand people agree at once when they see that it is still "their" pink. And you have a rule for the next brand.'
      ] },
      { title: 'Let the scale come from the recipe', body: [
        'If a script makes the scale out of hue and recipe, a new brand is one number. Then a person looks at it, because yellow is a special case: at L 0.5 it is brown, and no recipe changes that. So allow corrections for single steps, but write them down. The script checks in the end that all rules still hold, such as "white on step 4 at least 4.5".'
      ] },
      { title: 'Wide colours as a bonus', body: [
        'Many screens can show stronger colours than sRGB, and for neon that is tempting. With oklch you simply write a higher number. On an ordinary screen the browser brings it back to something that it can show, but **what** comes out is not quite fixed. So first a value that every screen can do, and then the strong one in `@media (color-gamut: p3)`. Never put information into the difference.'
      ] },
      { title: 'Dark mode is a promise', body: [
        'As soon as it exists, every new part has to be able to do it, every email picture, every embedded map, every chart. If you offer it half-heartedly, it is worse than none. So make it part of "done": pictures of every component in both looks in the build, and one person who really works in dark mode. That is mostly half the team anyway.'
      ] }
    ],
    walks: [
      { label: 'theme.css: the whole system', lang: 'css',
        code: `:root {
  color-scheme: light dark;                                             /* both are allowed, the system decides */

  --tube-300: oklch(0.82 0.1 350);                                      /* one hue, two lightnesses */
  --tube-600: oklch(0.5 0.17 350);

  --surface:   light-dark(oklch(0.98 0.005 350), oklch(0.2 0.02 350));  /* two values for each job */
  --text:      light-dark(oklch(0.25 0.03 350), oklch(0.93 0.01 350));
  --quiet:     light-dark(oklch(0.48 0.03 350), oklch(0.72 0.03 350));
  --action:    light-dark(var(--tube-600), var(--tube-300));
  --on-action: light-dark(oklch(1 0 0), oklch(0.2 0.02 350));

  --action-hover: color-mix(in oklab, var(--action), var(--text) 15%);  /* follows by itself */
  --line:         color-mix(in oklab, var(--text) 20%, transparent);
}
:root[data-theme="light"] { color-scheme: light; }                      /* the person decides */
:root[data-theme="dark"]  { color-scheme: dark; }

body            { background: var(--surface); color: var(--text); }
.button         { background: var(--action); color: var(--on-action); }
.button:hover   { background: var(--action-hover); }
@media (forced-colors: active) { .button { border: 1px solid ButtonText; } }`,
        notes: [
          'All colours have the hue 350, the greys too, only with little strength. That is why they go together.',
          'The two `data-theme` rules set **only** `color-scheme`. No colour is written twice.',
          'The border in `forced-colors` is invisible otherwise and saves the button in high contrast mode.'
        ] },
      { label: 'The small script in the head', lang: 'html',
        code: `<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="light dark">   <!-- even the empty page is right -->
  <script>
    try {
      const t = localStorage.getItem('theme');
      if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    } catch {}                                       // storage forbidden: then the system counts
  </script>
  <link rel="stylesheet" href="/theme.css">
</head>`,
        notes: [
          'It stands **before** the stylesheet and has neither `defer` nor `src`.',
          'It only accepts the two words. Whatever else stands in the storage is ignored. We tested it with `<b>`.',
          'With a strict Content Security Policy it needs a nonce or a hash.',
          'In React, `suppressHydrationWarning` belongs on the html element, because the server did not know the attribute.'
        ] },
      { label: 'The switch with three positions', lang: 'js',
        code: `const root = document.documentElement;
export const current = () => root.dataset.theme ?? 'system';

export function choose(theme) {                 // 'light', 'dark' or 'system'
  if (theme === 'system') { delete root.dataset.theme; localStorage.removeItem('theme'); }
  else { root.dataset.theme = theme; localStorage.setItem('theme', theme); }
}
// Another tab should follow. The event comes only in the others, not in this one.
addEventListener('storage', e => { if (e.key === 'theme') e.newValue ? (root.dataset.theme = e.newValue) : delete root.dataset.theme; });`,
        notes: [
          'In the page this is a group of three radio buttons, with a real `legend`. A sun as the only sign says too little.',
          'For "system" one does not have to listen to anything. The browser changes by itself in the evening.'
        ] },
      { label: 'colour.js: the sums', lang: 'js',
        code: `// The sums behind oklch, with the matrices from the CSS Color 4 specification.
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), curve = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const times = (m, v) => m.map(row => row.reduce((sum, x, i) => sum + x * v[i], 0));
const toLms = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]];
const lmsToLab = [[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]];
const labToLms = [[1, 0.3963377774, 0.2158037573], [1, -0.1055613458, -0.0638541728], [1, -0.0894841775, -1.291485548]];
const toRgb = [[4.0767416621, -3.3077115913, 0.2309699292], [-1.2684380046, 2.6097574011, -0.3413193965], [-0.0041960863, -0.7034186147, 1.7076147010]];

export const labToLinear = lab => times(toRgb, times(labToLms, lab).map(x => x ** 3));
export const linearToLab = rgb => times(lmsToLab, times(toLms, rgb).map(Math.cbrt));
export const lchToLab = ([l, c, h]) => [l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)];
export const labToLch = ([l, a, b]) => [l, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360];
export const fromHex = hex => [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
export const fits = rgb => rgb.every(c => c > -0.0005 && c < 1.0005);                         // can an ordinary screen show it?
export const toHex = rgb => '#' + rgb.map(c => Math.round(curve(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0')).join('');
export const oklch = (l, c, h) => labToLinear(lchToLab([l, c, h]));
export const hsl = (h, s, l) => [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return lin(l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function mix(space, a, b, part = 0.5) {                                                 // part: how much of b
  const go = (x, y) => x.map((v, i) => v * (1 - part) + y[i] * part);
  if (space === 'srgb') return go(a.map(curve), b.map(curve)).map(lin);
  if (space === 'oklab') return labToLinear(go(linearToLab(a), linearToLab(b)));
  const [p, q] = [labToLch(linearToLab(a)), labToLch(linearToLab(b))]; let turn = ((q[2] - p[2] + 540) % 360) - 180;     // the shorter way round the wheel
  return oklch(p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part, p[2] + turn * part);
}`,
        notes: [
          'You do not have to know this by heart. It is good to have seen it once: three matrices and a cube root.',
          'Our results agreed with those of Lightning CSS 1.33 for four colours, to the last hex digit.',
          '`turn` in `mix` takes the shorter way round the wheel, as CSS does by default.'
        ] },
      { label: 'theme.test.js: both looks, all pairs', lang: 'js',
        code: `// @vitest-environment node
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { transform } from 'lightningcss';
import { expect, test } from 'vitest';
import { contrast, fits, fromHex, hsl, linearToLab, mix, oklch, toHex } from './colour.js';

const css = readFileSync(\`\${import.meta.dirname}/theme.css\`, 'utf8');
const raw = Object.fromEntries([...css.matchAll(/(--[\\w-]+):\\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));

// A tiny reader for exactly the three forms that stand in theme.css: oklch(), light-dark() and var().
function read(value, dark) {
  if (value.startsWith('var(')) return read(raw[value.slice(4, -1)], dark);
  if (value.startsWith('light-dark(')) { const [a, b] = value.slice(11, -1).split(/, (?![^(]*\\))/); return read(dark ? b : a, dark); }
  if (value.startsWith('color-mix(')) { const [, a, b, part] = value.match(/in oklab, (var\\([^)]+\\)), (var\\([^)]+\\)) (\\d+)%/); return mix('oklab', read(a, dark), read(b, dark), part / 100); }
  return oklch(...value.slice(6, -1).split(' ').map(Number));
}
const pairs = [['--text', '--surface', 7], ['--quiet', '--surface', 4.5], ['--on-action', '--action', 4.5], ['--on-action', '--action-hover', 4.5], ['--action', '--surface', 3]];

test.each([['light', false], ['dark', true]])('%s: every pair can be read', (_, dark) => {
  for (const [front, back, least] of pairs) expect(contrast(read(raw[front], dark), read(raw[back], dark)), \`\${front} on \${back}\`).toBeGreaterThan(least);
});
test('every fixed colour fits on an ordinary screen', () => { for (const name of Object.keys(raw).filter(n => !raw[n].startsWith('color-mix'))) for (const dark of [false, true]) expect(fits(read(raw[name], dark)), name).toBe(true); });
test('our sums agree with Lightning CSS', () => {
  for (const [l, c, h] of [[0.5, 0.17, 350], [0.82, 0.1, 350], [0.65, 0.14, 150], [0.35, 0.08, 255]]) {
    const out = transform({ filename: 'x.css', code: Buffer.from(\`a { color: oklch(\${l} \${c} \${h}) }\`), targets: { chrome: 90 << 16 } }).code.toString();
    expect(out).toContain(toHex(oklch(l, c, h)));
  }
});
test('the parser accepts theme.css', () => expect(() => transform({ filename: 'theme.css', code: Buffer.from(css) })).not.toThrow());

const head = \`<script>try { const t = localStorage.getItem('theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch {}</script>\`;
const open = saved => new JSDOM(\`<!doctype html><html><head>\${head}</head><body><script>window.first = document.documentElement.dataset.theme ?? 'system';</script></body></html>\`, { url: 'https://neon.example/', runScripts: 'dangerously', beforeParse(w) { if (saved) w.localStorage.setItem('theme', saved); } }).window.first;
test('the choice stands on the page before the body begins', () => { expect([open('dark'), open('light'), open(), open('<b>')]).toEqual(['dark', 'light', 'system', 'system']); });
test('white has L 1 and yellow is far lighter than blue', () => { expect(linearToLab(fromHex('#ffffff'))[0]).toBeCloseTo(1, 3); expect(linearToLab(hsl(60, 1, 0.5))[0] - linearToLab(hsl(240, 1, 0.5))[0]).toBeGreaterThan(0.5); });`,
        notes: [
          'All seven passed.',
          '`read` understands only the three forms that stand in our file. It is no CSS parser.',
          'The second to last test opens the page four times and asks **in the first line of the body** which theme is set.'
        ] }
    ],
    demos: [
      {
        title: 'Mix your own tube',
        intro: 'Pull the three numbers. The demo says how well white and dark text can be read on it, and whether an ordinary screen can show the colour.',
        markup: `<div class="demo-controls"><label>L, how light <input type="range" class="ok-l" min="0" max="100" value="50"></label><label>C, how strong <input type="range" class="ok-c" min="0" max="32" value="17"></label><label>H, which hue <input type="range" class="ok-h" min="0" max="359" value="350"></label></div>
          <div class="demo-stage"><div class="ok-tube"><b class="ok-white">white text</b><b class="ok-dark">dark text</b></div><p><code class="ok-code"></code></p></div><p class="demo-readout ok-read" aria-live="polite"></p>`,
        css: '.ok-tube{display:flex;gap:20px;justify-content:space-around;padding:26px 12px;border-radius:40px;border:1px solid #64748b}.demo-stage .ok-white{color:#fff}.demo-stage .ok-dark{color:#111}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const linear = (l, c, h) => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180), [x, y, z] = [l + .3963377774 * a + .2158037573 * b, l - .1055613458 * a - .0638541728 * b, l - .0894841775 * a - 1.291485548 * b].map(v => v ** 3); return [4.0767416621 * x - 3.3077115913 * y + .2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - .3413193965 * z, -.0041960863 * x - .7034186147 * y + 1.707614701 * z]; };
          function draw() {
            const l = $('.ok-l').value / 100, c = $('.ok-c').value / 100, h = +$('.ok-h').value, rgb = linear(l, c, h), fits = rgb.every(v => v > -.0005 && v < 1.0005);
            const cut = rgb.map(v => Math.min(1, Math.max(0, v))), lum = .2126 * cut[0] + .7152 * cut[1] + .0722 * cut[2], white = 1.05 / (lum + .05), dark = (lum + .05) / (.0056 + .05), code = 'oklch(' + l + ' ' + c + ' ' + h + ')';
            $('.ok-tube').style.background = code; G.put($('.ok-code'), code);
            const say = r => r.toFixed(1) + (r >= 4.5 ? ' (enough)' : r >= 3 ? ' (only for big text)' : ' (too little)');
            G.put($('.ok-read'), 'White on it: ' + say(white) + '. Dark on it: ' + say(dark) + '. ' + (fits ? 'Every screen can show it.' : 'Too strong for an ordinary screen: the browser brings it back a little.'));
          }
          for (const s of ['.ok-l', '.ok-c', '.ok-h']) $(s).addEventListener('input', draw); draw();
        },
        read: 'Leave L at 50 and pull only the hue. White text stays readable nearly all the way round.'
      },
      {
        title: 'One line, two looks',
        intro: 'The little page below uses `light-dark()`. The switch changes only `color-scheme`.',
        markup: `<fieldset class="ld-set"><legend>Theme</legend><label><input type="radio" name="ld-theme" value="light dark" checked> System</label><label><input type="radio" name="ld-theme" value="light"> Light</label><label><input type="radio" name="ld-theme" value="dark"> Dark</label></fieldset><div class="demo-stage"><div class="ld-page"><p class="ld-text">Open tonight until eleven</p><p class="ld-quiet">Workshop, second yard</p><button type="button" class="ld-btn">Order a sign</button> <label class="ld-text">Your word <input type="text" value="Bar" class="ld-field"></label></div></div><p class="demo-readout ld-read" aria-live="polite"></p>`,
        css: '.ld-set{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #64748b;border-radius:8px}.ld-page{color-scheme:light dark;background:light-dark(oklch(.98 .005 350),oklch(.2 .02 350));border:1px solid #64748b;border-radius:10px;padding:16px}.ld-page .ld-text{color:light-dark(oklch(.25 .03 350),oklch(.93 .01 350))}.ld-page .ld-quiet{color:light-dark(oklch(.48 .03 350),oklch(.72 .03 350))}.ld-page .ld-btn{background:light-dark(oklch(.5 .17 350),oklch(.82 .1 350));color:light-dark(#fff,oklch(.2 .02 350));border:0;border-radius:8px;padding:8px 14px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const v = root.querySelector('[name=ld-theme]:checked').value; $('.ld-page').style.colorScheme = v;
            G.put($('.ld-read'), v === 'light dark' ? 'Both are allowed. Your system decides.' : 'Only ' + v + ' is allowed. ' + (v === 'dark' ? 'The second value counts everywhere, and the field turns dark too.' : 'The first value counts everywhere.'));
          }
          for (const r of root.querySelectorAll('[name=ld-theme]')) r.addEventListener('change', draw); draw();
        },
        read: 'Look at the input field. Nobody wrote a colour for it. It listens to `color-scheme` by itself.'
      }
    ],
    mistakes: [
      { wrong: '"Dark mode means turning the colours inside out."', right: 'It is a second set of values: lighter accents, no pure black.' },
      { wrong: 'A scale in HSL with 90, 70, 50, 30.', right: 'In oklch, because there the steps look equal.' },
      { wrong: '`light-dark()` without `color-scheme`.', right: 'First `color-scheme: light dark`, otherwise always the first value.' },
      { wrong: '"oklch guarantees the contrast."', right: 'It makes it plannable. Measured it must be all the same.' },
      { wrong: 'Setting the theme in a React effect.', right: 'In a small script in the head, before the first painting.' },
      { wrong: 'Storing "dark" because the system is dark just now.', right: 'Store only a real choice. For "system", delete it.' },
      { wrong: 'A black shadow on a dark surface.', right: 'A lighter surface shows what lies on top.' }
    ],
    say: [
      'In HSL, yellow and blue have the same lightness, although one shines and the other is dark. In oklch the number matches the eye.',
      'I build a scale with one hue and fixed steps of lightness. Hover and borders I mix from it.',
      '`color-scheme` decides, light-dark takes the right value, and the components know nothing of it.',
      'The own choice is set in the head before the first painting, so nothing flashes.'
    ],
    follow: [
      ['How do you deal with pictures in dark mode?', 'Photographs I leave, perhaps a little less bright. Drawings and logos with a white background need a second version, with `picture` and a source for `prefers-color-scheme`. But that only listens to the system, not to our switch. So for important ones I put both in and show one with CSS, or I take an SVG with `currentColor`, which follows by itself. Screenshots in instructions get a border, then white does not disturb so much.'],
      ['What does `contrast-color()` do?', 'It picks black or white for a given background, whichever can be read better. This is practical if people choose the colour themselves, for example for a label. In all large browsers it has worked since April 2026, so for now only with something to fall back on. And it only knows black and white: in the middle of the range, one of the two is just enough, but not beautiful. For fixed colours in a system, I prefer to decide it myself with a token of its own.'],
      ['What is relative colour syntax?', '`oklch(from var(--action) calc(l - 0.1) c h)` takes a colour apart and changes one number. So I can say "the same, but a bit darker", without a second colour as with `color-mix`. It is in all large browsers since September 2024. I take it if the hue must stay exactly the same, and `color-mix` if it should move towards the text or the background, because then it works in both looks without thinking.'],
      ['How do you test for the flash?', 'Automatically in two ways. The simple one: a test reads which attribute is set in the first line of the body. We did this with jsdom, for four different contents of the storage. The real one: a browser with a slowed down network takes pictures while the page is loading, and the first one that is not empty has to be dark. By hand I set the system to light and my choice to dark, because only in this combination can one see the mistake.'],
      ['The brand demands a yellow button. What do you do?', 'Yellow with dark text on it. Strong yellow is very light, in our calculation L 0.97, so white text has only 1.1 to 1 and dark text a lot. The difficulty is the button on a white page: its edge can hardly be seen. A control should stand out from its surroundings with 3 to 1, so it gets a dark border or a darker surface around it. I would show that with two pictures and two numbers, and then the discussion is mostly over.']
    ],
    quiz: [
      ['What do the three numbers in `oklch(0.5 0.17 350)` mean?', 'How light, how strong, which hue.'],
      ['HSL 50 % for yellow and blue. Which looks lighter?', 'Yellow, by far: L 0.97 against 0.45.'],
      ['`light-dark(white, black)` always gives white. What is missing?', '`color-scheme: light dark`.'],
      ['Why mix in oklab and not in srgb?', 'Opposite colours turn grey in sRGB. In oklab the way is straight and looks even.'],
      ['Why does the script for the theme have to block?', 'So that the attribute is set before the browser paints for the first time.'],
      ['The person switches back to "system". What do you store?', 'Nothing. Delete the value and the attribute.'],
      ['Why does the button need another pink in the dark?', 'The light theme\'s pink has only 2.8 to 1 against the dark surface.']
    ],
    takeaways: [
      'How light, how strong, which one.',
      'HSL deceives about lightness.',
      'One recipe for every hue.',
      'What follows, mix it. In oklab.',
      'First `color-scheme`, then light-dark().',
      'The choice before the first painting.',
      'Do not store "system".',
      'Measure both looks.'
    ],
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
      good: [
        '`oklch(L C H)`: how light, how strong, which hue. Scale: same H, L 0.95 / 0.8 / 0.65 / 0.5 / 0.35, small C at the ends. HSL 50 % is L 0.97 for yellow and 0.45 for blue. Hover and borders with `color-mix(in oklab, …)`.',
        '`color-scheme: light dark` first, then `light-dark(a, b)` per job; `data-theme` only sets `color-scheme`. Blocking script in the head against the flash; "system" = delete the stored value. Measure text 4.5, controls 3, in both looks; accents lighter in the dark.'
      ],
      code: { lang: 'css', tags: ['css', 'dark mode'], src: ":root {\n  color-scheme: light dark;                                          /* without it, always the first value */\n  --tube-300: oklch(0.82 0.1 350);  --tube-600: oklch(0.5 0.17 350);  /* same hue, two lightnesses */\n\n  --surface:   light-dark(oklch(0.98 0.005 350), oklch(0.2 0.02 350));\n  --text:      light-dark(oklch(0.25 0.03 350), oklch(0.93 0.01 350));\n  --action:    light-dark(var(--tube-600), var(--tube-300));          /* lighter in the dark */\n  --on-action: light-dark(white, oklch(0.2 0.02 350));\n\n  --action-hover: color-mix(in oklab, var(--action), var(--text) 15%);\n  --line:         color-mix(in oklab, var(--text) 20%, transparent);\n}\n:root[data-theme=\"light\"] { color-scheme: light; }\n:root[data-theme=\"dark\"]  { color-scheme: dark; }\n\n/* in the head, before the stylesheet, blocking on purpose:\n   try { const t = localStorage.getItem('theme');\n         if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch {} */" }
    }
  });
})();
