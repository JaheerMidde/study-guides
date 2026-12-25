(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: which rules exist for the ticket button, who wins, and how the button looks.
  const fr = (rules, pad, line, k = 'd-dim') => `${rules.map(([t, c], i) => B(14, 12 + i * 34, 430, 28, c, [t, M])).join('')}${A('M448 60 H500')}<rect class="${pad === 12 ? 'f-green' : 'f-red'}" x="${606 - Math.max(pad * 6, 19)}" y="${60 - pad * 1.6 - 8}" width="${Math.max(pad * 12, 38)}" height="${pad * 3.2 + 16}" rx="6"/>${T(606, 65, 'Buy', 'd-bold d-small d-mid')}${T(360, 146, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-design-system-distribution', {
    schema: 2,
    id: 'mfe-design-system-distribution', track: 'design', order: 28, level: 'Hard',
    title: 'Distribute a design system across remotes without CSS wars or version drift',
    concepts: ['microfrontends', 'css', 'design-systems', 'architecture'],
    verified: '2026-12-25',
    goal: 'On the website of Ferncliff Zoo, the button for buying tickets was sometimes far too small. Not always: only if one had looked at the feeding times before. Nobody could explain it, since the tickets team had changed nothing for weeks. By the end of this guide you will be able to have several independent teams use the same design system without their styles getting in each other\'s way, with two versions side by side, and with a test that finds such a button before a visitor does.',
    question: ['Six teams release parts of one page independently, all in the same look. How do you get the design system to them? How do you prevent the CSS of one part from changing another? And what if one team uses version 3.4 and the other still 3.1?'],
    ask: [
      'Is the design system **built in**, or does everybody load the same one at run time?',
      'Two parts have `.zoo-btn` in different versions. Who wins, and **when**?',
      'Does `@layer` solve this?',
      'The brand colour changes. How many teams have to **release**?'
    ],
    plain: 'Several teams build parts of one website that should look as if it came from one hand. How do you share buttons, colours and fonts so that nobody spoils the look of the others?',
    expects: [
      'That you separate what must be the **same at once** (colours, fonts) from what may differ for a while (buttons).',
      'That you know why the look depends on the **order** of loading.',
      'That you say what `@layer` can do, and what it **cannot**.',
      'That two versions may stand side by side **on purpose**.',
      'That rules are checked by a program.'
    ],
    words: [
      ['Part', 'A piece of the page that a team releases by itself. Also called remote.'],
      ['Shell', 'The app that loads the parts.'],
      ['Token', 'A name for a value of the design, such as `--zoo-action` for the colour of buttons.'],
      ['Specificity', 'How precisely a selector describes something. `.buy` counts more than `button`.'],
      ['Cascade', 'The rules by which the browser decides which of several CSS rules applies.'],
      ['`@layer`', 'Named layers in CSS. A later layer beats an earlier one, whatever the selectors are.'],
      ['Reset', 'CSS that removes the standard distances and sizes of the browser.'],
      ['CSS Modules', 'The build gives each class a name of its own, such as `btn_x7k2`.'],
      ['Drift', 'The versions in the teams move further and further apart.'],
      ['Alias', 'An old name that points to a new one.'],
      ['Preflight', 'The name of the reset in Tailwind.']
    ],
    prereqs: [['design-system-component-library', 'what is in a design system'], ['mfe-react-version-skew', 'what is shared at run time and what is not'], ['cascade-layers-third-party', 'layers, and who wins in CSS']],
    analogy: {
      title: 'one paint shop, six painters',
      paras: [
        'Six painters each paint a house at the zoo. They all get the same colour card. If the zoo changes the green, the **card** is exchanged, and everybody is right again at once. That is how colours have to be shared.',
        'The ladders and brushes are different. Each painter brings their own, bought in their own year. It does not matter if one has a newer brush. It only becomes a problem if they all lean their ladders against the **same wall** and write "the ladder" on them. Then whoever comes last takes away the one that is standing there. So everybody writes their own name on the ladder. And nobody paints beyond their own fence.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 210', title: 'Two sorts of things, two ways',
        desc: 'Left: from the shell, at run time, once: names for colours and distances, fonts, reset, the order of the layers. A change is effective for all at once. Right: built in as a package, each team has its own version: button, field, dialog. A change comes with the next release of each team.',
        caption: 'What must be the same **at the same moment** comes from the shell. Everything else is built in and may be a little older.',
        svg: `${B(14, 14, 338, 182, 'f-blue', ['once, from the shell', 'd-bold d-small'], ['--zoo-action, --zoo-gap-2', M], ['fonts', R], ['reset', R], ['the order of the layers', R], ['new green: 0 teams release', S])}${B(368, 14, 338, 182, 'f-green', ['as a package, in each part', 'd-bold d-small'], ['button, field, dialog', R], ['tickets has 3.4, feeding 3.1', R], ['CSS with names of its own', R], ['takes its colours from the left', R], ['new button: with their next release', S])}`
      },
      {
        id: 'order', viewBox: '0 0 720 200', title: 'Whoever comes last wins',
        desc: 'Way one: tickets page first, then feeding times. The CSS of feeding times is last, both buttons have 4 pixels. Way two: feeding first, then tickets: both have 12 pixels.',
        caption: 'Same selector, same weight. Then only the order counts, and the **visitor** decides about it by where they click first.',
        svg: `${[['tickets, then feeding', '.zoo-btn 12px', '.zoo-btn 4px', 'both 4 px', 'f-red'], ['feeding, then tickets', '.zoo-btn 4px', '.zoo-btn 12px', 'both 12 px', 'f-yellow']].map(([t, a, b, r, c], i) => `${T(14, 26 + i * 96, t, 'd-bold d-small')}${B(14, 38 + i * 96, 190, 40, 'f-grey', [a, M])}${A(`M204 ${58 + i * 96} H236`)}${B(240, 38 + i * 96, 190, 40, 'f-blue', [b, M])}${T(335, 92 + i * 96, 'loaded last', S + ' d-mid')}${A(`M430 ${58 + i * 96} H486`)}${B(490, 38 + i * 96, 216, 40, c, [r, R])}`).join('')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 226', title: 'The layers of the page',
        desc: 'From weak to strong: reset, tokens, ui, parts, and on top everything that is in no layer at all. That on top is the danger.',
        caption: 'One line at the very beginning of the page sets the order. And one sentence to remember: whatever is in **no** layer beats all layers.',
        svg: `${[['no layer at all', 'f-red', 'one forgotten file, and it beats everything'], ['parts', 'f-green', 'all parts together, put there by the build'], ['ui', 'f-blue', 'for whoever uses the package directly'], ['tokens', 'f-blue', 'the names'], ['reset', 'f-grey', 'weakest: button { padding: 0 }']].map(([a, c, b], i) => `${B(14, 12 + i * 40, 280, 32, c, [a, M])}${T(312, 33 + i * 40, b, R)}`).join('')}${A('M690 200 V20')}${T(676, 216, 'stronger', S + ' d-mid')}`
      },
      {
        id: 'names', viewBox: '0 0 720 176', title: 'Layers give an order, names give peace',
        desc: 'Three setups. The same class, no layers: depends on the order. The same class, with layers: always the same, but tickets always gets 4 pixels, so always wrong. Names of their own: tickets 12, feeding 4, in each order.',
        caption: 'Measured in all orders. With layers alone, the mistake is only **reliable** now.',
        svg: `${[['same class', 'no layers', '4 or 12 px', 'depends on the way', 'f-red'], ['same class', 'with layers', 'always 4 px', 'reliably wrong', 'f-yellow'], ['own names', 'with layers', 'always 12 px', 'right', 'f-green']].map(([a, b, r, n, c], i) => `${B(14 + i * 236, 16, 220, 60, 'f-grey', [a, 'd-bold d-small'], [b, S])}${A(`M${124 + i * 236} 76 V98`)}${B(14 + i * 236, 102, 220, 60, c, [r, 'd-bold d-small'], [n, S])}`).join('')}`
      },
      {
        id: 'alias', viewBox: '0 0 720 170', title: 'A name moves house',
        desc: 'First the shell offers the new name, and the old one points to it. Then the parts change over, each at its own time. A check over all live parts says that nobody uses the old name. Only then is it deleted.',
        caption: 'The names of the tokens are a promise to all teams. Whoever deletes one makes a colour vanish somewhere, **without** an error message.',
        svg: `${B(14, 30, 214, 74, 'f-blue', ['shell offers both', 'd-bold d-small'], ['--zoo-action: green', M], ['--zoo-brand: var(...)', M])}${A('M228 67 H252')}${B(256, 30, 214, 74, 'f-grey', ['parts change over', 'd-bold d-small'], ['each with its next release', S])}${A('M470 67 H494')}${B(498, 30, 208, 74, 'f-green', ['check: nobody left', 'd-bold d-small'], ['now --zoo-brand may go', S])}${T(360, 146, 'the check reads the CSS that is live, not the main branch', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'button', viewBox: '0 0 720 158', title: 'The ticket button, seven times',
      desc: 'Seven frames, each with the rules that apply to the button and its result. 1: only tickets loaded, 12 px. 2: feeding is loaded, same class, 4 px. 3: layers, tickets first in the list, 4 px. 4: list turned round, 12 px, but feeding is wrong. 5: names of their own, 12 px. 6: an old part without a layer, 0 px. 7: the old part is wrapped by the build, 12 px.',
      svg: `<g class="step-frame" data-caption="Step 1: a visitor opens the tickets page directly. There is only one rule for the button, and it is right. This is how the tickets team always tests.">${fr([['.zoo-btn { padding: 12px }   tickets', 'f-green']], 12, 'everything is fine, says the tickets team', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: now the feeding times are loaded, with version 3.1 of the same design system. The same class, loaded later. The button shrinks, on a page that nobody has touched.">${fr([['.zoo-btn { padding: 12px }   tickets', 'f-grey'], ['.zoo-btn { padding: 4px }    feeding, later', 'f-red']], 4, 'the last one wins', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: somebody has heard of layers. Now the order is fixed, whatever is loaded when. In the list, feeding stands after tickets. So feeding always wins. The bug can now be reproduced.">${fr([['@layer parts.tickets, parts.feeding', 'f-blue'], ['parts.tickets  .zoo-btn { 12px }', 'f-grey'], ['parts.feeding  .zoo-btn { 4px }', 'f-red']], 4, 'stable, and wrong', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: then we turn the list round! Now the ticket button is right, and the one for the feeding times is too large. With one name for two things, there is no right order.">${fr([['@layer parts.feeding, parts.tickets', 'f-blue'], ['parts.feeding  .zoo-btn { 4px }', 'f-grey'], ['parts.tickets  .zoo-btn { 12px }', 'f-green']], 12, 'and now feeding is wrong', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the package gives each version names of its own. Two buttons, two classes, no quarrel. Both versions stand side by side, and both take their green from the shell.">${fr([['parts  .btn_34 { 12px }   tickets', 'f-green'], ['parts  .btn_31 { 4px }    feeding', 'f-grey']], 12, 'each rule only hits its own button', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the old map from 2021 comes back. Its CSS is in no layer and says that buttons have no padding. No layer beats every layer, and even the class does not help.">${fr([['parts  .btn_34 { 12px }   tickets', 'f-grey'], ['no layer:  button { padding: 0 }', 'f-red']], 1, 'whatever is in no layer beats everything', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the build puts the CSS of all parts into one common layer, also that of the old map. Within a layer, a class counts more than a bare element, so the button is right again. The check still reports it: button also hits the others.">${fr([['parts  button { padding: 0 }    the map', 'f-yellow'], ['parts  .btn_34 { 12px }         tickets', 'f-green']], 12, 'wrapped, and reported', 'd-good')}</g>`
    }],
    bigPicture: [
      'CSS knows no parts and no teams. Each rule applies to the whole page. If one app has one style sheet, that is no problem, because one team has it in hand. With six parts that are loaded in any order, each of them can change all the others. And it shows only on certain ways through the page, which is why such bugs are found late.',
      { figure: 'two' },
      'The second question is what is shared **when**. A design system as a common module at run time sounds tempting: one release, and all six parts have the new button. But also: one mistake, and all six have the mistake. So only the small, calm things are shared at run time, the names of the colours above all. The components are built in.'
    ],
    stepsIntro: ['Ottoline looks after the design system, Percival after the feeding times. All combinations of this guide were calculated with jsdom 31, an imitated browser that follows the rules for layers; that was checked beforehand with eleven small cases. The code has ten tests, plus one for React. No real browser was used.'],
    steps: [
      {
        title: 'separate the card from the brushes',
        body: [
          'The shell delivers once: the names (`--zoo-action`, `--zoo-gap-2`), the fonts, the reset, and one line with the order of the layers. The parts deliver **none** of these. If each of the six had its own reset, the last one would win, and if each had its own fonts, they would be loaded six times.',
          'The components come as a package, and each team decides when to upgrade. A button uses `var(--zoo-action)` and knows no colour itself. If the zoo changes its green, that is one release of the shell, and all versions of the button are green at once.',
          'Why not the theme by React context? Because it would have to be the same copy for all, in the same version. CSS variables go through everything: two versions of the package, two versions of React, and also the part written in Vue.'
        ]
      },
      {
        title: 'find the small button',
        body: [
          { figure: 'order' },
          'What had happened: tickets uses version 3.4 of the package, feeding times 3.1. In both, the class is called `.zoo-btn`, but with different distances. CSS decides by layer, then by specificity, and if both are equal, by the **order**. And the order depends on where the visitor has clicked first.',
          'The tickets team could not find this. On their computer, only their part is running.'
        ]
      },
      {
        title: 'put layers in order',
        body: [
          { figure: 'layers' },
          'The very first line of CSS in the shell is `@layer reset, tokens, ui, parts;`. From then on, a part always beats the reset, whichever comes later. This line has to come **before** all others. If a part arrives earlier, its layer is already registered, and the line cannot change that any more.',
          'Nobody should have to remember to write their CSS into a layer. The build does it: ten lines wrap the CSS of each part in `@layer parts`. Since a forgotten file in no layer beats everybody, this is not a detail.',
          { callout: { kind: 'warn', paras: ['With `!important`, the order turns round: an important rule in the **weakest** layer beats an important one in the strongest. So it is no emergency exit any more. In the lab, `h2 { margin: 0 !important }` in the reset could no longer be overruled by any part.'] } }
        ]
      },
      {
        title: 'and why this is not enough',
        body: [
          { figure: 'names' },
          'Layers sort. They do not separate. The first idea was one layer for each part, `parts.tickets` and `parts.feeding`. But both rules still hit both buttons, and now it is always the same one that wins. It even makes one thing worse: a layer counts more than the selector. So a bare `button` in a later part beats the class in an earlier one. In the test, this brought the old mistake back. That is why there is only **one** layer for all parts.',
          { stepper: 'button' },
          'What separates is a name. With CSS Modules it is made by the build, from the content or from the version. Whoever writes classes by hand puts the version in front: `.zoo3-btn`. Tailwind has `prefix(...)` for this. With it, the utilities and the variables get the prefix, and one leaves out the import of `preflight.css` in the parts.'
        ]
      },
      {
        title: 'forbid what goes beyond the fence',
        body: [
          'A check reads the CSS of each part before it is released. Not allowed are: bare elements such as `button` or `h2`, `*` and `:root`, `!important`, fonts, and the setting of names that belong to the shell. `.card h2` is fine, for it stays inside of its own card.',
          'Three things are often forgotten, since CSS Modules do not cover them all: `@keyframes`, names of variables and `@font-face` are valid for the **whole** page. Two parts with `@keyframes spin` share one animation, that of the later one. So: `feeding-spin`, `--feeding-gap`.',
          'If you want an additional fence: `@scope (.part-feeding)` only lets rules apply inside of an element. It has worked in all current browsers since March 2026. Keep the names anyway, for as long as you have visitors with older ones.'
        ]
      },
      {
        title: 'try all orders',
        body: [
          'The test that would have found the small button: put the shell and four live parts together, in every order, and compare how the marked elements look. With four parts, there are 24 orders. That takes seconds, because it needs no pictures: `getComputedStyle` is enough.',
          'It runs with the parts that are **live** now, plus the one that is to be released. So it finds what the team alone cannot see.',
          { table: { title: 'What was tried out', head: ['Setup', 'Ticket button', 'The other one'], rows: [
            ['Same class, tickets loaded first', '4 px, wrong', '4 px'],
            ['Same class, feeding loaded first', '12 px', '12 px, wrong'],
            ['A layer for each, feeding last', '4 px, wrong', '4 px'],
            ['Own names', '12 px', '4 px'],
            ['Plus the old map in no layer', '0 px, wrong', '0 px, wrong'],
            ['The old map in the common layer', '12 px', '4 px']
          ] } },
          'In React 19 there is help with the order: `<link rel="stylesheet" precedence="ui">` and `<style href precedence>`. React puts the sheets into groups and loads each only once. In the test, a `ui` sheet that came late was put in front of the parts. It does this per group, so it does not replace the names either.'
        ]
      },
      {
        title: 'keep the versions close together',
        body: [
          { figure: 'alias' },
          'Two versions side by side are allowed, five are not. So there is a page that shows for each part which version is live, and since when. Next to it stands the agreement: the newest and the one before. Whoever is further back gets help, not a telling-off: a script that does the renaming, and an hour with Ottoline.',
          'Tokens are deleted last. A missing variable gives no error, the colour is simply gone. In a dark corner of the page, nobody notices that for weeks. The check collects all names from the CSS that is live and compares them with what the shell offers.'
        ]
      }
    ],
    stepsAfter: [
      'If you explain this in an interview, begin with the split: names at run time from the shell, components as a package. Then tell the story of the button whose size depended on the way through the page. From that, layers and names follow by themselves, and you can say in one sentence each what they are for.',
      'And do not overlook the simple case. If all parts are in one repository and are released together, then one version of the package is enough, and none of this drift arises. The effort described here is the price for teams that really do release on their own.'
    ],
    staffIntro: 'A staff-level answer adds four things: how to change over without a big day, what speaks for loading at run time after all, how much duplicate CSS costs, and who has the last word on the look.',
    staffPoints: [
      { title: 'From an old page to layers', body: [
        'If one puts only the new parts into layers, they lose against everything old, since that is in no layer. So begin with the **old**: one wraps the existing style sheet in a weak layer, with `@import url(old.css) layer(old)`, and puts it at the front of the list. Then it loses against everything new, and one can clear it away piece by piece.',
        { callout: { kind: 'staff', paras: ['Before that, look for `!important` in the old CSS. In a weak layer, these rules suddenly become stronger than before. At the zoo there were 340 of them. First they got rid of those that hit elements in new parts, and only then did they switch over.'] } }
      ] },
      { title: 'When loading at run time is right after all', body: [
        'For something that exists exactly **once** on the page and has to be the same everywhere: the header, the cookie banner, the place in which messages appear. That is not a library but a part like any other, with an owner and a way back. The button is not such a thing. It exists a hundred times, inside of other people\'s code, and nobody can test all of those places before a release.'
      ] },
      { title: 'What does it cost to have it twice?', body: [
        'Six parts with their own button mean six times the CSS of the button. With one file per component, that is a few kilobytes, compressed far less, since the same thing repeats. Measure it before somebody builds a machine to avoid it. What really costs something are six copies of fonts, icons and a complete utility file, and those are avoided by the split from step 1.'
      ] },
      { title: 'Who has the last word?', body: [
        'Percival\'s team needs a button that does not exist. Option one: wait for the design system. Option two: build it itself, in its own part, with the names of the shell. I would always allow the second, and count such cases. If three teams build the same thing, it moves into the package. A design system that forbids becomes something to be got around.'
      ] }
    ],
    walks: [
      { label: 'base.css: all that the shell delivers', lang: 'css',
        code: `/* the very first line of CSS on the page */
@layer reset, tokens, ui, parts;

@layer reset {
  *, ::before, ::after { box-sizing: border-box; }
  h1, h2, h3, p { margin: 0; }
  button { padding: 0; border: 0; font: inherit; }
}

@layer tokens {
  :root {
    --zoo-action: light-dark(#005a3c, #7fd8b0);
    --zoo-on-action: light-dark(#fff, #00291b);
    --zoo-gap-2: 8px;
    --zoo-brand: var(--zoo-action);      /* old name, until 30 June */
  }
}`,
        notes: [
          'It stands in the `<head>` as a `<style>` or as the first `<link>`, before any part can load anything.',
          'The parts only read these names. The check forbids them to set one.',
          '`light-dark()` needs `color-scheme: light dark` on the root element.'
        ] },
      { label: 'partCss.js: check and wrap, in the build of each part', lang: 'js',
        code: `// In the build of every part. name = 'feeding'
import postcss from 'postcss';

const GLOBAL = /^(\\*|:root|[a-z])/i;                  // begins with *, :root or a bare element

export function check(css, name) {
  const bad = [], say = (node, text) => bad.push(\`\${node.source.start.line}: \${text}\`);
  const mine = new RegExp(\`^(--)?\${name}-\`);
  postcss.parse(css).walk(node => {
    if (node.type === 'decl') {
      if (node.important) say(node, '!important turns the order of the layers round');
      if (node.prop.startsWith('--') && !mine.test(node.prop)) say(node, \`\${node.prop} belongs to somebody else\`);
    }
    if (node.type === 'atrule') {
      if (node.name === 'font-face') say(node, 'fonts come from the shell');
      if (node.name === 'layer') say(node, 'the build sets the layer');
      if (node.name === 'keyframes' && !mine.test(node.params)) say(node, \`@keyframes \${node.params} has no name of its own\`);
    }
    if (node.type === 'rule' && node.parent.name !== 'keyframes') {
      for (const s of node.selectors) if (GLOBAL.test(s)) say(node, \`"\${s}" also hits the others\`);
    }
  });
  return bad;
}

// One layer for all parts together. With a layer for each, a bare "button" in a
// later one would beat every class in an earlier one.
export function wrap(css) {
  const root = postcss.parse(css);
  const layer = postcss.atRule({ name: 'layer', params: 'parts', nodes: [] });
  layer.append(root.nodes);
  return postcss.root({ nodes: [layer] }).toString();
}

// Which names from the shell does this part need?
export function tokensUsed(css) {
  return [...new Set([...css.matchAll(/var\\(\\s*(--zoo-[\\w-]+)/g)].map(m => m[1]))].sort();
}`,
        notes: [
          'First `check`, then `wrap`. PostCSS is already in most builds, so this is no new tool.',
          'The test gives it twelve lines with ten mistakes, and compares the complete list.',
          '`tokensUsed` is run over the CSS of all live parts before the shell removes a name.'
        ] },
      { label: 'orders.js: every order, the same look?', lang: 'js',
        code: `// Does a page look the same, whatever order the parts are loaded in?
import { JSDOM } from 'jsdom';

const orders = list => list.length < 2 ? [list]
  : list.flatMap((x, i) => orders(list.toSpliced(i, 1)).map(rest => [x, ...rest]));

function look(html, sheets, props) {
  const { window } = new JSDOM(sheets.map(css => \`<style>\${css}</style>\`).join('') + html);
  return [...window.document.querySelectorAll('[data-look]')].map(el => {
    const style = window.getComputedStyle(el);
    return \`\${el.dataset.look}: \${props.map(p => \`\${p} \${style.getPropertyValue(p)}\`).join(', ')}\`;
  });
}

export function looks(html, shellCss, parts, props = ['padding-top', 'color', 'margin-top']) {
  const seen = new Map();
  for (const order of orders(Object.keys(parts))) {
    const result = look(html, [shellCss, ...order.map(n => parts[n])], props).join('\\n');
    seen.set(result, [...(seen.get(result) ?? []), order.join(' > ')]);
  }
  return seen;                                         // one entry: the order does not matter
}`,
        notes: [
          'One entry in the result means: the order does not matter. Two mean that there is a way to the small button.',
          'It says nothing about whether the look is **right**. For that one still needs pictures, or a fixed expected value as in some of the tests.',
          'jsdom calculates colours, distances and layers, but no sizes on the screen.'
        ] },
      { label: 'button.module.css and Tailwind in a part', lang: 'css',
        code: `/* @zoo/ui 3.4: the build makes btn_34ab out of .btn */
.btn {
  padding: 12px 20px;
  color: var(--zoo-on-action);
  background: var(--zoo-action);
}

/* a part that uses Tailwind 4: no preflight, everything with a prefix */
@layer theme, utilities;
@import "tailwindcss/theme.css" layer(theme) prefix(feed);
@import "tailwindcss/utilities.css" layer(utilities) prefix(feed);`,
        notes: [
          'The lower half comes from the documentation of Tailwind and was not run here.',
          'If the build wraps this in `parts`, it becomes `parts.utilities`. Two parts with Tailwind then share this layer, and it is the prefix that keeps them apart.'
        ] },
      { label: 'what came out', lang: 'text',
        code: `padding-top of the two buttons, every order calculated

same class, no layers
   tickets > feeding        tickets 4px    feeding 4px
   feeding > tickets        tickets 12px   feeding 12px
same class, a layer for each, tickets then feeding
   every order              tickets 4px    feeding 4px
names of their own, one common layer
   every order              tickets 12px   feeding 4px
and the old map, button { padding: 0 }
   in no layer              tickets 0px
   in a layer of its own    0px or 12px, depends on the order
   in the common layer      tickets 12px

React 19.3, <style href precedence>, two parts, one comes late
   before    ui-3.4, tickets
   after     ui-3.4, ui-3.1, tickets, feeding`,
        notes: ['The last lines show what `precedence` does: 3.1 came last and was put in front of `tickets`, into its group.'] }
    ],
    demos: [
      {
        title: 'Which button do you get?',
        intro: 'Choose the way through the zoo and the kind of names. Both buttons are drawn as the rules demand.',
        markup: `<div class="demo-controls"><label>First looked at <select class="zb-first"><option value="t">tickets</option><option value="f">feeding times</option></select></label><label>Names <select class="zb-names"><option value="same">both .zoo-btn</option><option value="own">names of their own</option></select></label><label><input type="checkbox" class="zb-layer"> a layer for each: tickets, then feeding</label><label><input type="checkbox" class="zb-old"> the old map without a layer</label></div>
          <div class="demo-stage"><div class="zb-row"><span class="zb-b zb-t">Buy tickets</span><span class="zb-b zb-f">Remind me</span></div></div><p class="demo-readout zb-read" aria-live="polite"></p>`,
        css: '.zb-row{display:flex;gap:24px;align-items:center;min-height:60px;flex-wrap:wrap}.zb-b{background:#005a3c;color:#fff;border-radius:6px;font-weight:600;display:inline-block}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const own = $('.zb-names').value === 'own', layer = $('.zb-layer').checked, old = $('.zb-old').checked, last = layer ? 4 : $('.zb-first').value === 't' ? 4 : 12; let t = own ? 12 : last, f = own ? 4 : last; if (old && layer) t = f = 0;
            for (const [s, p] of [['.zb-t', t], ['.zb-f', f]]) $(s).style.padding = `${p}px ${p * 1.7}px`;
            const wrong = [t !== 12 && 'the ticket button', f !== 4 && 'the feeding button'].filter(Boolean); G.put($('.zb-read'), `Tickets ${t} px (should be 12), feeding ${f} px (should be 4). ${!wrong.length ? 'Both are right, whatever you choose first.' : `Wrong: ${wrong.join(' and ')}. ${old && layer ? 'The old map is in no layer and beats all layers.' : layer ? 'The order is fixed now, but one name cannot mean two things.' : 'Now look at the other one first.'}`}`); }
          for (const c of ['.zb-first', '.zb-names', '.zb-layer', '.zb-old']) $(c).addEventListener('change', show); show();
        },
        read: 'Try to get both right with layers alone. Then switch on the old map, once with and once without layers: without them, its bare "button" is weaker than a class.'
      },
      {
        title: 'Check my CSS',
        intro: 'Type CSS for the part "feeding", one rule per line. The check says what would hit others.',
        markup: `<div class="demo-controls"><label class="cc-l">CSS of the part<textarea class="cc-in" rows="7" spellcheck="false"></textarea></label></div>
          <div class="demo-stage"><ul class="cc-list"></ul></div><p class="demo-readout cc-read" aria-live="polite"></p>`,
        css: '.cc-l{display:grid;gap:4px;width:100%}.cc-in{width:100%;font:13px/1.5 var(--mono, monospace)}.cc-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s); $('.cc-in').value = '.card h2 { margin: 0; }\nh2 { margin: 0; }\n.price { color: var(--zoo-action); }\n:root { --zoo-action: hotpink; }\n.big { padding: 9px !important; }\n@keyframes spin { to { rotate: 1turn; } }';
          function show() { const found = []; $('.cc-in').value.split('\n').forEach((line, i) => { const say = t => found.push(`Line ${i + 1}: ${t}`), text = line.trim(), at = /^@([\w-]+)\s*([\w-]*)/.exec(text); if (!text) return; if (at) { if (at[1] === 'font-face') say('fonts come from the shell'); if (at[1] === 'keyframes' && !at[2].startsWith('feeding-')) say(`@keyframes ${at[2]} is valid for the whole page`); } else for (const s of text.split('{')[0].split(',')) if (/^(\*|:root|[a-z])/i.test(s.trim())) say(`"${s.trim()}" also hits the others`); if (/!important/.test(text)) say('!important turns the layers round'); for (const m of text.matchAll(/(?:^|[{;])\s*(--[\w-]+)\s*:/g)) if (!m[1].startsWith('--feeding-')) say(`${m[1]} belongs to somebody else`); });
            G.put($('.cc-list'), found.map(t => G.el('li', {}, t))); G.put($('.cc-read'), found.length ? `${found.length} ${found.length === 1 ? 'thing goes' : 'things go'} beyond the fence.` : 'Everything stays inside of the part.'); }
          $('.cc-in').addEventListener('input', show); show();
        },
        read: 'Get the list down to zero without losing what the lines were for. This little check reads line by line; the one in the guide understands real CSS.'
      }
    ],
    mistakes: [
      { wrong: 'Loading all components at run time from one place.', right: 'One mistake hits all parts at once. Share the names, build in the components.' },
      { wrong: 'Each part brings its own reset.', right: 'The last one wins. One reset, from the shell, in the weakest layer.' },
      { wrong: '"We have `@layer`, so nothing can happen."', right: 'Layers sort, they do not separate. Two versions need two names.' },
      { wrong: 'Leaving one old file outside of the layers.', right: 'It beats everything. The build wraps every part, also the old one.' },
      { wrong: '`!important` as an emergency exit.', right: 'In layers it works the wrong way round.' },
      { wrong: 'Testing each part only by itself.', right: 'Put the live parts together in each order.' },
      { wrong: 'Deleting a token, because it is no longer used in the main branch.', right: 'What counts is what is live. A missing variable gives no error.' }
    ],
    say: [
      'I split the design system in two. Tokens, fonts, reset and the order of the layers come once from the shell at run time, so a new brand colour needs no release from any team. The components are a versioned package that each team builds in, so a mistake in it hits one part and not all.',
      'All CSS is valid for the whole page. If two parts have the same class in different versions, the one that was loaded last wins, so the look depends on where the visitor has clicked. That is why each version has class names of its own, through CSS Modules or a prefix.',
      'In addition, there are layers: `reset, tokens, ui, parts`, declared in the very first line, and the build puts all parts into the layer `parts`. That fixes who beats whom between shell and parts. But it does not separate the parts, and whatever is in no layer beats all of them. And `!important` turns the order round.',
      'A check in the pipeline forbids bare element selectors, foreign tokens and global names. A test puts the live parts together in every order and compares the calculated styles. Versions may differ by one, there is a page that shows this, and tokens are only removed when no live part reads them any more.'
    ],
    follow: [
      ['Why not Shadow DOM? It really separates.', 'It does, and for a widget on foreign pages I would take it. Within one website it separates too much. `aria-labelledby` and `<label for>` do not reach across the border, dialogs and menus that are attached to the `body` lose their styles, and fonts and the reset have to be thought of again for each part. CSS variables go through, so the tokens would work. If names and layers are enough, they are the smaller tool.'],
      ['How do you handle two versions of the design system with different tokens?', 'Version 4 reads new names, version 3 the old ones. The shell offers both, and the old ones point to the new ones, so that both look the same green. This only works if the names say what a colour is **for** and not what it looks like. `--zoo-action` can be pointed somewhere else, `--zoo-green-600` cannot. If a value really has no match, then version 3 keeps its old value, and the difference is a reason to move on.'],
      ['Does the order of layers also work with CSS that is loaded late?', 'Yes, that is exactly what they are for. The names are registered by the first line, and whatever comes later is sorted into them. Only layers that nobody has named beforehand are put at the end, in the order in which they arrive. This happens for example if a part brings a library with layers of its own. If the build wraps the whole part, these also end up inside of `parts`, and can do no harm to the shell.'],
      ['What about CSS-in-JS that writes its styles at run time?', 'Many of these libraries make their own class names, so they separate well. But they often put their style element at the end of the head, in no layer, and beat everything. Look for an option for the place and for a layer. And with two copies of the library, two counters run side by side and can produce the same names, unless one sets a prefix for each part. On the server, all of this has to be right as well.'],
      ['How do you check that a new version of the button looks right in all parts?', 'The package has its own pictures for each component and each state. That covers most of it. For the parts, a robot opens a change with the new version in each repository, and the pictures of the most important pages of that part are compared. The team only sees its own differences and decides. What I would not do is one large test for the whole site that is red for everybody because one part has moved by a pixel.']
    ],
    quiz: [
      ['Two parts have `.zoo-btn` with different padding, no layers. Who wins?', 'The one that was loaded last. So it depends on the way through the page.'],
      ['Now each has a layer of its own, with a fixed list. Is the bug gone?', 'It is always the same now. One of the two buttons is still wrong.'],
      ['`button { padding: 0 }` is in no layer, `.btn_34 { padding: 12px }` is in `parts`. Who wins?', 'The bare `button`. No layer beats every layer.'],
      ['Two important rules, one in `reset`, one in `parts`. Who wins?', 'The one in `reset`. With `!important`, the order is turned round.'],
      ['The brand colour changes. Who has to release?', 'Only the shell. All versions of the components read the token.'],
      ['Which names in CSS Modules are easily forgotten?', 'Variables, fonts, and depending on the setup `@keyframes`. They are valid for the whole page.'],
      ['When may a token be deleted?', 'When no part that is live reads it any more.']
    ],
    takeaways: [
      'Names at run time, components as a package.',
      'CSS is valid for the whole page, and the last one wins.',
      'Layers sort, names separate.',
      'No layer beats every layer.',
      'With !important, the order turns round.',
      'The build wraps and checks, not the people.',
      'Try the live parts in every order.',
      'Delete tokens last.'
    ],
    related: ['design-system-component-library', 'mfe-react-version-skew', 'mfe-cross-communication', 'mfe-cut-lcp-pdp', 'cascade-layers-third-party'],
    staff: [
      'First put the old CSS into a weak layer, then the new.',
      'Run-time sharing only for what exists once.',
      'Measure duplicate CSS before you fight it.',
      'Three teams with the same own button: into the package.'
    ],
    sources: [
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@layer'],
      ['MDN: @scope', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@scope'],
      ['MDN: introduction to the cascade', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade'],
      ['W3C: CSS Cascading and Inheritance Level 5', 'https://www.w3.org/TR/css-cascade-5/'],
      ['React: style, href and precedence', 'https://react.dev/reference/react-dom/components/style'],
      ['Tailwind CSS: Preflight, and how to leave it out', 'https://tailwindcss.com/docs/preflight'],
      ['PostCSS: API', 'https://postcss.org/api/']
    ],
    portal: {
      good: [
        'Shell once at run time: tokens, fonts, reset, `@layer reset, tokens, ui, parts;` as the first line. Components as a versioned package per remote. The same class in two versions makes the look depend on **load order**; layers alone make it stable but still wrong for one side. Only own names (CSS Modules, version prefix) separate.',
        'Unlayered CSS beats every layer, `!important` reverses the order. The build wraps all remotes in one `@layer parts` (one layer per remote lets a bare `button` in a later one beat classes) and rejects bare elements, foreign tokens, global keyframes and fonts. Test all load orders of the live remotes with `getComputedStyle`.'
      ],
      code: { lang: 'js', tags: ['CSS', '@layer', 'design tokens', 'microfrontends'], src: "const GLOBAL = /^(\\*|:root|[a-z])/i;           // *, :root, or a bare element\n\nfunction check(css, name) {\n  const bad = [], mine = new RegExp(`^(--)?${name}-`);\n  postcss.parse(css).walk(node => {\n    if (node.type === 'decl' && node.important) bad.push('!important');\n    if (node.type === 'decl' && node.prop.startsWith('--') && !mine.test(node.prop)) bad.push(node.prop);\n    if (node.type === 'rule' && node.parent.name !== 'keyframes')\n      bad.push(...node.selectors.filter(s => GLOBAL.test(s)));\n  });\n  return bad;\n}\nfunction wrap(css) {                          // one layer for all remotes\n  const layer = postcss.atRule({ name: 'layer', params: 'parts', nodes: [] });\n  layer.append(postcss.parse(css).nodes);\n  return postcss.root({ nodes: [layer] }).toString();\n}" }
    }
  });
})();
