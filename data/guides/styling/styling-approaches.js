(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('styling-approaches', {
    schema: 3,
    id: 'styling-approaches',
    track: 'styling',
    order: 3,
    level: 'Medium',
    title: 'Styling approaches compared: CSS Modules, Tailwind, CSS-in-JS and zero-runtime CSS',
    concepts: ['styling', 'css modules', 'tailwind', 'css-in-js', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can compare the four common ways of writing CSS in a React project, and choose one with a reason and its price.',
    ask: ['Are there **Server Components**, or does everything run in the browser?', 'One app, or a component library for many?', 'How many people write in it, and how well do they know CSS?', 'Are there several brands or themes?', 'Is there old code that has to go on living beside it?'],
    plain: 'Normal CSS applies to the whole page. With three pages that is fine. With three hundred components, one `.title` disturbs another. There are four common answers to this. Which one do you take?',
    start: {
      know: 'You know CSS, and you have written components in React.',
      need: 'All four are good and are used in large projects. The interviewer does not want to hear a winner but **by what you decide**, and what your choice costs. The questions above help with this.'
    },
    words: [
      ['Global CSS', 'Every rule applies to the whole page.'], ['CSS Modules', 'Class names become unique per file.'], ['Utility class', 'A class that does exactly one thing, like `p-4`.'], ['Tailwind', 'A framework of utility classes.'], ['CSS-in-JS', 'Styles are written in JavaScript.'], ['Runtime', 'While the page is running in the browser.'], ['Zero-runtime', 'Written in JavaScript, but finished CSS already after building.'], ['Variant', 'A fixed version, like "small" or "danger".'], ['Free value', 'A value that is known only in the browser, like 37 percent.'], ['Dead CSS', 'Rules that nobody needs any more, and nobody dares to delete.']
    ],
    big: [
      { figure: 'two' },
      'The most important difference is not how it looks in the code. It is: **when is the CSS made?** While building, or only in the browser of the visitor?',
      'First we look at the problem, and then at the same tag in each of the four ways.'
    ],
    lesson: [
      {
        title: 'The problem with global CSS',
        body: [
          { word: ['Global CSS', 'Two people write `.title` in two files. Anyone who is loaded last wins, for both.'] },
          { play: { id: 'clash', title: 'Try it: two files, one name', height: 130, html: "<style>\n  /* card.css, by Asha */\n  .title { font-size: 1.2rem; color: seagreen; }\n</style>\n<style>\n  /* table.css, by Ravi */\n  .title { font-size: 0.8rem; text-transform: uppercase; }\n</style>\n\n<h3 class=\"title\">Asha's card</h3>\n<p class=\"title\">Ravi's table</p>", task: 'Asha did not change anything, and yet the card looks different. Repair it with longer names. What would you have to agree on in the team?' } },
          { word: ['Dead CSS', 'The second problem comes later: is `.title` still needed? Nobody knows, so nobody deletes it, and the file only ever grows.'] },
          'All four ways solve these two problems: names must not collide, and what is deleted should be gone completely.',
          { think: { q: 'Is there not an old solution without any tool?', a: 'Yes, naming rules such as BEM: `.card__title--large`. They work as long as everybody keeps to them.' } }
        ]
      },
      {
        title: 'What do the tools do inside?',
        body: [
          'All four ways solve the same problem. Behind each one there is a trick that you can build yourself in ten lines. Then no name frightens you any more:',
          { play: { id: 'inside', title: 'Try it: two tricks in one', task: 'Give two files the same text. Is this a problem?', js: "const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36).slice(0, 5); };\n\n// CSS Modules: rename each class, with the name of the file in it\nfunction cssModule(file, css) {\n  const names = {};\n  const out = css.replace(/\\.([a-z][\\w-]*)/gi, (_, name) => '.' + (names[name] ??= `${name}_${hash(file + name)}`));\n  return { out, names };\n}\nconsole.log(cssModule('tag.css', '.tag { color: red }'));\nconsole.log(cssModule('menu.css', '.tag { color: blue }').out);\n\n// Tailwind: look for known words in the text, and only write rules for these\nconst known = { 'p-4': 'padding: 1rem', 'text-red': 'color: red', 'flex': 'display: flex' };\nconst source = '<b className=\"p-4 text-red hello\">';\nconsole.log(source.match(/[\\w-]+/g).filter(w => known[w]).map(w => `.${w} { ${known[w]} }`).join('\\n'));" } },
          'Now you can explain the peculiarities yourself:',
          { table: { title: 'What follows from it?', head: ['Way', 'The trick', 'So'], rows: [
            ['CSS Modules', 'rename while building', '`css.tag` is a finished name. A class from outside, such as `.modal-open`, has to be written with `:global(…)`.'],
            ['Tailwind', 'search the source text for words', 'it does not run your code. A class put together from pieces it cannot see.'],
            ['CSS-in-JS', 'write a `<style>` while running', 'needs JavaScript in the browser, and work at each new combination'],
            ['zero-runtime', 'run the style file **while building** and write CSS from it', 'values that only the browser knows need a CSS variable']
          ] } },
          'In the interview, one sentence about the trick is worth more than a list of advantages. From the trick the advantages follow by themselves.',
          { think: { q: 'Why does CSS Modules need the name of the file for the new name?', a: 'Two files may both have a class `tag`. Only together with the file does the name become unique.' } }
        ]
      },
      {
        title: 'CSS Modules',
        body: [
          { word: ['CSS Modules', 'You write ordinary CSS in a file `tag.module.css`. While building, each class gets a unique name:'] },
          { lines: { title: 'tag.module.css and Tag.jsx', lang: 'jsx', rows: [
            ['/* tag.module.css */', 'The first file.'],
            ['.tag { padding: 0.25rem 0.75rem; border-radius: 1rem; background: var(--color-surface-2); }', 'A normal class. The space and colours of every tag are set here.'],
            ['.sale { background: var(--color-danger); color: white; }', 'An additional class for sale prices.'],
            ['/* Tag.jsx */', 'The second file.'],
            ['import css from \'./tag.module.css\';', '`css` is an object. It contains the real, unique class names.'],
            ['function Tag({ sale, children }) {', 'The component for a tag.'],
            ['  return <b className={sale ? `${css.tag} ${css.sale}` : css.tag}>{children}</b>;', 'With `sale`, both classes are used, otherwise only the first.'],
            ['}', '']
          ] } },
          'In the browser it then says for example `class="tag_x7f2a"`. Nobody else can hit this name by accident.',
          { table: { title: 'Weighed up', head: ['Good', 'Price'], rows: [['ordinary CSS, everything works', 'two files for each component'], ['no JavaScript in the browser', 'you have to invent names'], ['built into Vite and Next.js', 'shared rules need a place of their own']] } },
          { think: { q: 'You misspell `css.tagg`. What happens?', a: 'It is `undefined`, and the element simply has no class. No error message. With TypeScript and a plugin you notice it.' } }
        ]
      },
      {
        title: 'Tailwind',
        body: [
          { word: ['Utility class', 'No names of your own any more. You put small ready-made classes together, right in the HTML:'] },
          { code: { label: 'Tag.jsx', lang: 'jsx', src: "function Tag({ sale, children }) {\n  const colour = sale ? 'bg-danger text-white' : 'bg-surface-2';\n  return <b className={`px-3 py-1 rounded-full ${colour}`}>{children}</b>;\n}" } },
          { word: ['Tailwind', 'While building it searches your files for class names and writes only the used ones into the CSS file. So there is no dead CSS, and the file hardly grows any more.'] },
          { play: { id: 'scan', title: 'Try it: why does this class not exist?', js: "// This is roughly how the search works: it reads text, it does not run your code\nconst known = ['bg-danger', 'bg-action', 'px-3'];\nconst find = source => known.filter(name => source.includes(name));\n\nconst wrong = 'className={`px-3 bg-${tone}`}';\nconst right = \"className={sale ? 'px-3 bg-danger' : 'px-3 bg-action'}\";\n\nconsole.log('found in the wrong one:', find(wrong));\nconsole.log('found in the right one:', find(right));", task: 'Explain to a colleague in one sentence why you must not put class names together.' } },
          { table: { title: 'Weighed up', head: ['Good', 'Price'], rows: [['quick, everything in one place', 'long lines in the HTML'], ['distances and colours come from one scale', 'you have to learn the names'], ['no dead CSS', 'special things sometimes become awkward']] } },
          { think: { q: 'Is it not the same as `style="padding: 12px"`?', a: 'No. Utility classes can do `hover:`, `dark:` and breakpoints, and their values come from a common scale.' } }
        ]
      },
      {
        title: 'Which class wins?',
        body: [
          'In all four ways you eventually meet the same question: a component has `p-4`, and someone passes `p-2` from outside. What applies?',
          { play: { id: 'order', title: 'Try it: the order in the HTML does not matter', task: 'Write `p-2 p-4` and then `p-4 p-2` in `className`. Does the result change?', js: "const file = ['.p-2 { padding: 0.5rem }', '.p-4 { padding: 1rem }'];     // order in the CSS file\nfunction winner(className) {\n  const classes = className.split(' ');\n  return file.filter(rule => classes.includes(rule.slice(1, 4))).at(-1);  // the later RULE wins\n}\nconsole.log('class=\"p-4 p-2\" ->', winner('p-4 p-2'));\nconsole.log('class=\"p-2 p-4\" ->', winner('p-2 p-4'));" } },
          'Twice the same result! For the browser the order **in the class attribute** means nothing. Only the order of the rules in the file counts. Many people do not know this, and look for the mistake for hours.',
          'The solutions, from good to makeshift:',
          { ordered: ['**Offer a variant**: `<Tag size="small">`. Then the component decides, and nobody has to know its inside.', '**Remove the loser**: `tailwind-merge` knows which classes contradict each other, and deletes the earlier one. It costs a few kilobytes and work at each render.', '**Layers**: the basic rules of the library are in `@layer components`, those from outside in a later layer. This works with plain CSS.', '`!important`: works once. The next person needs it too, and then nothing helps any more.'] },
          { think: { q: 'With CSS Modules someone passes `className` as well. Same problem?', a: 'Yes. Two files, and the order in the finished CSS decides. It depends on which file is imported first. So offer variants here too.' } }
        ]
      },
      {
        title: 'CSS-in-JS at runtime',
        body: [
          { word: ['CSS-in-JS', 'The style is written in the component, for example with styled-components or Emotion, and may use its props:'] },
          { code: { label: 'Tag.jsx', lang: 'jsx', src: "const Tag = styled.b`\n  padding: 0.25rem 0.75rem;\n  border-radius: 1rem;\n  background: ${props => props.$sale ? 'var(--color-danger)' : 'var(--color-surface-2)'};\n`;" } },
          { word: ['Runtime', 'The rule is made only while drawing: JavaScript puts the text together and inserts it into the page. This is convenient, but costs time in the browser of each visitor, and the library must be loaded along.'] },
          'With **Server Components** it becomes difficult: they do not run in the browser. Everything that uses such styles must be a client component. So today one rarely begins a new project with it. In existing projects it is very common.',
          { stepper: 'when' },
          { think: { q: 'A project uses it and runs well. Do you rebuild it?', a: 'Not because of that alone. Only if you have measured a problem, or if you want Server Components. And then step by step.' } }
        ]
      },
      {
        title: 'Zero-runtime',
        body: [
          { word: ['Zero-runtime', 'The attempt to combine both: you write styles in TypeScript, but while **building** a normal CSS file is made from it. For example with vanilla-extract or Panda CSS.'] },
          { word: ['Variant', 'Versions are described in a table, and TypeScript knows them:'] },
          { lines: { title: 'tag.css.ts', lang: 'ts', rows: [
            ['export const tag = recipe({', '`recipe` describes a component with its variants. It is calculated during the build.'],
            ['  base: { padding: \'0.25rem 0.75rem\', borderRadius: \'1rem\' },', 'These styles always apply.'],
            ['  variants: {', 'What can be chosen.'],
            ['    tone: {', 'The option is called `tone`.'],
            ['      normal: { background: vars.color.surface2 },', 'The normal colour. `vars` contains the colours of your design.'],
            ['      sale: { background: vars.color.danger, color: \'white\' },', 'The colour for sale prices.'],
            ['    },', ''],
            ['  },', ''],
            ['  defaultVariants: { tone: \'normal\' },', 'If nobody chooses, take this one.'],
            ['});', ''],
            ['// <b className={tag({ tone: \'sale\' })}>   ->  tone: \'sael\' is an error while writing', 'In use, a typing mistake is marked while you write.']
          ] } },
          { table: { title: 'Weighed up', head: ['Good', 'Price'], rows: [['nothing to do in the browser', 'an additional step while building'], ['typing mistakes are noticed', 'fewer people know it'], ['good for component libraries', 'values from the browser are not possible directly']] } },
          { think: { q: 'Why can `width: 37%` from a progress bar not be a variant?', a: 'The value is known only in the browser. While building, you would have to write a rule for each possible number.' } }
        ]
      },
      {
        title: 'Free values, and deciding',
        body: [
          { word: ['Free value', 'For values from the browser there is one trick that works in **all four**: a CSS variable in the `style` attribute.'] },
          { play: { id: 'free', title: 'Try it: one rule, any value', height: 110, html: "<style>\n  .bar { height: 22px; border-radius: 8px; border: 1px solid #888; overflow: hidden; }\n  .bar i { display: block; height: 100%; background: seagreen; width: var(--done, 0%); }\n</style>\n\n<div class=\"bar\" style=\"--done: 37%\"><i></i></div>\n<br>\n<div class=\"bar\" style=\"--done: 80%\"><i></i></div>", task: 'In React you write `style={{ \'--done\': done + \'%\' }}`. How many CSS rules do 1000 different bars need?' } },
          'And now decide. Go by the questions at the top:',
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'The team cannot agree. What do you suggest?', a: 'Everybody builds the same two real components in both ways, for a day. Then decide with what you have seen. And: only **one** way for new code.' } }
        ]
      }
    ],
    deeper: [
      { title: 'First the tokens', body: [
        'Whatever you choose: colours, distances and font sizes should be in CSS variables. They outlive every tool. Changing the tool later is then much less work.'
      ] },
      { title: 'Plain CSS has caught up', body: [
        'Nesting, `@layer` and `@scope` are in current browsers. For a small site, plain CSS with good names is a serious answer.'
      ] },
      { title: 'Overriding from outside', body: [
        'With Tailwind, a second class such as `p-2` after `p-4` does not automatically win: the order in the CSS **file** decides. Better offer a variant, or use a helper such as tailwind-merge.'
      ] },
      { title: 'Changing over', body: [
        'New way for new files, old ones when one touches them anyway. And name a date by which the old one is gone. Otherwise you soon have three ways side by side.'
      ] }
    ],
    walk: [
      'How would such an answer sound? The project: a shop with Next.js, six developers, two brands, some old global CSS.',
      { code: { label: 'an answer', lang: 'text', src: "QUESTIONS   \"Are Server Components used? Yes. Is there a component library\n            for other teams? No. Do all know CSS well? Half of them.\"\n\nEXCLUDED    \"Then CSS-in-JS at runtime is out. Every styled component\n            would have to be a client component.\"\n\nCHOICE      \"I would take Tailwind or CSS Modules. Because half of the team\n            is not very sure in CSS, Tailwind helps: the scale prevents\n            thirteen different greys.\"\n\nBRANDS      \"The two brands are not solved by the tool but by CSS\n            variables. bg-action points to --color-action, and each brand\n            sets another value.\"\n\nPRICE       \"The HTML becomes harder to read. So we build components\n            early, and nobody copies long lines.\"\n\nOLD         \"The global CSS stays in a layer of its own and gets smaller.\n            New code does not use it any more.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['QUESTIONS', 'First the situation, then the tool.'],
        ['EXCLUDED', 'One reason that decides, not a list of everything.'],
        ['BRANDS', 'Recognised what the tool does **not** solve.'],
        ['PRICE', 'You name the disadvantage of your own choice.']
      ] } },
      'If the interviewer prefers another way, that is not wrong. Ask: "What speaks for it in your project?" Perhaps you learn something that changes your choice.'
    ],
    mistakes: [
      { wrong: '"Tailwind is just inline styles."', right: 'It can do hover, dark mode and breakpoints, and the values come from a scale.' },
      { wrong: '`bg-${tone}`', right: "Whole names: `sale ? 'bg-danger' : 'bg-action'`" },
      { wrong: 'A new class for each percentage.', right: 'A CSS variable in `style`.' },
      { wrong: 'Beginning with the tool.', right: 'With the tokens and with the situation.' },
      { wrong: 'A new way without a plan for the old one.', right: 'Decide at the same time how the old one disappears.' },
      { wrong: '`className="p-4 p-2"`, and expecting the last one to win.', right: 'The order in the CSS file decides. Offer a variant, or remove the contradiction.' }
    ],
    say: [
      'First I ask about Server Components, the team and old code. These three nearly decide it.',
      'The most important difference is whether the CSS is finished after building or is made in the browser of the visitor.',
      'For fixed versions I take variants, for free values a CSS variable. That works in all four.',
      'Here I would take CSS Modules. The price is a second file for each component, and I can live with that.'
    ],
    follow: [
      ['Is CSS-in-JS dead?', 'At runtime I would rarely begin a new project with it. In the form that is finished while building it is very much alive.'],
      ['Does the long HTML of Tailwind make the page slow?', 'Hardly. The same words repeat and are compressed very well. In return the CSS file stays small.'],
      ['How do you share styles between components with CSS Modules?', 'Mostly not through classes but through a component. For values there are the tokens.'],
      ['What would you take for a component library?', 'Finished CSS files, for example from vanilla-extract or CSS Modules, so that nobody has to take over your tool. And CSS variables as the places where you may adapt it.'],
      ['How do CSS Modules avoid collisions?', 'While building each class gets a new name made of file and class. In the component I use the finished name through an object.'],
      ['Someone passes `p-2`, the component has `p-4`. What applies?', 'The rule that comes later in the CSS file, not the one later in the attribute. So I offer a variant instead of classes from outside.']
    ],
    quiz: [
      ['What is the problem with global CSS?', 'Names collide, and nobody dares to delete anything.'],
      ['What do CSS Modules do?', 'They make each class name unique while building.'],
      ['Why no composed class names in Tailwind?', 'It searches the text of the files and finds only whole names.'],
      ['What does "runtime" mean with CSS-in-JS?', 'The rules are made only in the browser.'],
      ['How do you handle a free value?', 'With a CSS variable in `style`.'],
      ['What belongs to every choice?', 'A reason and its price.'],
      ['Does the order in `class="a b"` matter for the design?', 'No. Specificity, layers and the order of the rules in the CSS count.']
    ],
    takeaways: [
      'All four prevent collisions.',
      'The question is when the CSS is made.',
      'Tokens first, they outlive the tool.',
      'Variants for fixed, variables for free values.',
      'Name the price of your choice.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 210', title: 'When is the CSS made?',
        desc: 'While building: CSS Modules, Tailwind, zero-runtime. In the browser: CSS-in-JS at runtime.',
        caption: 'Three of the four are finished before anybody opens the page.',
        svg: `${B(6, 8, 200, 40, 'f-green', 'while building')}${B(218, 8, 138, 40, 'f-yellow', 'in the browser')}${['CSS Modules', 'Tailwind', 'zero-runtime'].map((n, i) => B(21, 60 + i * 48, 170, 40, 'f-blue', n)).join('')}${B(218, 60, 138, 56, 'f-blue', 'CSS-in-JS', 'at runtime')}${T(287, 146, 'costs JavaScript', 'd-dim d-small d-mid')}${T(287, 164, 'for each visitor', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'when', viewBox: '0 0 360 190', title: 'What the visitor waits for',
        desc: 'Finished in building: HTML, CSS, painted. At runtime: HTML, library, make rules, painted.',
        svg: frames([[1, 'In both cases the HTML comes first.'], [2, 'On the left the finished CSS file. On the right first the library in JavaScript.'], [3, 'On the left the page can be painted. On the right the rules are only being made now.'], [4, 'Now the right one, too. On a fast computer nobody notices it, on a slow phone they do.']].map(([n, t]) => [t, `${T(90, 18, 'finished before', 'd-dim d-small d-mid')}${T(270, 18, 'at runtime', 'd-dim d-small d-mid')}${[['HTML', 'f-blue'], ['CSS file', 'f-blue'], ['painted', 'f-green']].slice(0, n).map(([s, c], i) => B(16, 28 + i * 40, 148, 34, c, s)).join('')}${[['HTML', 'f-blue'], ['library', 'f-yellow'], ['make rules', 'f-yellow'], ['painted', 'f-green']].slice(0, n).map(([s, c], i) => B(196, 28 + i * 40, 148, 34, c, s)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Which one would I take?',
        intro: 'Describe the project.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wt-s" checked> Server Components</label><label><input type="checkbox" class="wt-l"> a library for other teams</label><label><input type="checkbox" class="wt-c"> everybody knows CSS well</label></div><div class="demo-stage"><b class="wt-o"></b></div><p class="demo-readout wt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = $('.wt-s').checked, l = $('.wt-l').checked, c = $('.wt-c').checked; G.put($('.wt-o'), l ? 'Zero-runtime or CSS Modules' : c ? 'CSS Modules' : 'Tailwind'); G.put($('.wt-r'), (l ? 'The others get a finished CSS file and do not have to take over your tool. ' : c ? 'Ordinary CSS without a new language. Price: a second file. ' : 'The scale guides people who are not so sure. Price: long lines. ') + (s ? 'CSS-in-JS at runtime is out because of the Server Components.' : 'CSS-in-JS at runtime would also be possible, but it costs time in the browser.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'This is my opinion, not a law. What counts is that you can give a reason.'
      },
      {
        title: 'Variant or variable?',
        intro: 'How do you get this value into the CSS?',
        markup: `<div class="demo-stage"><b class="vv-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Variant</button><button type="button" data-a="1">CSS variable</button><button type="button" class="vv-n">Next</button></div><p class="demo-readout vv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['a button: small, medium, large', 0, 'Three fixed versions, known beforehand.'], ['a progress of 37 percent', 1, 'Any number, known only in the browser.'], ['a warning or an error', 0, 'Two fixed kinds.'], ['the colour that the user has chosen', 1, 'Millions of possibilities.'], ['the position of the mouse', 1, 'It changes many times per second.']]; let at = 0;
          function draw() { G.put($('.vv-q'), Q[at][0]); G.put($('.vv-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.vv-r'), (+b.dataset.a === a ? 'Right. ' : 'I would take a ' + (a ? 'variable' : 'variant') + '. ') + w); });
          $('.vv-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Can you list all the values? Then a variant. Otherwise a variable.'
      }
    ],
    prereqs: [['css-basics', 'selectors and the cascade'], ['custom-properties-tokens', 'tokens, because all four need them'], ['react-basics', 'components and props']],
    related: ['custom-properties-tokens', 'container-queries', 'modern-css-production', 'component-api-design', 'specificity'],
    staff: [
      'With each new way, plan the end of an old one.',
      'Move the parts first that are drawn often.',
      'A library delivers a finished CSS file.',
      'Ask of every benchmark: on which device?'
    ],
    sources: [
      ['CSS Modules', 'https://github.com/css-modules/css-modules'],
      ['Tailwind CSS: Detecting classes in source files', 'https://tailwindcss.com/docs/detecting-classes-in-source-files'],
      ['vanilla-extract', 'https://vanilla-extract.style'],
      ['Emotion', 'https://emotion.sh/docs/introduction'],
      ['Next.js: CSS-in-JS', 'https://nextjs.org/docs/app/guides/css-in-js'],
      ['styled-components: a decade', 'https://styled-components.com/blog/celebrating-a-decade-of-styled-components'],
      ['MDN: @scope', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@scope']
    ],
    portal: {
      good: ['Two groups: CSS finished in the build (CSS Modules, Tailwind, zero-runtime such as vanilla-extract) or made in the browser (Emotion, styled-components). With Server Components the first group needs nothing extra. Tokens first; they outlive the tool.', 'Fixed version = variant class; free value = CSS variable in style, one rule instead of 1,000. Tailwind: whole class names only, and the order in the CSS file decides, not in the attribute. Name the price of your choice; never three systems at once.'],
      code: { lang: 'jsx', tags: ['css', 'react'], src: "/* CSS Modules: tag.module.css + import css from './tag.module.css' */\n<b className={sale ? `${css.tag} ${css.sale}` : css.tag}>Pen</b>\n\n/* Tailwind: whole names, never `bg-${tone}` */\n<b className={`px-3 py-1 rounded-full ${sale ? 'bg-danger' : 'bg-surface-2'}`}>Pen</b>\n\n/* zero-runtime: tag.css.ts, becomes a CSS file in the build */\nexport const tag = recipe({ base: { padding: '0.25rem 0.75rem' }, variants: { tone: { sale: { background: 'var(--color-danger)' } } } });\n<b className={tag({ tone: 'sale' })}>Pen</b>\n\n/* runtime: made in the browser */\nconst Tag = styled.b`padding: 0.25rem 0.75rem; background: ${p => p.$sale ? 'var(--color-danger)' : 'var(--color-surface-2)'};`;\n\n/* a free value, in all four: one rule, the value on the element */\n/* .bar { width: var(--done, 0%); } */\n<i className={css.bar} style={{ '--done': `${done}%` }} />" }
    }
  });
})();
