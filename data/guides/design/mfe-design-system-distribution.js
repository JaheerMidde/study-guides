(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-design-system-distribution', {
    schema: 3,
    id: 'mfe-design-system-distribution',
    track: 'design',
    order: 28,
    level: 'Hard',
    title: 'Distribute a design system across remotes without CSS wars or version drift',
    concepts: ['microfrontends', 'css', 'design-systems', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can give six independently released parts the same look, without their styles overwriting each other.',
    ask: ['Should all look the same at every moment, or is a week of difference all right?', 'Who may change the colours?', 'Do several parts stand on one page?', 'Are there old parts with old CSS?'],
    plain: 'Six teams use the same button from the design system, but not all in the same version. On the start page it is round. You click into the account and back again, and now it is square. Nobody has changed anything. After a reload it is round again. What is happening here?',
    start: {
      know: 'You know CSS custom properties, `@layer`, and that a page can be made of parts from several teams.',
      need: 'CSS has no borders. Each rule applies to the **whole page**, no matter which team brought it. If two parts bring the same class in two versions, the one loaded **last** wins. So the names have to be different, or the thing has to exist only once.'
    },
    words: [
      ['Design token', 'A name for a value, such as `--action`.'], ['Cascade', 'The rules by which CSS decides who wins.'], ['Specificity', 'How exact a selector is.'], ['Order', 'With a tie, the last one wins.'], ['Reset', 'Sets the browser styles back.'], ['CSS Modules', 'The build gives each class a unique name.'], ['@layer', 'Sorts CSS into levels with a fixed order.'], ['Version drift', 'The parts grow apart.'], ['Load order', 'In which sequence the parts were loaded.']
    ],
    big: [
      { figure: 'split' },
      { ordered: ['What once, what per part?', 'Why the button changes.', 'Names of their own.', 'Layers bring order.', 'Forbid what goes beyond the border.', 'Keep the versions close.'] }
    ],
    lesson: [
      {
        title: 'What once, what per part?',
        body: [
          'A design system consists of two kinds of things. Treat them differently:',
          { word: ['Design token', 'Colours, distances, fonts. They come **once** from the shell at run time. If the brand colour changes, the shell is released, and all parts have it at once.'] },
          { table: { title: 'Who brings what?', head: ['Thing', 'How', 'Why'], rows: [
            ['tokens, fonts, reset', 'once, from the shell', 'must be the same everywhere at once'],
            ['Button, Field, Dialog', 'built into each part', 'a mistake only hits one part']
          ] } },
          'Why not load the buttons at run time from one place, too? Because then one mistake in the button breaks **all** parts at the same second, and no team can hold on to its old version.',
          { play: { id: 'tokens', title: 'Try it: one release, all parts', js: "const page = { '--action': '#2456d6' };                       // from the shell, once\nconst parts = { search: 'ds 3.1', basket: 'ds 3.2', account: 'ds 3.1' };\nconst button = part => part + ' (' + parts[part] + '): background var(--action) = ' + page['--action'];\nconsole.log(Object.keys(parts).map(button).join('\\n'));\npage['--action'] = '#1c7a45';                                  // one release of the shell\nconsole.log(Object.keys(parts).map(button).join('\\n'));", task: 'What would be necessary if each part had built in the colour?' } },
          { think: { q: 'May the shell simply remove a token that nobody needs any more?', a: 'Only if no **live** part reads it. If a variable is missing, there is no error. The colour is just gone.' } }
        ]
      },
      {
        title: 'Why the button changes',
        body: [
          { word: ['Cascade', 'If several rules fit an element, CSS decides in this order: layer, then specificity, then …'] },
          { word: ['Order', '… **the last one wins**. Basket brings `.ds-button { border-radius: 20px }`, account brings `.ds-button { border-radius: 0 }`. The same class, the same weight.'] },
          { word: ['Load order', 'So it depends on which part was loaded last. And this depends on where the visitor has clicked:'] },
          { stepper: 'order' },
          { play: { id: 'last', title: 'Try it: two ways through the page', js: "const css = { basket: '.ds-button: round (3.2)', account: '.ds-button: square (3.1)' };\nfunction visit(...way) {\n  const loaded = [];\n  for (const part of way) if (!loaded.includes(part)) loaded.push(part);        // each file once\n  return way.join(' > ').padEnd(28) + 'basket shows ' + css[loaded.at(-1)];\n}\nconsole.log(visit('basket'));\nconsole.log(visit('basket', 'account', 'basket'));\nconsole.log(visit('account', 'basket'));", task: 'Why does nobody find this mistake in the tests of the basket team?' } },
          { think: { q: 'And why is it all right again after a reload?', a: 'Then only the CSS of the present page is loaded, and in another order. So such reports sound like "sometimes".' } }
        ]
      },
      {
        title: 'Names of their own',
        body: [
          { word: ['CSS Modules', 'If the names are different, nothing can meet. The build does this by itself: `.button` becomes `.button_3a9f`. Another version of the package gets another name.'] },
          { play: { id: 'names', title: 'Try it: unique names', js: "const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).slice(-5); };\nconst name = (cls, version) => 'ds-' + cls + '_' + hash(cls + '@' + version);\nconst rules = new Map();\nfor (const [part, version, look] of [['basket', '3.2.0', 'round'], ['account', '3.1.0', 'square'], ['search', '3.2.0', 'round']])\n  rules.set(name('button', version), look + ', used by ' + part);\nfor (const r of rules) console.log(...r);", task: 'Basket and search share a name. Is this a danger or an advantage?' } },
          'It is the same with everything that applies to the whole page: `@keyframes`, `@font-face` names, custom properties, and `id`s. All need a prefix of the part.',
          { word: ['Reset', 'And a reset may exist only **once**, in the shell. If each part brings its own, `button { all: unset }` of one part hits the buttons of all others.'] },
          { think: { q: 'With Tailwind, all parts have the same class names such as `p-4`. Is this bad?', a: 'As long as all have the same settings, no: the rules are equal. With different versions or themes, yes. Then each part needs a prefix, and the reset (Preflight) has to be switched off in the parts.' } }
        ]
      },
      {
        title: 'How does the CSS of a part get into the page?',
        body: [
          'So far we have asked which rule wins. An equally important question is: **when** is the CSS there? If the HTML of the basket arrives before its CSS, visitors see bare text for a moment.',
          { table: { title: 'Three ways', head: ['Way', 'What happens', 'Price'], rows: [
            ['part loads its CSS when starting', 'the script inserts a `<link>`', 'flicker, because the script comes first'],
            ['the server puts the `<link>` into the page', 'it knows from the list which parts are on it', 'the list must also name the CSS files'],
            ['React does it', '`<link rel="stylesheet" href="…" precedence="parts">` in the component. React waits with showing until it is loaded', 'needs React 19']
          ] } },
          'The third way is the most comfortable one. React puts the file into the `<head>`, only once even if ten components ask for it, and waits with this part until it is there. `precedence` gives the order.',
          { play: { id: 'css', title: 'Try it: who waits for what?', task: 'Let the basket load its CSS only after the script. What does one see for how long?', js: "const file = { html: 200, css: 350, script: 600 };            // ms until it has arrived\nconst ways = {\n  'script inserts the link': { shown: file.html, styled: file.script + (file.css - file.html) },\n  'link in the HTML':        { shown: Math.max(file.html, file.css), styled: file.css },\n};\nfor (const [name, w] of Object.entries(ways)) console.log(name.padEnd(24), 'visible at', w.shown, 'ms, styled at', w.styled, 'ms, bare for', Math.max(0, w.styled - w.shown), 'ms');" } },
          'What happens when a part **disappears** again, for example when changing the page? Mostly its CSS stays in the page. That is all right as long as it is well wrapped: unique names, own layer. It is bad if it contains a rule for `h1`.',
          { think: { q: 'The same `ds.css` is asked for by five parts, in three versions. What do you check?', a: 'Whether these are five files or one. Tokens should come once from the shell. Of the components each part brings only what it uses, with its own names.' } }
        ]
      },
      {
        title: 'Layers bring order',
        body: [
          { word: ['@layer', 'Layers fix once and for all who beats whom. The **first line** of the page says the order, from weak to strong:'] },
          { play: { id: 'layers', title: 'Try it: the order was fixed beforehand', html: '<p><button class="btn">Order</button></p>\n<style>\n@layer reset, tokens, ui, parts;\n@layer parts { .btn { border-radius: 20px } }\n@layer reset { button { border: 0; border-radius: 0; background: silver; padding: 10px } }   /* comes later, is weaker */\n@layer ui { .btn { background: gold; border-radius: 4px } }\n</style>', height: 110, task: 'Take `border-radius` out of all layers and write it below without a layer. Who wins now?' } },
          'But beware, this is not a cure for everything:',
          { list: ['Layers **sort**. They do not separate. Two versions of `.ds-button` in the same layer still fight.', 'CSS **without** a layer beats all layers. One old file is enough.', '`!important` turns the order round: there the weakest layer wins.'] },
          'So the build wraps **every** part completely into the layer `parts`, also the old ones.',
          { think: { q: 'So names or layers?', a: 'Both. Names separate the parts from each other. Layers fix who wins between shell, design system and parts.' } }
        ]
      },
      {
        title: 'Forbid what crosses the border',
        body: [
          { word: ['Specificity', 'A part may write what it likes, as long as it only hits its own things. A bare `h2 { … }` hits the whole page. So a check in the pipeline of each part:'] },
          { play: { id: 'lint', title: 'Try it: a small check', js: "const css = ['.basket-row { color: var(--text) }', 'h2 { margin: 0 }', ':root { --action: red }', '.basket-total { color: red !important }', '@keyframes spin {}', '#main .x {}'];\nfunction check(rule, part) {\n  if (/^@keyframes (?!PART-)/.test(rule.replace(part + '-', 'PART-'))) return 'keyframes without the name of the part';\n  if (/!important/.test(rule)) return '!important';\n  if (/^(:root|html|body|\\*)/.test(rule)) return 'hits the whole page';\n  if (/^[a-z]/.test(rule)) return 'a bare element';\n  if (/^#/.test(rule)) return 'an id of the page';\n  return null;\n}\nfor (const r of css) console.log(check(r, 'basket') ? 'NO ' : 'ok ', r.slice(0, 34).padEnd(36), check(r, 'basket') ?? '');", task: 'In reality `postcss` or Stylelint reads the CSS. Which further rule would you add?' } },
          'And a test that puts the **live** parts together, in several orders, and compares the calculated styles of a few buttons. If the order changes something, the borders are not tight.',
          { demo: 0 },
          { think: { q: 'Why not Shadow DOM? It really separates.', a: 'It does, and for a part of a foreign company it is good. The price: overlays, forms, fonts and accessibility links across the border become laborious.' } }
        ]
      },
      {
        title: 'Pictures that find what nobody looks for',
        body: [
          'A check of the CSS finds forbidden rules. It does not find that the button is now two pixels lower. For that you compare pictures:',
          { ordered: ['The pipeline opens the page with all **live** parts and the one new part.', 'It takes a picture of each part, with fixed data and without animations.', 'It compares with the picture from last time, pixel by pixel.', 'If something differs, a person looks at it and says "intended" or "mistake".'] },
          { play: { id: 'pixels', title: 'Try it: compare two pictures', task: 'Set the tolerance to 0. What does the alarm say about the third pair?', js: "const picture = (text) => text.trim().split('\\n').map(r => [...r.trim()].map(Number));\nconst before = picture('00000\\n09990\\n09990\\n00000');\nconst moved = picture('00000\\n00999\\n00999\\n00000');\nconst soft = picture('00000\\n09980\\n09990\\n00000');\nfunction differ(a, b, tolerance = 1) {\n  let n = 0;\n  a.forEach((row, y) => row.forEach((v, x) => { if (Math.abs(v - b[y][x]) > tolerance) n++; }));\n  return n;\n}\nfor (const [name, p] of Object.entries({ same: before, 'one pixel to the right': moved, 'softer edge': soft })) {\n  const n = differ(before, p);\n  console.log(name.padEnd(24), n, 'points differ', n > 0 ? '-> show it to a person' : '-> fine');\n}" } },
          "Such tests are strict and get on people's nerves if they are done badly. Three things help: always the same browser in the same image, the same fonts, and only small pieces instead of whole pages. A picture of the whole page changes every day.",
          'Whose pictures are they? The basket team looks after pictures of the basket. The platform team only looks after one: the button of the design system **inside** each part. If this one looks different in one part, somebody has crossed a border.',
          { think: { q: 'Every pull request shows twenty changed pictures, and everybody simply presses "accept". What do you change?', a: 'Fewer and smaller pictures, fixed data, no dates and no animations in them. A check that is always confirmed is no check.' } }
        ]
      },
      {
        title: 'Keep the versions close',
        body: [
          { word: ['Version drift', 'That the parts have different versions is wanted: each releases when it likes. But if one stays behind by two years, the page looks patched together.'] },
          { list: ['A rule: at most one large version apart.', 'A page that shows for each part which version is live.', 'Update requests that a robot opens by itself (Renovate).', 'Breaks only with a codemod.'] },
          { play: { id: 'drift', title: 'Try it: who is behind?', js: "const newest = 5;\nconst live = { search: '5.2.0', basket: '4.9.1', account: '3.0.4', product: '5.1.0' };\nfor (const [part, v] of Object.entries(live)) {\n  const behind = newest - Number(v.split('.')[0]);\n  console.log(part.padEnd(8), v, behind === 0 ? 'fine' : behind === 1 ? 'soon' : 'TOO OLD, ' + behind + ' behind');\n}", task: 'What do you do with `account`: force them, or ask what holds them up?' } },
          { demo: 1 },
          { think: { q: 'The button gets a new shape. For three weeks there are both on the page. Bad?', a: 'Usually not. Visitors hardly notice small differences. For a new brand, prepare it in the tokens, and change over all at once with **one** release of the shell.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Styles written at run time', body: [
        'Some CSS-in-JS libraries write their rules into the page while drawing. Then the order depends on what was drawn first. They must write into a layer, and with a prefix per part.'
      ] },
      { title: 'Overlays', body: [
        'A dialog of a part should lie above everything. With `<dialog>` and `popover` it lies in the top layer, and nobody has to fight about `z-index` any more.'
      ] },
      { title: 'Icons', body: [
        'As single components in the package and not as a font. A font would again be something that applies to the whole page.'
      ] },
      { title: 'Dark mode', body: [
        'The shell sets `data-theme` on `<html>`. The parts only use tokens and therefore need to know nothing of it.'
      ] }
    ],
    walk: [
      'What the shell sends in the very first CSS:',
      { code: { label: 'shell.css', lang: 'css', src: "@layer reset, tokens, ui, parts;                   /* the first line of the page */\n\n@layer reset { *, *::before, *::after { box-sizing: border-box; } button { font: inherit; } }\n@layer tokens {\n  :root { --action: #2456d6; --on-action: #fff; --text: #222; --surface: #fff; --radius: 8px; }\n  [data-theme='dark'] { --action: #a9c1ff; --on-action: #10131c; --text: #eee; --surface: #1b1e27; }\n}" } },
      'And what happens in the build of each part: check, then wrap.',
      { code: { label: 'postcss-part.js', lang: 'js', src: "// a PostCSS plugin: every part uses it in its build\nexport function partPlugin({ part, tokens }) {\n  const own = name => name.startsWith(`${part}-`) || name.startsWith(`--${part}-`);\n  const inKeyframes = rule => rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name);\n  return {\n    postcssPlugin: 'part',\n    Once(root, { AtRule }) {\n      const bad = [];\n      root.walkRules(rule => {\n        if (inKeyframes(rule)) return;\n        for (const s of rule.selectors) {\n          if (/^(\\*|:root|html|body|#|[a-z])/i.test(s)) bad.push(`${s}: hits the whole page`);\n        }\n      });\n      root.walkDecls(d => {\n        if (d.important) bad.push(`${d.prop}: !important`);\n        if (d.prop.startsWith('--') && !own(d.prop)) bad.push(`${d.prop}: belongs to the shell`);\n        for (const [, name] of d.value.matchAll(/var\\((--[\\w-]+)/g)) {\n          if (!own(name) && !tokens.includes(name)) bad.push(`${name}: there is no such token`);\n        }\n      });\n      root.walkAtRules(/^(keyframes|font-face)$/, r => {\n        if (r.name === 'font-face' || !own(r.params)) bad.push(`@${r.name} ${r.params}: not allowed`);\n      });\n      if (bad.length > 0) throw new Error(`${part}:\\n${bad.join('\\n')}`);\n\n      const layer = new AtRule({ name: 'layer', params: 'parts' });      // everything into one layer\n      layer.append(root.nodes);\n      root.append(layer);\n    },\n  };\n}\npartPlugin.postcss = true;" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['tokens.includes(name)', 'Finds a removed or misspelt token before visitors see it.'],
        ["params: 'parts'", '**One** layer for all parts. With one per part, a later one would beat the earlier ones.'],
        ['throw new Error', 'The part cannot be built. So nothing gets live.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Loading the buttons from one place at run time.', right: 'Tokens once, components built in.' },
      { wrong: 'Each part brings its own reset.', right: 'One reset, from the shell, in the weakest layer.' },
      { wrong: '"We have `@layer`, so nothing can happen."', right: 'Layers sort. Only names separate.' },
      { wrong: 'One old file outside the layers.', right: 'It beats everything. The build wraps all.' },
      { wrong: 'Testing each part alone.', right: 'Put the live parts together, in several orders.' }
    ],
    say: [
      'I divide the design system. Tokens, fonts, reset and the order of the layers come once from the shell. The components are a package with versions that each part builds in. So a new brand colour needs one release, and a mistake in a button hits only one part.',
      'CSS applies to the whole page. If two parts have the same class in two versions, the one loaded last wins. So the look depends on where the visitor has clicked. Therefore each version has class names of its own.',
      'In addition there are layers. They fix who wins between shell and parts, but they do not separate the parts.',
      'A check in the pipeline forbids bare elements, foreign tokens and `!important`. And a test loads the live parts in several orders and compares the styles.'
    ],
    follow: [
      ['How do you measure whether the look is the same?', 'Pictures of the live page with all parts, compared with yesterday. And a page that lists the version per part. The second one is cheaper and usually enough.'],
      ['What if a part comes from another company?', 'Then Shadow DOM or an `<iframe>`. You cannot demand that they follow your check.'],
      ['How large does the CSS become if each part brings its button?', 'A few kilobytes per version. With CSS Modules, equal versions even have equal names and can be shared. This is a small price for independence.'],
      ['Who decides about a new token?', 'The design system team. A token is a promise to all. A value that only one part needs remains there, with the prefix of the part.'],
      ['How does the CSS of a part reach the page without flickering?', 'The server puts the `<link>` into the HTML, because it knows from the list which parts are on the page. Or React 19 does it: `<link>` with `precedence` in the component, and React waits for it.'],
      ['How do you notice that a part has changed the look of another one?', 'Pictures of small pieces, with all live parts together, compared at each release. And one picture of the common button inside each part.']
    ],
    quiz: [
      ['What comes once from the shell?', 'Tokens, fonts, reset and the order of the layers.'],
      ['Why does the button look different after clicking around?', 'Two versions of the same class, and the last loaded one wins.'],
      ['What separates the parts from each other?', 'Names of their own, for example through CSS Modules.'],
      ['What does `@layer` achieve?', 'A fixed order between shell, design system and parts.'],
      ['What beats all layers?', 'CSS without a layer.'],
      ['Why test in several orders?', 'So one finds rules that go beyond their part.'],
      ['What does `precedence` on a `<link rel="stylesheet">` do in React 19?', 'React puts it into the head, only once, in this order, and waits with the component until it is loaded.']
    ],
    takeaways: [
      'CSS knows no borders.',
      'Tokens once, components per part.',
      'Names separate, layers sort.',
      'The build watches the border.',
      'Different versions, but not far apart.'
    ],
    figures: [
      {
        id: 'split', viewBox: '0 0 360 180', title: 'Once, and per part',
        desc: 'Shell provides tokens for all; each part with own button version.',
        caption: 'Yellow exists once on the page. Green is in each part, in its own version.',
        svg: `${B(6, 8, 348, 50, 'f-yellow', 'shell: tokens, fonts, reset, layers', 'once')}${[['search', '5.2'], ['basket', '4.9'], ['account', '5.1']].map(([n, v], i) => `<rect class="f-grey" x="${6 + i * 119}" y="86" width="110" height="88" rx="8"/>` + T(61 + i * 119, 108, n, 'd-bold d-mid') + B(16 + i * 119, 120, 90, 44, 'f-green', 'Button', v) + A('M' + (61 + i * 119) + ' 60 V82')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'order', viewBox: '0 0 360 140', title: 'The last one wins',
        desc: 'basket loaded round; account loaded square; back in basket square.',
        svg: frames([[['basket: round'], 20, 'The visitor opens the basket. Its CSS is loaded: round.'], [['basket: round', 'account: square'], 0, 'They go to the account. Its CSS is added below: square.'], [['basket: round', 'account: square'], 0, 'Back in the basket. No CSS is loaded anew. The last rule is still that of the account, so the button is square here, too.']].map(([l, r, t], i) => [t, `${T(80, 14, 'CSS on the page', 'd-dim d-small d-mid')}${l.map((x, k) => B(4, 24 + k * 52, 160, 42, k === l.length - 1 ? 'f-yellow' : 'f-grey', x)).join('')}${T(270, 14, i === 1 ? 'account' : 'basket', 'd-dim d-small d-mid')}<rect class="${i === 2 ? 'f-red' : 'f-blue'}" x="205" y="46" width="130" height="44" rx="${r}"/>${T(270, 73, 'Order', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Load the parts in any order',
        intro: 'Both bring a button in their own version. Press in different orders.',
        markup: `<div class="demo-controls"><button type="button" data-p="0">Load basket (round)</button><button type="button" data-p="1">Load account (square)</button><button type="button" class="lo-x">Reload the page</button><label>Protection <select class="lo-m"><option value="0">the same class name</option><option value="1">names of their own</option></select></label></div><div class="demo-stage"><p>Button in the basket: <span class="lo-b">Order</span></p><p>Loaded: <span class="lo-l"></span></p></div><p class="demo-readout lo-r" aria-live="polite"></p>`,
        css: `.lo-b{display:inline-block;padding:8px 18px;background:var(--accent);color:var(--card);transition:border-radius .2s}`,
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['basket', 'account']; let L = [];
          function draw() { const own = $('.lo-m').value === '1', has = L.includes(0), last = own ? (has ? 0 : -1) : L.at(-1) ?? -1; $('.lo-b').style.borderRadius = last === 0 ? '20px' : '0'; $('.lo-b').style.opacity = last < 0 ? .4 : 1; G.put($('.lo-l'), L.map(i => N[i]).join(', ') || 'nothing'); G.put($('.lo-r'), last < 0 ? 'The CSS of the basket has not been loaded yet.' : last === 0 ? 'Round, as the basket team wants it.' : 'Square! The rule of the account wins in the basket.'); }
          for (const b of root.querySelectorAll('[data-p]')) b.addEventListener('click', () => { const p = +b.dataset.p; if (!L.includes(p)) L.push(p); draw(); }); $('.lo-x').addEventListener('click', () => { L = []; draw(); }); $('.lo-m').addEventListener('change', draw); draw();
        },
        read: 'First basket, then account. After that try the same with names of their own.'
      },
      {
        title: 'How many releases?',
        intro: 'What has to be released if this changes?',
        markup: `<div class="demo-stage"><b class="hr-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Only the shell</button><button type="button" data-a="1">Each part, when it likes</button><button type="button" class="hr-n">Next</button></div><p class="demo-readout hr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The brand colour', 0, 'It is a token. All parts have it at once.'], ['The button gets an icon on the left', 1, 'The component is built into each part.'], ['A new font', 0, 'Fonts are loaded once by the shell.'], ['A mistake in the dialog: the focus gets lost', 1, 'Unfortunately everywhere. So tell the teams, and open the update requests automatically.'], ['The dark mode gets a lighter background', 0, 'Again a token.']]; let at = 0;
          const draw = () => { G.put($('.hr-q'), Q[at][0]); G.put($('.hr-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.hr-r'), (+b.dataset.a === a ? 'Right. ' : 'The other one. ') + w); });
          $('.hr-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'What should change everywhere at once belongs into the tokens.'
      }
    ],
    prereqs: [['design-system-component-library', 'what is in a design system'], ['mfe-react-version-skew', 'what is shared at run time and what is not'], ['cascade-layers-third-party', 'layers, and who wins in CSS']],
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
      good: ['Once from the shell: tokens, fonts, reset, and `@layer reset, tokens, ui, parts;` as the first line. Components are a package with versions, built into each part. The same class in two versions makes the look depend on the **load order**. Only names of their own (CSS Modules, prefix) separate.', 'Layers sort but do not separate. CSS without a layer beats all, `!important` turns the order round. The build wraps every part into one layer `parts` and refuses bare elements, foreign tokens and global keyframes. Test the live parts together in several orders.'],
      code: { lang: 'js', tags: ['css', '@layer', 'design tokens', 'microfrontends'], src: "// PostCSS, in the build of every part: check, then wrap\nOnce(root, { AtRule }) {\n  const bad = [];\n  root.walkRules(rule => {\n    for (const s of rule.selectors)\n      if (/^(\\*|:root|html|body|#|[a-z])/i.test(s)) bad.push(s);        // hits the whole page\n  });\n  root.walkDecls(d => {\n    if (d.important || (d.prop.startsWith('--') && !own(d.prop))) bad.push(d.prop);\n  });\n  if (bad.length) throw new Error(bad.join('\\n'));\n  const layer = new AtRule({ name: 'layer', params: 'parts' });         // one layer for all parts\n  layer.append(root.nodes);\n  root.append(layer);\n}" }
    }
  });
})();
