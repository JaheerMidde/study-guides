(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: rows of rules from weak to strong, and the colour of the title.
  const fr = (rows, colour, note, k = 'd-dim') => `${T(14, 20, 'weak', S)}${rows.map(([layer, rule, c], i) => `${B(12, 30 + i * 42, 130, 34, c === 'win' ? 'f-green' : c === 'off' ? 'f-grey' : 'f-blue', [layer, c === 'win' ? 'd-bold d-small' : R])}${B(150, 30 + i * 42, 380, 34, c === 'win' ? 'f-green' : 'f-none', [rule, M])}`).join('')}${T(14, 44 + rows.length * 42, 'strong', S)}${A('M534 88 H566', '-good')}${B(570, 52, 138, 72, 'f-purple', ['the title is', S], [colour, 'd-bold'])}${T(400, 198, note, k + ' d-mid')}`;

  registerGuide('cascade-layers-third-party', {
    schema: 2,
    id: 'cascade-layers-third-party', track: 'css', order: 12, level: 'Hard',
    title: 'Taming third-party CSS with cascade layers (@layer)',
    concepts: ['css', 'cascade layers', '@layer', 'third-party css', 'architecture', 'specificity'],
    verified: '2026-12-25',
    goal: 'You buy a dialog from a library, and its title is dark blue. You write one line to make it red. Nothing happens. You write a longer selector, then `!important`, and next month the new version of the library wins again. By the end of this guide you will be able to put foreign CSS into a layer of its own, so that your shortest selector beats its longest one, say where layers stand in the cascade, know the two rules that surprise everybody, and bring layers into an old project without breaking it.',
    question: ['A UI library\'s `.gala-dialog .gala-dialog__title h2` keeps beating your `.ride-title`. How do you take control with cascade layers?'],
    ask: [
      'How do **cascade layers** solve this without a longer selector?',
      'Where do layers stand in the **cascade**, compared with specificity?',
      'Why do styles **without** a layer beat all layers, and what does `!important` do with layers?',
      'How do you bring layers into an **existing** project?'
    ],
    plain: 'Two stylesheets want different things from the same title. Up to now, the one with the longer selector wins. Can you decide instead that one of the two stylesheets as a whole has less to say?',
    expects: [
      'That you know the **order** of the questions: importance, layer, specificity, position.',
      'That you say the order of all layers **once**, at the top.',
      'That you put **all** foreign CSS into a low layer, however it gets into the page.',
      'That you explain why `!important` turns the order of the layers **around**.',
      'That you have a way for an old project in which every step can be released.'
    ],
    words: [
      ['Cascade', 'The rules by which the browser decides which of several declarations wins.'],
      ['Declaration', 'One line such as `color: navy`.'],
      ['Specificity', 'The weight of a selector, counted in ids, classes and elements, for example (0,2,1).'],
      ['Cascade layer', 'A named group of rules. The order of the groups decides before specificity does.'],
      ['`@layer a, b;`', 'A line that only fixes the order of the layers. It is called a layer statement.'],
      ['Unlayered', 'Rules outside of all layers. They form a last group of their own.'],
      ['Third-party CSS', 'Styles that others have written: a library, a widget, a theme.'],
      ['Origin', 'Where a style comes from: the browser, the user or the author of the page.'],
      ['`!important`', 'A mark that lifts a declaration above all normal ones.'],
      ['Utility class', 'A class with one job, such as `.text-green`.'],
      ['Reset', 'A few rules that remove differences between browsers.'],
      ['`revert-layer`', 'A value that says: act as if this layer had said nothing here.'],
      ['Nested layer', 'A layer inside a layer, written `vendor.gala`.'],
      ['Bundler', 'The tool that joins your files for the browser. It has to understand layers, too.']
    ],
    prereqs: [['specificity', 'how a selector is weighed'], ['specificity-calculation', 'counting specificity step by step'], ['z-index-stacking-contexts', 'another case where groups beat single values']],
    analogy: {
      title: 'the blackboard at the llama farm',
      paras: [
        'At Hollin Fell, a blackboard says who may decide about a trek. First the vet, then the guide, then the guests. If a guest says "faster" in ten very good sentences, and the guide says "slower" in one word, the llamas walk slowly. The number of words does not matter, because the guide stands higher on the board.',
        'Specificity is the number of words. A layer is the place on the board. And there is one odd rule, which makes sense on second thought: when it is about an emergency, the board is read from the other end. Then the vet, whose everyday wishes everybody ignores, has the last word.'
      ]
    },
    figures: [
      {
        id: 'questions', viewBox: '0 0 720 236', title: 'The questions of the cascade, in order',
        desc: 'Five questions from top to bottom. 1: important or normal, and from the browser, user or author. 2: in the style attribute. 3: which layer. 4: specificity. 5: which one comes later. A question is only asked if the ones before did not decide.',
        caption: 'The layer is asked **before** specificity. So specificity counts only between two rules of the same layer.',
        svg: `${[['1', 'who says it, and is it !important?', 'f-grey'], ['2', 'is it in a style attribute?', 'f-grey'], ['3', 'which layer is it in?', 'f-green'], ['4', 'how specific is the selector?', 'f-blue'], ['5', 'which one comes later?', 'f-blue']].map(([n, t, k], i) => `${B(150 + i * 14, 8 + i * 45, 390, 36, k, [`${n}. ${t}`, i === 2 ? 'd-bold d-small' : R])}`).join('')}${T(14, 32, 'asked first', S)}${A('M60 44 V200')}${T(14, 222, 'asked last', S)}${T(586, 121, 'here you decide', 'd-good d-bold d-small')}`
      },
      {
        id: 'fight', viewBox: '0 0 720 220', title: 'The same two rules, without and with layers',
        desc: 'On the left without layers: the library with specificity 0,2,1 beats ride-title with 0,1,0, the title is navy. On the right with layers: the library is in vendor, ride-title in components. Components comes later, so it wins, and the specificity is not even compared. The title is crimson.',
        caption: 'Nothing was made longer. The library was put into a **lower** group.',
        svg: `${T(180, 22, 'without layers', 'd-bold d-small d-mid')}${B(12, 34, 336, 46, 'f-red', ['.gala-dialog .gala-dialog__title h2', M], ['0,2,1', 'd-bold d-small'])}${B(12, 90, 336, 46, 'f-grey', ['.ride-title', M], ['0,1,0', 'd-bold d-small'])}${A('M180 136 V162', '-bad')}${B(100, 166, 160, 40, 'f-red', ['navy', 'd-bold'])}
          ${T(540, 22, 'with layers', 'd-bold d-small d-mid')}${B(372, 34, 336, 46, 'f-grey', ['.gala-dialog .gala-dialog__title h2', M], ['layer vendor', 'd-bold d-small'])}${B(372, 90, 336, 46, 'f-green', ['.ride-title', M], ['layer components', 'd-bold d-small'])}${A('M540 136 V162', '-good')}${B(460, 166, 160, 40, 'f-green', ['crimson', 'd-bold'])}`
      },
      {
        id: 'flip', viewBox: '0 0 720 262', title: 'With !important, the order is turned around',
        desc: 'Left column, normal declarations, from weak to strong: reset, vendor, components, utilities, without a layer. Right column, important declarations, from weak to strong: without a layer, utilities, components, vendor, reset.',
        caption: 'So an `!important` in the library beats an `!important` of yours. The only place above it is a layer that comes **earlier**.',
        svg: `${T(190, 22, 'normal', 'd-bold d-small d-mid')}${T(530, 22, '!important', 'd-bold d-small d-mid')}${['reset', 'vendor', 'components', 'utilities', 'no layer'].map((n, i) => `${B(90, 34 + i * 44, 200, 34, n === 'vendor' ? 'f-orange' : n === 'no layer' ? 'f-grey' : 'f-blue', [n, R])}`).join('')}${['no layer', 'utilities', 'components', 'vendor', 'reset'].map((n, i) => `${B(430, 34 + i * 44, 200, 34, n === 'vendor' ? 'f-orange' : n === 'no layer' ? 'f-grey' : 'f-blue', [n, R])}`).join('')}
          ${T(14, 56, 'weak', S)}${A('M34 68 V212')}${T(14, 232, 'strong', S)}${A('M290 95 C350 95 370 183 426 183')}`
      },
      {
        id: 'doors', viewBox: '0 0 720 230', title: 'Three ways in, and only one is under control',
        desc: 'The library comes in by an import with layer vendor: it is in the layer and loses. It comes in by an import in a JavaScript file: it has no layer and beats everything. A widget that writes its own style element when it runs: no layer either.',
        caption: 'One forgotten import in a JavaScript file is enough, and the library stands **above** all your layers.',
        svg: `${[['@import "gala.css" layer(vendor)', 'in the layer vendor', 'loses, as planned', 'f-green', '-good'], ['import "gala-ui/dialog.css" in app.js', 'no layer', 'beats all your layers', 'f-red', '-bad'], ['a widget that adds &lt;style&gt; itself', 'no layer', 'beats all your layers', 'f-red', '-bad']].map(([a, b, c, k, g], i) => `${B(12, 16 + i * 70, 312, 52, 'f-grey', [a, M])}${A(`M324 ${42 + i * 70} H356`, g)}${B(360, 16 + i * 70, 170, 52, k, [b, 'd-bold d-small'])}${T(546, 47 + i * 70, c, i ? 'd-bad d-small' : 'd-good d-small')}`).join('')}`
      },
      {
        id: 'move', viewBox: '0 0 720 216', title: 'An old project moves in from below',
        desc: 'Four stages. 1: everything without a layer. 2: the library is in vendor, the rest has no layer and wins as before. 3: the reset and the utilities have moved, too. 4: everything is in a layer, and nothing is left without one.',
        caption: 'Because rules without a layer are the strongest, your old CSS goes on winning while you **move** it, piece by piece.',
        svg: `${[['1', [], 'all'], ['2', ['vendor'], 'reset, components, utilities'], ['3', ['reset', 'vendor'], 'components, utilities'], ['4', ['reset', 'vendor', 'components', 'utilities'], '']].map(([n, inside, out], i) => { const x = 12 + i * 178; return `${T(x + 82, 22, 'stage ' + n, 'd-bold d-small d-mid')}${B(x, 34, 164, 168, 'f-none', ['', R])}${out ? B(x + 8, 42, 148, 40 + (i === 0 ? 112 : 0), 'f-orange', ...(i === 1 ? [['reset, components,', R], ['utilities', R]] : [[i === 0 ? 'all without a layer' : out, R]])) : ''}${inside.map((l, j) => B(x + 8, 168 - j * 34, 148, 28, 'f-green', [l, R])).join('')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'title', viewBox: '0 0 720 214', title: 'Who decides about the title?',
      desc: 'Seven frames with rules from weak to strong and the resulting colour. 1: no layers, the library wins, navy. 2: the library in vendor, own rule without a layer, crimson. 3: own rule in components, crimson. 4: a utility text-green, green. 5: an old rule h2 gray without a layer wins, gray. 6: the library is also loaded by JavaScript without a layer, navy. 7: all in layers again, crimson.',
      svg: `<g class="step-frame" data-caption="Step 1: no layers. Both rules are in the same group, so specificity decides: 0,2,1 against 0,1,0. The library wins, and it would also win if your file came last.">${fr([['no layer', '.ride-title  { color: crimson }', ''], ['no layer', '.gala-dialog .gala-dialog__title h2', 'win']], 'navy', 'specificity decides', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: only the library moves, into the layer vendor. Your rule stays where it is, without a layer. Rules without a layer are stronger than all layers, so the title is crimson at once.">${fr([['vendor', '.gala-dialog .gala-dialog__title h2', 'off'], ['no layer', '.ride-title  { color: crimson }', 'win']], 'crimson', 'one change, and the library is below you', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: now your own rule moves as well, into components. The order was fixed at the top: reset, vendor, components, utilities. Components comes after vendor, so nothing changes in the result.">${fr([['vendor', '.gala-dialog .gala-dialog__title h2', 'off'], ['components', '.ride-title  { color: crimson }', 'win']], 'crimson', 'the later layer wins', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: somebody adds the class text-green to the title. The utility has the same specificity as your component. But utilities is the last layer, so it wins, wherever it stands in the file.">${fr([['vendor', '.gala-dialog .gala-dialog__title h2', 'off'], ['components', '.ride-title  { color: crimson }', ''], ['utilities', '.text-green  { color: green }', 'win']], 'green', 'a utility should have the last word', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: an old file is still there. It makes every h2 gray. It has the lowest specificity of all, 0,0,1. But it has no layer, and so it beats everything else.">${fr([['components', '.ride-title  { color: crimson }', ''], ['utilities', '.text-green  { color: green }', ''], ['no layer', 'h2  { color: gray }', 'win']], 'gray', 'without a layer is stronger than every layer', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: a colleague imports the library in a JavaScript file, too. The bundler puts this copy into the page without a layer. The library is above you again, and nobody has changed a line of CSS.">${fr([['vendor', '.gala-dialog .gala-dialog__title h2', 'off'], ['components', '.ride-title  { color: crimson }', ''], ['no layer', '.gala-dialog .gala-dialog__title h2', 'win']], 'navy', 'the same file, loaded a second time', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the second import is gone, the old rule has moved into its layer, and a check in the pipeline reports every rule without a layer. From now on, the order at the top of the file is the whole truth.">${fr([['reset', 'h2  { color: inherit }', 'off'], ['vendor', '.gala-dialog .gala-dialog__title h2', 'off'], ['components', '.ride-title  { color: crimson }', 'win']], 'crimson', 'nothing is left without a layer', 'd-good')}</g>`
    }],
    bigPicture: [
      'For twenty years, there was only one way to win against a foreign rule: a heavier selector. So both sides got heavier. The library writes three classes, so that nobody breaks it by accident. You write four, to break it on purpose. In the end, every small change is a fight, and `!important` is on every page.',
      { figure: 'questions' },
      'Layers do not make the weights better. They ask an **earlier** question. Before anybody counts classes, the browser looks at the group of a rule. So you no longer say "my selector is heavier". You say "in this project, the library speaks before my components, and my components speak last". That is a decision about the architecture, in one line.'
    ],
    stepsIntro: ['Hollin Fell offers walks with llamas. Bryn looks after the animals, and Noor after the website, `llamas.example`. She uses a dialog from a library called gala-ui, an invented one. Its title rule has the specificity (0,2,1), and hers, `.ride-title`, has (0,1,0). For this guide, the files were joined with a real bundler, esbuild 0.28.2. **Who wins** was calculated with a small program that follows the specification. It was compared with 43 public test cases for browsers from the project web-platform-tests, and all of them agreed. It was not tried in a browser itself.'],
    steps: [
      {
        title: 'say the order, in the first line',
        body: [
          '`@layer reset, vendor, components, utilities;`. This line contains no styles. It only fixes the order: the first one is the weakest, the last one the strongest.',
          'The place of a layer is decided by where its name appears for the **first** time. Without this line, the order would depend on which file is loaded first, and that can change with every new import. With it, the files may come in any order.',
          'Put it at the very beginning, before everything else, also before a style element that the server writes into the head. If one part of the page is loaded separately, for example by another team, write the line there as well. The same names in the same order do no harm.'
        ]
      },
      {
        title: 'put the library into its layer',
        body: [
          { figure: 'fight' },
          '`@import "gala-ui/dialog.css" layer(vendor);`. That is all. You do not change the file of the library, and an update cannot undo it.',
          'Mind the order at the top of the file: first the `@layer` line, then all `@import` lines, then the rest. Another `@layer` line **between** two imports is a mistake. The specification says that the imports after it are ignored. In the test, the bundler warned: "This rule cannot come before an @import rule".',
          'If you have several libraries, use nested layers: `layer(vendor.gala)`, `layer(vendor.calendar)`. Then they are ordered among each other, and together they are still below you.'
        ]
      },
      {
        title: 'watch every other door',
        body: [
          { stepper: 'title' },
          { figure: 'doors' },
          'Rules without a layer are stronger than all layers. That is a good thing for the move, as you will see. But it means that one single foreign file without a layer beats everything you have ordered so carefully.',
          'Many libraries tell you to write `import "gala-ui/dialog.css"` into a JavaScript file. In the test, this copy landed in the bundle without a layer, and the title was navy again. So import foreign CSS only from CSS. For widgets that write their styles into the page when they run, look for a setting for the layer. Several big libraries have one.'
        ]
      },
      {
        title: 'understand the turn with !important',
        body: [
          { figure: 'flip' },
          'For normal declarations, later layers win. For `!important`, it is the other way round: the **earliest** layer wins, and rules without a layer are the weakest. This surprises everybody.',
          'The reason is the meaning of the word. A reset or a library that writes `!important` says: "this must not be changed, or something breaks", for example `[hidden] { display: none !important }`. If a later layer could simply turn it off with its own `!important`, the word would mean nothing.',
          'For you this means: an `!important` in the library cannot be beaten by one in your components. If you really must, make a layer **before** vendor, for example `@layer reset, force, vendor, ...`, and write your `!important` there. This is a strong tool. Put a comment with the reason beside it.'
        ]
      },
      {
        title: 'give your own code an order, too',
        body: [
          'Now use the layers for yourself. Element defaults go into `base`, components into `components`, classes with one job into `utilities`. Then `.text-green` always wins against a component, wherever it stands. The old trick with `!important` in utilities is no longer needed.',
          'What belongs where? Ask what should happen if two of them meet. A component may change an element default, so `base` comes before `components`. A utility is put on one element on purpose, so it may change the component. And a rule for a single page, if you need one, comes after the components and before the utilities. If you cannot say who should win, you do not need two layers.',
          'Do not make too many. Five or six names can be kept in the head, fifteen cannot.',
          'Within a layer, everything is as before: first specificity, then position. So keep your selectors short. Layers do not replace good names, and they do not keep the styles of two components apart. For that, there are CSS Modules, or `@scope`.',
          { callout: { kind: 'version', paras: ['Tailwind CSS 4 uses real layers, in the order `theme, base, components, utilities`. If you use it, fit your own names in between, in one line of your own at the top: `@layer theme, base, vendor, components, utilities;`. If you name `vendor` only after the import of Tailwind, it comes last, and the library beats all utilities.'] } }
        ]
      },
      {
        title: 'take something back with revert-layer',
        body: [
          'Sometimes one element should look as if your layer had said nothing, for example a button inside a foreign map. For this there is the value `revert-layer`. `.map button { all: revert-layer; }` in components means: for this element, go back to what the earlier layers say.',
          'This is different from `unset` or `initial`. Those throw everything away, also the reset and the styles of the library. `revert-layer` takes away only your own layer.',
          'It also helps in a style attribute or in a theme that is switched on by a class. But use it seldom. If you need it often, a rule reaches too far.'
        ]
      },
      {
        title: 'move an old project in small steps',
        body: [
          { figure: 'move' },
          'Begin with the library, and with nothing else. Your old CSS has no layer and wins as before, now even against the longest selectors of the library. After that you can already delete the first `!important` lines.',
          'Then move from the weakest to the strongest: the reset, the element defaults, the components, the utilities. If you begin at the wrong end, a component in a layer suddenly loses against an old reset without one.',
          { table: { title: 'What to look out for', head: ['Step', 'What can go wrong', 'How you notice'], rows: [
            ['library into `vendor`', 'it is loaded a second time by JavaScript', 'search the finished file for its class names'],
            ['reset into `reset`', 'an old `h2 { ... }` remains without a layer', 'headings change on some pages'],
            ['components', 'two files name the layers in another order', 'pictures of the pages before and after'],
            ['old `!important`', 'in a layer, its strength turns around', 'search for `!important` before each step']
          ] } },
          'At the end, set up a check that reports every rule without a layer in the finished file. Stylelint and small scripts can do that. Without it, the next import in a hurry begins the old fight again.'
        ]
      }
    ],
    stepsAfter: ['Noor\'s stylesheet lost 31 long selectors and all but two `!important`. More important for her: when the library is updated now, she reads the notes and does not have to click through all pages.'],
    staffIntro: 'A staff-level answer adds four points: agreements between teams, what layers do not solve, the support, and how a design system should deliver its styles.',
    staffPoints: [
      { title: 'The line at the top is an agreement', body: [
        'If several teams bring CSS into one page, the order of the layers belongs in one place that all of them use, with an owner. A new name in this line is a decision for everybody. Whoever writes a layer that is not in the list puts it at the very end, above the utilities, and usually without knowing it.'
      ] },
      { title: 'Layers order, they do not separate', body: [
        'The rule `button { border: 0 }` in a library still reaches all your buttons if you say nothing about the border. Layers only decide in a conflict. If a library has such rules, you need more: `@scope`, a Shadow DOM, an iframe, or another library.',
        { callout: { kind: 'staff', paras: ['A good question before you choose a library: does it style only its own classes? Search its file for selectors that begin with an element name. That takes a minute and tells you more than the documentation.'] } }
      ] },
      { title: 'Old browsers do not lose a detail, they lose everything', body: [
        'A browser that does not know `@layer` skips the whole block. All big browsers have supported it since spring 2022. If your visitors include older ones, there are tools that rewrite layers into longer selectors. Look at your own numbers before you decide.',
        'E-mails and old web views in apps are the places where people are caught out by this.'
      ] },
      { title: 'If you deliver CSS yourself', body: [
        'If you write a library, put your styles into a layer with your own name, and let nothing out of it. Then people can place it with one line, and they can write over it without a fight. Say in the documentation which classes are meant to be changed. And do without `!important`: inside a layer it is even harder to beat.'
      ] }
    ],
    walks: [
      { label: 'the files, and what the bundler makes of them', lang: 'css',
        code: `/* main.css */
@layer reset, vendor, components, utilities;

@import "./reset.css" layer(reset);
@import "gala-ui/dialog.css" layer(vendor);
@import "./dialog.css";
@import "./utilities.css";

/* gala-ui/dialog.css, not changed */
.gala-dialog .gala-dialog__title h2 { color: navy; font-size: 18px; }
.gala-dialog [hidden] { display: none !important; }

/* dialog.css */
@layer components { .ride-title { color: crimson; } }

/* utilities.css */
@layer utilities { .text-green { color: green; } }

/* the finished file begins like this:
   @layer reset, vendor, components, utilities;
   @layer reset { h2 { margin: 0; color: inherit; } }
   @layer vendor { .gala-dialog .gala-dialog__title h2 { ... } }

   <h2 class="ride-title">                 crimson   components   0,1,0
   <h2 class="ride-title text-green">      green     utilities    0,1,0  */`,
        notes: [
          'The library sets the size, and you do not. So the title is crimson and 18 pixels high. Layers decide for each property separately.',
          'Your own files name their layer themselves, or get it from the import. Choose one of the two ways for the whole project.'
        ] },
      { label: 'the two mistakes at the door', lang: 'text',
        code: `app.js
  import "gala-ui/dialog.css";
  import "./main.css";

  finished file:
    .gala-dialog .gala-dialog__title h2 { color: navy; }     <- no layer
    @layer reset, vendor, components, utilities;
    @layer vendor { .gala-dialog .gala-dialog__title h2 { color: navy; } }
    ...
  result: navy, no layer, 0,2,1

late.css
  @import "./reset.css" layer(reset);
  @layer reset, vendor, components, utilities;
  @import "gala-ui/dialog.css" layer(vendor);

  esbuild: [WARNING] All "@import" rules must come first [invalid-@import]
           This rule cannot come before an "@import" rule
  result: the import of the library stays in the file, and the browser ignores it`,
        notes: [
          'In the first case nobody gets a warning. Search the finished file for `gala-`, and look whether it appears outside of `@layer vendor`.',
          'In the second case, the library has no styles at all. That is noticed quickly, but the cause is hard to guess.'
        ] },
      { label: '!important: two libraries of rules', lang: 'css',
        code: `@layer reset, vendor, components, utilities;

@layer vendor {
  .gala-dialog [hidden] { display: none !important; }
}
@layer components {
  .gala-dialog .preview { display: block !important; }
}
/* <div class="preview" hidden> in the dialog:
   none.  With !important, the earlier layer wins: vendor before components. */

/* if you really have to win against it: a layer that comes earlier */
@layer reset, force, vendor, components, utilities;

@layer force {
  /* gala-ui hides our preview, see ticket 214. Remove after version 5. */
  .gala-dialog .preview { display: block !important; }
}
/* now: block */

/* from strong to weak, for one declaration each:
   normal:      no layer, utilities, components, vendor, reset
   !important:  reset, vendor, components, utilities, no layer   */`,
        notes: [
          'A declaration in a style attribute is stronger than all layers, with and without `!important`. For it, the turn does not apply.',
          'Two lines with a different order do not change anything afterwards. The first one decides. So change the one line at the top instead of writing a second one.'
        ] },
      { label: 'going back, and nested layers', lang: 'css',
        code: `@layer reset, vendor, components, utilities;

/* several libraries: ordered among each other, and all below your own code */
@layer vendor.gala, vendor.calendar;
@import "gala-ui/dialog.css" layer(vendor.gala);
@import "tiny-calendar/style.css" layer(vendor.calendar);

@layer components {
  button { border-radius: 999px; background: seagreen; color: white; }

  /* inside the foreign calendar, buttons look as the calendar wants it */
  .tiny-calendar button { all: revert-layer; }
}

/* in a layer, its own rules are stronger than those of its nested layers:
   vendor.gala  <  vendor.calendar  <  vendor  <  components               */`,
        notes: [
          '`all: revert-layer` applies to all properties at once. For a single one, write `background: revert-layer`.',
          'Names with a dot can also be written as blocks inside each other. For the order, it is the same.'
        ] }
    ],
    demos: [
      {
        title: 'Who wins?',
        intro: 'Put each of the three rules into a layer, or leave it without one. The model applies importance, layer, specificity and position, in this order.',
        markup: `<div class="demo-controls"><label>Library, (0,2,1), navy <select class="lw-lib"><option value="4">no layer</option><option value="1">vendor</option><option value="2">components</option></select></label><label>.ride-title, (0,1,0), crimson <select class="lw-own"><option value="4">no layer</option><option value="2">components</option><option value="3">utilities</option></select></label><label>old h2, (0,0,1), gray <select class="lw-old"><option value="off">deleted</option><option value="4">no layer</option><option value="0">reset</option></select></label></div>
          <div class="demo-controls"><label><input type="checkbox" class="lw-libimp"> the library writes !important</label><label><input type="checkbox" class="lw-ownimp"> .ride-title writes !important</label></div>
          <div class="demo-stage"><p class="lw-title">Llama walk on Sunday</p><ol class="lw-list"></ol></div><p class="demo-readout lw-read" aria-live="polite"></p>`,
        css: '.lw-title{font-size:1.3rem;font-weight:700;background:#fff;color:#000;padding:8px 12px;border-radius:8px;margin:0 0 10px}.lw-list{font-size:.9rem;padding-left:1.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['reset', 'vendor', 'components', 'utilities', 'no layer'];
          function run() {
            const old = $('.lw-old').value;
            const rules = [{ n: 'the library', c: 'navy', l: +$('.lw-lib').value, s: 21, i: $('.lw-libimp').checked, p: 0 }, { n: '.ride-title', c: 'crimson', l: +$('.lw-own').value, s: 10, i: $('.lw-ownimp').checked, p: 1 }];
            if (old !== 'off') rules.push({ n: 'old h2', c: 'gray', l: +old, s: 1, i: false, p: 2 });
            const key = r => [r.i ? 1 : 0, r.i ? -r.l : r.l, r.s, r.p];
            const cmp = (a, b) => { const x = key(a), y = key(b), k = x.findIndex((v, i) => v !== y[i]); return y[k] - x[k]; };
            rules.sort(cmp); const [w, second] = rules, k = key(w).findIndex((v, i) => v !== key(second)[i]);
            $('.lw-title').style.color = w.c;
            G.put($('.lw-list'), rules.map(r => G.el('li', {}, `${r.n}: ${names[r.l]}${r.i ? ', !important' : ''}, ${r.c}`)));
            G.put($('.lw-read'), `The title is ${w.c}. ` + ['Decided by !important, before any layer was compared.', w.i ? 'Decided by the layer. With !important, the earlier layer wins.' : w.l === 4 ? 'Decided by the layer: a rule without one is stronger than all layers.' : 'Decided by the layer. Specificity was not even compared.', 'Same layer, so specificity decided.', 'Same layer and same weight, so the later rule won.'][k]);
          }
          for (const s of ['.lw-lib', '.lw-own', '.lw-old', '.lw-libimp', '.lw-ownimp']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Put the library into vendor and leave the rest. Then put .ride-title into components, and tick both !important boxes.'
      },
      {
        title: 'The first line decides',
        intro: 'Layers get their place where they are named first. Change the order in which the files are loaded, with and without the line at the top.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fl-line"> @layer reset, vendor, components, utilities; at the top</label><button type="button" class="fl-mix">Load the files in another order</button></div>
          <div class="demo-stage"><p>Files: <span class="fl-files"></span></p><p>Order of the layers, weak to strong: <strong class="fl-order"></strong></p></div><p class="demo-readout fl-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), good = ['reset', 'vendor', 'components', 'utilities'];
          const loads = [good, ['components', 'reset', 'vendor', 'utilities'], ['utilities', 'components', 'vendor', 'reset'], ['reset', 'components', 'utilities', 'vendor']]; let at = 0;
          function run() {
            const files = loads[at], order = $('.fl-line').checked ? good : files, ix = n => order.indexOf(n);
            G.put($('.fl-files'), files.map(f => f + '.css').join(', ')); G.put($('.fl-order'), order.join(' < '));
            G.put($('.fl-read'), $('.fl-line').checked ? 'The files may come in any order. The line has fixed the places.' : ix('vendor') > ix('components') ? 'Now the library is above your components. Only the order of the files has changed.' : order.join() === good.join() ? 'It is right, by luck. Load the files in another order.' : 'The order is not the one you had in mind.');
          }
          $('.fl-line').addEventListener('change', run); $('.fl-mix').addEventListener('click', () => { at = (at + 1) % loads.length; run(); });
          run();
        },
        read: 'Press the button a few times without the line. Then tick it and press again.'
      }
    ],
    mistakes: [
      { wrong: 'I put my components into a layer, and the library stays as it is.', right: 'Then the library has no layer and beats you every time. Put the library into a layer first.' },
      { wrong: 'A longer selector will win against the other layer.', right: 'Specificity is only compared within one layer. Change the layer, not the selector.' },
      { wrong: '`!important` in the last layer is the strongest.', right: 'With `!important`, the first layer is the strongest, and rules without a layer are the weakest.' },
      { wrong: 'Each file names its layers, that is enough.', right: 'Then the order depends on the order of loading. Write one line with all names at the top.' },
      { wrong: '`import "lib.css"` in the JavaScript file is the same.', right: 'This copy has no layer. Import foreign CSS from CSS, with `layer(vendor)`.' },
      { wrong: 'In a layer, the library cannot reach my elements any more.', right: 'It can. A layer decides only when there is a conflict.' },
      { wrong: 'I write a second `@layer` line with a better order.', right: 'The first mention counts. Change the first line.' }
    ],
    say: [
      'The library wins because its selector is heavier. With layers, I do not have to be heavier. The browser asks first for the importance, then for the layer, and only then for specificity. So if the library is in a lower layer, my single class wins.',
      'I write one line at the top: at layer reset, vendor, components, utilities. That fixes the order. Then I import the library with layer vendor. I do not touch its file.',
      'Two rules surprise people. Rules without a layer are stronger than all layers, so all foreign CSS has to be in one. An import in a JavaScript file is a typical hole. And with important, the order is turned around: the earliest layer wins, so that a reset can protect something.',
      'In an old project, I begin with the library alone. My own CSS has no layer yet, so it wins as before, and I can already delete a few hacks. Then I move the rest from the weakest to the strongest. At the end, a check reports each rule without a layer. And I remember that layers only order. If a library styles all buttons, I need scope or another library.'
    ],
    follow: [
      ['Why did they decide that rules without a layer win?', 'So that layers can be introduced in small steps. A page with old CSS can put a library or a reset into a layer, and nothing of its own changes. If it were the other way round, the first layer would beat everything that exists. The price is that a forgotten file is always too strong and not too weak.'],
      ['Do layers work together with CSS Modules?', 'Yes, they solve different problems. CSS Modules give each class a unique name, so two components do not get in each other\'s way. Layers say which group wins. I write `@layer components { .title { ... } }` in the module. I only check once that my bundler keeps the order line at the top of the finished file.'],
      ['What does a media query do to the order?', 'Nothing by itself. A layer may stand inside a media query, and its place is where it is named first. But if a name appears only inside a query that does not apply, the layer does not count yet, and it can get another place when the window becomes wider. One more reason for the line at the top.'],
      ['How do you see layers in the developer tools?', 'In the panel with the styles, each rule is shown under the name of its layer, from strong to weak, and overwritten lines are crossed out. In Chrome there is also a view with the tree of all layers. If the library stands above your layers there without a name, you have found the hole.'],
      ['When would you use `@scope` instead?', 'When it is about reach and not about order. `@scope (.dialog) to (.content)` says where a rule may apply at all. With layers I solve "who wins", with scope "who is meant". For a library that styles plain elements, I sometimes use both together.']
    ],
    quiz: [
      ['Library (0,2,1) in `vendor`, your class (0,1,0) in `components`. Who wins?', 'Your class, because `components` comes later. Specificity is not compared.'],
      ['An old `h2 { color: gray }` has no layer. Against `.ride-title` in `components`?', 'The old rule wins. Without a layer is stronger than all layers.'],
      ['Both write `!important`, one in `vendor`, one in `components`. Who wins?', '`vendor`. With `!important`, the earlier layer is stronger.'],
      ['What fixes the place of a layer?', 'The first mention of its name.'],
      ['Where must the line with the order stand?', 'At the top, before all `@import` lines.'],
      ['Your class sets only the colour. Which font size does the title have?', 'The one of the library. Each property is decided for itself.'],
      ['What do you move first in an old project?', 'The CSS of the library, then your own from weak to strong.']
    ],
    takeaways: [
      'Importance, layer, specificity, position: in this order.',
      'One line at the top fixes the order of all layers.',
      'Foreign CSS goes into a low layer, by every door.',
      'Without a layer is stronger than every layer.',
      'With `!important`, the order is turned around.',
      '`revert-layer` takes back only your own layer.',
      'Move an old project from weak to strong, the library first.',
      'Layers order things. They do not separate them.'
    ],
    related: ['specificity', 'specificity-calculation', 'z-index-stacking-contexts', 'mfe-design-system-distribution', 'accessible-modal-dialog-element'],
    staff: [
      'Keep the line with the order in one place, with an owner.',
      'Check the finished file for rules without a layer.',
      'Look at the element selectors of a library before you choose it.',
      'Deliver your own library in a layer, without `!important`.'
    ],
    sources: [
      ['CSS Cascading and Inheritance Level 5: Cascade Layers', 'https://drafts.csswg.org/css-cascade-5/#layering'],
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer'],
      ['MDN: revert-layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/revert-layer'],
      ['MDN: @import', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@import'],
      ['web-platform-tests: layer-basic', 'https://github.com/web-platform-tests/wpt/blob/master/css/css-cascade/layer-basic.html'],
      ['web-platform-tests: layer-important', 'https://github.com/web-platform-tests/wpt/blob/master/css/css-cascade/layer-important.html'],
      ['Tailwind CSS: Adding custom styles', 'https://tailwindcss.com/docs/adding-custom-styles']
    ],
    portal: {
      good: [
        'The cascade asks importance, then layer, then specificity. `@layer reset, vendor, components, utilities;` at the top, library via `@import "lib.css" layer(vendor)`: then your single class beats its longest selector.',
        'Unlayered rules beat all layers, so a library imported in JS wins again. With `!important` the order flips: the earliest layer wins. Migrate the library first, then your own CSS from weak to strong.'
      ],
      code: { lang: 'css', tags: ['css', 'cascade layers', 'specificity', 'third-party css'], src: "@layer reset, vendor, components, utilities;\n@import \"gala-ui/dialog.css\" layer(vendor);\n\n@layer components {\n  .ride-title { color: crimson; }  /* beats .gala-dialog .gala-dialog__title h2 */\n}\n@layer utilities {\n  .text-green { color: green; }    /* beats components */\n}" }
    }
  });
})();
