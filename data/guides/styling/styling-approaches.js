(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  const ways = ['CSS Modules', 'Tailwind', 'zero-runtime', 'runtime'];
  // One stepper frame: a question at the top, the four ways with a verdict each (0 fine, 1 with a catch, 2 trouble), a note.
  const fr = (q, list, note) => `${B(12, 12, 696, 40, q ? bl : gr, [q || 'the four candidates', 'd-bold'])}${ways.map((w, i) => B(12 + i * 176, 66, 168, 76, q ? [ok, ye, bad][list[i][0]] : gr, [w, 'd-bold'], [list[i][1], 'd-small'])).join('')}${T(12, 172, note)}`;

  registerGuide('styling-approaches', {
    schema: 2,
    id: 'styling-approaches', track: 'styling', order: 3, level: 'Medium',
    title: 'Styling approaches compared: CSS Modules, Tailwind, CSS-in-JS and zero-runtime CSS',
    concepts: ['styling', 'css modules', 'tailwind', 'css-in-js', 'architecture'],
    verified: '2026-12-26',
    goal: 'A fancy dress hire gets a new shop. Henk would like to write CSS files. Casper would like Tailwind. The old shop was made with CSS-in-JS and nobody wants to throw that away. Before the three of them argue, we build the **same** two parts in four ways and measure. By the end of this guide you will be able to say what each way costs, and give a recommendation that rests on the project and not on taste.',
    question: ['How would you choose a styling approach for a new React app?'],
    ask: [
      'Are there **Server Components**, or does everything run in the browser?',
      'One app, or a component library for many?',
      'How many people write in it, and how well do they know CSS?',
      'Are there several brands or themes?',
      'Is there old code that has to go on living beside it?'
    ],
    plain: 'They are not waiting for your favourite. They want to see that you ask questions first, that you can name one drawback of your own choice, and that you know what the browser has to do in each case.',
    expects: [
      'Four ways in one sentence each.',
      'The most important difference: is the CSS finished **before** the page is loaded or not?',
      'What this means for Server Components.',
      'How each one deals with a value that changes, such as a width in percent.',
      'What Tailwind is **not**: inline styles.',
      'A recommendation, with one honest drawback.',
      'That tokens matter more than the tool.'
    ],
    words: [
      ['Global CSS', 'Counts for the whole page. Two classes with the same name get in each other\'s way.'],
      ['CSS Modules', 'Ordinary CSS files. The build makes each class name unique.'],
      ['Utility class', 'A class that does exactly one thing: `p-4`.'],
      ['Tailwind', 'Makes utility classes, and only those that it finds in your files.'],
      ['CSS-in-JS', 'Styles stand in the JavaScript, next to the component.'],
      ['Runtime', 'While the page is running, in the browser of the visitor.'],
      ['Zero-runtime', 'Written in TypeScript, but an ordinary CSS file after the build.'],
      ['Recipe', 'A list of variants of a component: size, tone, state.'],
      ['Variant', 'One of several fixed forms, such as "late".'],
      ['Free value', 'A value that is only known at runtime, such as 37 %.'],
      ['Server Component', 'Runs only on the server. Its JavaScript never reaches the browser.'],
      ['Hydration', 'React takes over the HTML that came from the server.'],
      ['Atomic CSS', 'Each declaration stands in the file only once.'],
      ['Dead CSS', 'Rules that nobody uses, and that nobody dares to delete.']
    ],
    prereqs: [
      ['css-basics', 'selectors and the cascade'],
      ['custom-properties-tokens', 'tokens, because all four need them'],
      ['react-basics', 'components and props']
    ],
    analogy: {
      title: 'four ways to get a costume',
      paras: [
        'You need a costume for tonight. You can sew one yourself and put **your name** in it, so that nobody mixes it up. That is CSS Modules. You can take a **box of single pieces**: hat, belt, boots, and put them together. That is Tailwind.',
        'You can order from a tailor. If the tailor sews **the evening before**, the costume is hanging finished in the cupboard. That is zero-runtime. If you take the tailor **with you to the party**, they sew while you are standing at the door. The costume will be just as nice, and it can still be changed at midnight. But you carry the tailor along, sewing machine and all, and everybody behind you has to wait. That is CSS-in-JS at runtime.'
      ]
    },
    figures: [
      {
        id: 'when', viewBox: '0 0 720 216', title: 'When does the CSS come into being?',
        desc: 'Two columns: in the build, and in the browser. CSS Modules, Tailwind and zero-runtime become a CSS file in the build and the browser only loads it. Runtime CSS-in-JS has nothing in the build. In the browser it loads a library, builds the text, makes a class name and inserts a rule.',
        caption: 'This line decides more than how it looks while writing.',
        svg: `${T(224, 22, 'in the build', 'd-bold d-mid')}${T(546, 22, 'in the browser of the visitor', 'd-bold d-mid')}<path class="d-line d-dash" d="M372 12 V206"/>${ways.map((w, i) => T(12, 56 + i * 46, w, 'd-small') + (i < 3 ? B(126, 34 + i * 46, 230, 36, ok, [['unique names', 'search for words', 'run the TypeScript'][i] + ', CSS file', 'd-small']) + B(388, 34 + i * 46, 320, 36, gr, ['load the file', 'd-small']) : B(126, 172, 230, 36, no, ['nothing', S]) + B(388, 172, 320, 36, bad, ['library, text, class name, new rule', 'd-small']))).join('')}`
      },
      {
        id: 'same', viewBox: '0 0 720 240', title: 'Our two parts, measured',
        desc: 'Bars for the JavaScript that is added, compressed. CSS Modules 0.2 kilobytes, Tailwind 0.2, vanilla-extract 1.0, Emotion 11.4. On the right the number of rules made in the browser: 0, 0, 0, 1004.',
        caption: 'Compressed, without React. For Emotion the library itself is nearly all of it, so a bigger app does not have ten times as much.',
        svg: `${T(150, 22, 'JavaScript of its own', 'd-small')}${T(640, 22, 'rules in the browser', 'd-small d-mid')}${[['CSS Modules', .2, '0', ok], ['Tailwind', .2, '0', ok], ['vanilla-extract', 1, '0', ok], ['Emotion', 11.4, '1,004', bad]].map(([n, v, r, f], i) => T(12, 56 + i * 46, n, 'd-small') + `<rect class="${f}" x="150" y="${36 + i * 46}" width="${Math.max(4, v * 26)}" height="30" rx="5"/>` + T(162 + Math.max(4, v * 26), 56 + i * 46, v.toFixed(1) + ' kB', 'd-small') + B(590, 36 + i * 46, 100, 30, f, [r, 'd-bold'])).join('')}${T(12, 232, '1,000 price tags and 1,000 bars, each with a width of its own', S)}`
      },
      {
        id: 'rule', viewBox: '0 0 720 206', title: 'A free value: a new rule, or a variable?',
        desc: 'Above: the width goes into the style text. For 1, 2, 3 percent three rules are made, and so on. Below: the rule says width var done and exists once. Each element brings its value along in its style attribute.',
        caption: 'The lower way works with **all four**. It is the most useful thing in this guide.',
        svg: `${T(12, 24, 'width: ${p =&gt; p.done}%', M)}${['.a { width: 1% }', '.b { width: 2% }', '.c { width: 3% }', '… 1,000 rules'].map((s, i) => B(12 + i * 176, 36, 168, 40, bad, [s, M])).join('')}<path class="d-line d-dash" d="M12 98 H708"/>${T(12, 124, 'width: var(--done)', M)}${B(12, 136, 228, 40, ok, ['.bar { width: var(--done) }', M])}${A('M244 156 H282')}${B(290, 136, 418, 40, gr, ['style="--done: 1%"   "--done: 2%"   "--done: 3%"', M])}${T(12, 198, 'one rule, for as many bars as you like', S)}`
      },
      {
        id: 'grow', viewBox: '0 0 720 232', title: 'Does the CSS grow with the app?',
        desc: 'Sizes for 10, 50 and 200 components. A class for each component: 2.2, 11.4, 46.0 kilobytes raw. A class for each declaration: 1.8, 2.4, 2.4. Compressed at 200: 4.6 against 0.6 plus 3.2 for the longer class names.',
        caption: 'Raw, it looks like a huge difference. Compressed, and with the long class names counted in, it is 4.6 against 3.8.',
        svg: `${T(12, 22, 'raw, in kB', 'd-small')}${[['10', 2.2, 1.8], ['50', 11.4, 2.4], ['200', 46, 2.4]].map(([n, a, b], i) => T(12, 60 + i * 44, n, 'd-small') + `<rect class="${ye}" x="50" y="${36 + i * 44}" width="${a * 6}" height="16" rx="3"/><rect class="${ok}" x="50" y="${55 + i * 44}" width="${b * 6}" height="16" rx="3"/>` + T(58 + a * 6, 49 + i * 44, a.toFixed(1), S)).join('')}${T(150, 46, '', S)}${T(430, 22, 'compressed, at 200 components', 'd-small')}${B(430, 36, 278, 44, ye, ['a class for each component: 4.6 kB', 'd-small'])}${B(430, 90, 278, 60, ok, ['a class for each declaration:', 'd-small'], ['0.6 kB, plus 3.2 kB of class names', 'd-small'])}${T(12, 184, 'yellow: a class for each component, as in CSS Modules', S)}${T(12, 206, 'green: a class for each declaration, as in Tailwind', S)}`
      },
      {
        id: 'order', viewBox: '0 0 720 178', title: 'p-2 or p-4: who wins?',
        desc: 'Two elements, class p-2 p-4 and class p-4 p-2. Both get 16 pixels, because in the CSS file p-4 stands after p-2. The order in the class attribute does not matter.',
        caption: 'So "I will just append a class to override it" is luck. Better to offer a variant.',
        svg: `${B(12, 24, 230, 44, gr, ['p-2 p-4', M])}${B(12, 92, 230, 44, gr, ['p-4 p-2', M])}${A('M246 46 H288')}${A('M246 114 H288')}${B(296, 24, 210, 112, bl, ['in the CSS file', 'd-bold'], ['.p-2 { … 8px }', M], ['.p-4 { … 16px }', M])}${A('M510 80 H552')}${B(560, 24, 148, 112, ok, ['16px', 'd-bold'], ['both times', 'd-small'])}${T(12, 166, 'the last rule in the file wins, not the last word in the attribute', S)}`
      }
    ],
    steppers: [{
      id: 'choose', viewBox: '0 0 720 184', title: 'The fancy dress hire decides',
      desc: 'Seven frames. The four candidates are asked one after the other: Server Components, free values, six people of whom two are new, themes, deleting, old code. Runtime gets a catch for Server Components and for free values. At the end the team takes CSS Modules for the new shop with tokens and leaves the old part as it is.',
      svg: `<g class="step-frame" data-caption="Step 1: four ways, all four have proved themselves in big apps. None of them is wrong.">${fr('', [[0, 'own files'], [0, 'single pieces'], [0, 'TypeScript, build'], [0, 'in the browser']], 'So we do not ask which one is the best. We ask what our project needs.')}</g>
        <g class="step-frame" data-caption="Step 2: the new shop uses Server Components. Most of its parts never send JavaScript.">${fr('Server Components?', [[0, 'fine'], [0, 'fine'], [0, 'fine'], [1, 'depends on the library']], 'styled-components has learned it in version 6. Emotion is still working on it.')}</g>
        <g class="step-frame" data-caption="Step 3: there is a bar that shows how much of a costume has been cleaned, in percent.">${fr('a free value, 37 %?', [[0, 'custom property'], [0, 'custom property'], [0, 'custom property'], [1, 'works, new rules']], 'With a custom property, all four can do it.')}</g>
        <g class="step-frame" data-caption="Step 4: six people work on it, and two of them come next month.">${fr('how quickly do new people find their way?', [[0, 'if they know CSS'], [1, 'learn the names'], [1, 'learn the library'], [1, 'learn the library']], 'Here opinions differ. So let somebody new try it out.')}</g>
        <g class="step-frame" data-caption="Step 5: a costume category is dropped. What happens to its CSS?">${fr('deleting?', [[0, 'delete the file too'], [0, 'gone by itself'], [0, 'gone with the import'], [0, 'gone with the part']], 'This was the great weakness of global CSS. All four have solved it.')}</g>
        <g class="step-frame" data-caption="Step 6: the old part of the shop is made with Emotion, and it works.">${fr('and the old code?', [[0, 'lives beside it'], [1, 'its base styles?'], [0, 'lives beside it'], [0, 'already there']], 'Nobody rewrites it all. Common tokens hold the two together.')}</g>
        <g class="step-frame" data-caption="Step 7: they decide on CSS Modules for what is new, with common tokens. The drawback is written down with it.">${fr('the decision', [[0, 'for what is new'], [1, 'just as good here'], [1, 'if we make a library'], [1, 'stays where it is']], 'Drawback: one more file for each component, and one has to think of names.')}</g>`
    }],
    bigPicture: [
      'Few topics bring developers to blows so quickly. That is because people compare how it feels while **writing**. For the visitor something else counts: is there a finished CSS file, or does their phone first have to work out the styles for itself?',
      { figure: 'when' },
      'With this line in your head, the four ways become only two groups. Within the first group you may choose by taste, and in the interview you may say so. Between the groups, there is a real technical reason.'
    ],
    stepsIntro: [
      'We build a price tag with a variant ("late", if a costume is overdue) and a bar with a free value (how far the cleaning has got). All four look the same and use the same tokens.'
    ],
    steps: [
      {
        title: 'first settle the tokens',
        body: [
          'Before the tool comes the agreement: `--color-action`, `--color-danger`, a scale for distances. All four ways read them. If you change the tool in three years, they stay.',
          'Without tokens every way becomes a mess. With tokens nearly every way becomes good. Say this sentence early, it takes the heat out of the discussion.'
        ]
      },
      {
        title: 'CSS Modules: ordinary CSS with a name tag',
        body: [
          'You write `.tag` in a file and import it. The build turns it into a name that exists only once. In our test, two files both had a `.tag`, and out came `hats_tag` and `capes_tag`.',
          '**Good**: everything that CSS can do works at once, `@container`, `:has()`, nesting. No library, no runtime. **Less good**: two files for each component, and TypeScript only notices a wrong class name with additional help.'
        ]
      },
      {
        title: 'Tailwind: a box with single pieces',
        body: [
          'You put together finished classes: `px-4 py-2 rounded-lg`. Tailwind goes through your files, looks for such words, and writes only these into the CSS. So the file hardly grows.',
          'It is **not** the same as inline styles: `hover:`, `dark:`, `@container` all work, and the values come from your tokens.',
          'Two traps. It finds only **whole** words. With `bg-${tone}`, the class is missing in the CSS, and nobody complains. And with two classes for the same thing, it is not the later one in the attribute that wins.',
          { figure: 'order' }
        ]
      },
      {
        title: 'CSS-in-JS at runtime: the tailor comes along',
        body: [
          'With Emotion or styled-components, the style stands in the component and may read its props. That is very pleasant to write, and many good component libraries are built like this.',
          { figure: 'same' },
          'The price: the library, here 11 kB, and work in the browser. Our bars each had a width of their own, and from this 1,000 rules were made. After each new rule, the browser may have to look at the styles of the page again.',
          'And with Server Components: these libraries grew up with context and effects, which do not exist there. styled-components has caught up here in version 6. For Emotion, the Next.js documentation still said in December 2026 that it is being worked on.'
        ]
      },
      {
        title: 'zero-runtime: the tailor sews the evening before',
        body: [
          'With vanilla-extract you write TypeScript in a file ending in `.css.ts`. The build runs it and makes a CSS file. What is left in the browser is a small function that puts class names together, for us 1 kB in all.',
          '**Good**: types. If you write `tone: \'dangr\'`, the editor complains. Ideal for a component library with many variants. **Less good**: one more step in the build, and the styles cannot know anything that only exists in the browser. StyleX and Panda go a similar way.'
        ]
      },
      {
        title: 'put free values into a custom property',
        body: [
          'The strongest argument for runtime was always: "But my value changes!" For fixed forms, take a class for each variant. For free values, set a variable in the `style` attribute and read it in the CSS.',
          { figure: 'rule' },
          'With this, Emotion too went down from 1,004 rules to 5. If you have to keep an old code base, this is the change with the best return.'
        ]
      },
      {
        title: 'ask the project, then decide',
        body: [
          { stepper: 'choose' },
          'Build **one** real part in the two ways that are left over, not a button but something with variants, a dark theme and a free value. After an afternoon the team knows more than after ten articles.',
          'Then write half a page: what we take, why, what is unpleasant about it, and when we would look again. After that, there is no more arguing about it in reviews.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The four side by side' },
      { table: { title: 'What each one gives and takes', head: ['', 'CSS Modules', 'Tailwind', 'zero-runtime', 'runtime'], rows: [['CSS finished in the build', 'yes', 'yes', 'yes', 'no'], ['Own JS here', '0.2 kB', '0.2 kB', '1.0 kB', '11.4 kB'], ['Server Components', 'yes', 'yes', 'yes', 'depends'], ['Types for variants', 'no', 'with a helper', 'yes', 'yes'], ['New CSS features', 'at once', 'mostly at once', 'mostly', 'mostly'], ['Fits well', 'teams that like CSS', 'many screens, quickly', 'a component library', 'existing code']] } },
      { h3: 'The file that does not grow' },
      'An often heard argument for Tailwind: the CSS stays small. That is true, and we have counted it with 200 invented components, each with ten declarations.',
      { figure: 'grow' },
      'Raw it is 46 kB against 2.4. But the long class names go somewhere too: into the HTML and the JavaScript. And text that resembles itself can be compressed very well. In the end it was 4.6 against 3.8 kB. This is no reason for or against. Real apps will differ from our invented ones, so measure yours.',
      { callout: { kind: 'staff', paras: ['The best answer has three sentences: "For a new Next.js app I take something that is finished in the build. Between CSS Modules and Tailwind, I let the team decide, because both are good. CSS-in-JS at runtime I would keep where it already stands, but not begin anew, because it sends work to the phone that the build can do."'] } }
    ],
    staffIntro: 'The choice itself is made in an afternoon. What costs years is changing it, and having three of them at once.',
    staffPoints: [
      { title: 'Never have three at the same time', body: [
        'In grown apps one finds Sass from 2017, styled-components from 2020 and Tailwind from last year. Each of them brings its own base styles, its own order of rules and its own colours. If you add a new one, decide on the same day how the oldest disappears, and count its files once a month. If nobody has time for that, then there is also no time for the new one.'
      ] },
      { title: 'Move without a big bang', body: [
        'If you leave a runtime library: first pull the tokens out into custom properties, so that old and new look the same. Then forbid new imports with a lint rule. Then begin with parts that are drawn **often**, rows of tables for example, because there it is worth the most. Whatever is rarely drawn and never changed may stay for years. Cascade layers help to fix who wins: `@layer old, new`.'
      ] },
      { title: 'A library decides for others', body: [
        'If you make a component library, your choice becomes a condition for everybody who uses it. With Tailwind they have to have Tailwind, and in a matching version. With runtime CSS-in-JS they all load the library. The most polite form is a finished CSS file and custom properties for turning things. That works in every app, even in one that does not know React.'
      ] },
      { title: 'Do not believe any measurement, ours included', body: [
        'We measured the size, and the number of rules, because these can be counted. The time for drawing we also looked at, but in jsdom, which works out no layout and paints nothing. The numbers lay between 28 and 58 milliseconds, and they jumped from run to run. From this nothing follows for a phone. If somebody shows you a chart that says "three times faster", ask on which device, with how many elements, and whether rules were being added at the time.'
      ] }
    ],
    walks: [
      { label: 'CSS Modules', lang: 'jsx',
        code: `/* modules.module.css */
.tag   { display: inline-block; padding: 0.5rem 1rem; border-radius: 0.5rem; background: var(--color-action); color: var(--color-on-action); }
.tag:hover { filter: brightness(1.1); }
.late  { background: var(--color-danger); }
.bar   { height: 0.5rem; background: var(--color-action); width: var(--done, 0%); }

/* modules.jsx */
import css from './modules.module.css';
export const Tag = ({ late, children }) => <b className={late ? \`\${css.tag} \${css.late}\` : css.tag}>{children}</b>;
export const Bar = ({ done }) => <i className={css.bar} style={{ '--done': \`\${done}%\` }} />;`,
        notes: [
          '`var(--done, 0%)`: if somebody forgets the value, the bar is empty and not full.',
          'Two classes in one string. With more than two, a small helper like `clsx` is pleasant.'
        ] },
      { label: 'Tailwind', lang: 'jsx',
        code: `const base = 'inline-block px-4 py-2 rounded-lg text-on-action hover:brightness-110';
export const Tag = ({ late, children }) => <b className={\`\${base} \${late ? 'bg-danger' : 'bg-action'}\`}>{children}</b>;
export const Bar = ({ done }) => <i className="h-2 bg-action w-(--done)" style={{ '--done': \`\${done}%\` }} />;`,
        notes: [
          'Tested with version 4.3.5. `w-(--done)` is the short form for `width: var(--done)`.',
          'Both background classes stand there in full, so that Tailwind finds them. Never `bg-` plus a variable.',
          '`bg-action` exists because our theme has `--color-action`.'
        ] },
      { label: 'Runtime: Emotion, and the cheap way for the bar', lang: 'jsx',
        code: `/* emotion.jsx */
import styled from '@emotion/styled';
export const Tag = styled('b', { shouldForwardProp: name => name !== 'late' })\`
  display: inline-block; padding: 0.5rem 1rem; border-radius: 0.5rem;
  background: \${p => (p.late ? 'var(--color-danger)' : 'var(--color-action)')}; color: var(--color-on-action);
  &:hover { filter: brightness(1.1); }
\`;
export const Bar = styled('i', { shouldForwardProp: name => name !== 'done' })\`
  height: 0.5rem; background: var(--color-action); width: \${p => p.done}%;
\`;
/* emotion-steady.jsx */
import styled from '@emotion/styled';
export { Tag } from './emotion.jsx';
const Line = styled.i\`height: 0.5rem; background: var(--color-action); width: var(--done);\`;
export const Bar = ({ done }) => <Line style={{ '--done': \`\${done}%\` }} />;`,
        notes: [
          'Above, each new width is new text, so a new class and a new rule.',
          'Below, the text never changes. In the test: 11 widths gave 11 rules above and 1 below.',
          '`shouldForwardProp` keeps `late` and `done` from landing in the HTML as attributes.'
        ] },
      { label: 'Zero-runtime: vanilla-extract', lang: 'ts',
        code: `/* extract.css.ts */
import { createVar, style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

export const tag = recipe({
  base: { display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '0.5rem', color: 'var(--color-on-action)', ':hover': { filter: 'brightness(1.1)' } },
  variants: { late: { true: { background: 'var(--color-danger)' }, false: { background: 'var(--color-action)' } } },
  defaultVariants: { late: false },
});
export const done = createVar();
export const bar = style({ height: '0.5rem', background: 'var(--color-action)', width: done });
/* extract.jsx */
import { bar, done as doneVar, tag } from './extract.css.ts';
export const Tag = ({ late, children }) => <b className={tag({ late: !!late })}>{children}</b>;
export const Bar = ({ done }) => <i className={bar} style={{ [doneVar.slice(4, -1)]: \`\${done}%\` }} />;`,
        notes: [
          'The upper file runs only in the build. It must not know anything of `window`.',
          '`recipe` returns a function that knows the variants, with types.',
          'For variables there is also a helper in `@vanilla-extract/dynamic`. We did without it, to show what happens.'
        ] },
      { label: 'measure.mjs: load and rules', lang: 'js',
        code: `// The same two parts, four ways: what does the browser have to load, and what does it have to do?
import { gzipSync } from 'node:zlib'; import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild'; import { compile } from 'tailwindcss'; import { vanillaExtractPlugin } from '@vanilla-extract/esbuild-plugin'; import { JSDOM } from 'jsdom';
import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module';
process.chdir(import.meta.dirname); mkdirSync('out', { recursive: true });
const gz = text => gzipSync(text, { level: 9 }).length, kb = n => (n / 1000).toFixed(1).padStart(5) + ' kB';
const external = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'];

const require = createRequire(import.meta.url), theme = '@theme { --color-action: #1f5a3c; --color-on-action: #fff; --color-danger: #9f1239; }';
export const tailwind = async words => (await compile(\`@layer theme, utilities; @import "tailwindcss/theme.css" layer(theme); @import "tailwindcss/utilities.css" layer(utilities); \${theme}\`, { base: process.cwd(), loadStylesheet: async (id, base) => { const path = require.resolve(id); return { path, base, content: await readFile(path, 'utf8') }; } })).build(words);

const result = {};
for (const way of ['modules', 'tailwind', 'extract', 'emotion', 'emotion-steady']) {
  const { outputFiles } = await build({ entryPoints: [\`\${way}.jsx\`], bundle: true, minify: true, format: 'esm', jsx: 'automatic', external, define: { 'process.env.NODE_ENV': '"production"' }, outdir: 'out', write: false, plugins: way === 'extract' ? [vanillaExtractPlugin()] : [] });
  const js = outputFiles.find(f => f.path.endsWith('.js')).text; let css = outputFiles.find(f => f.path.endsWith('.css'))?.text ?? '';
  if (way === 'tailwind') css = (await build({ stdin: { contents: await tailwind((await readFile('tailwind.jsx', 'utf8')).split(/[\\s'"\`]+/)), loader: 'css' }, minify: true, write: false })).outputFiles[0].text;
  writeFileSync(\`out/\${way}.mjs\`, js); writeFileSync(\`out/\${way}.css\`, css); result[way] = { js: gz(js), css: css ? gz(css) : 0 };
}

// Now draw 1,000 tags and 1,000 bars, each bar with its own width.
const { window } = new JSDOM('<!doctype html><body>', { pretendToBeVisual: true }); Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement });
const { createElement } = await import('react'), { createRoot } = await import('react-dom/client'), { flushSync } = await import('react-dom');
const middle = list => list.sort((a, b) => a - b)[list.length >> 1];
for (const way of Object.keys(result)) {
  const { Tag, Bar } = await import(\`./out/\${way}.mjs\`), times = [];
  const App = ({ move }) => Array.from({ length: 1000 }, (_, i) => [createElement(Tag, { key: \`t\${i}\`, late: i % 3 === 0 }, 'Pirate'), createElement(Bar, { key: \`b\${i}\`, done: ((i + move) % 1000) / 10 })]);
  for (let round = 0; round < 15; round++) { const box = document.createElement('div'), root = createRoot(box), start = performance.now(); flushSync(() => root.render(createElement(App, { move: round }))); times.push(performance.now() - start); root.unmount(); }
  const rules = [...document.styleSheets].reduce((n, s) => n + s.cssRules.length, 0) + [...document.head.querySelectorAll('style')].filter(s => !s.sheet?.cssRules.length).length;
  Object.assign(result[way], { ms: middle(times), rules }); document.head.replaceChildren();
}
console.log('way               own JS     CSS   draw 2,000   rules made in the browser');
for (const [way, r] of Object.entries(result)) console.log(way.padEnd(15), kb(r.js), kb(r.css), \`\${r.ms.toFixed(0).padStart(8)} ms\`, String(r.rules).padStart(10));
rmSync('out', { recursive: true });`,
        notes: [
          'It printed for its own JavaScript: 0.2, 0.2, 1.0, 11.4 and 11.5 kB. For rules in the browser: 0, 0, 0, 1004 and 5.',
          'Tailwind\'s CSS has 0.7 kB here and the others 0.2, because its variables come along. With two parts this stands out, with two hundred it does not.',
          'The milliseconds come from jsdom. We print them, but we draw no conclusion from them.'
        ] },
      { label: 'checks.test.js: four claims, tested', lang: 'js',
        code: `// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { compile } from 'tailwindcss';
import { expect, test } from 'vitest';

const require = createRequire(import.meta.url);
const load = async (id, base) => { const path = require.resolve(id); return { path, base, content: readFileSync(path, 'utf8') }; };
const theme = '@import "tailwindcss/theme.css"; @import "tailwindcss/utilities.css"; @theme { --color-action: #1f5a3c; --color-danger: #9f1239; }';
const tailwind = async words => (await compile(theme, { base: '.', loadStylesheet: load })).build(words);
const css = async (name, contents) => (await build({ stdin: { contents, loader: 'local-css', sourcefile: name }, write: false })).outputFiles[0].text;

test('Tailwind: the order in the class attribute does not matter, the order in the CSS file does', async () => {
  const file = await tailwind(['p-4', 'p-2']);
  expect(file.indexOf('.p-2')).toBeLessThan(file.indexOf('.p-4'));                     // so p-4 wins, both times
  const { window } = new JSDOM(\`<style>.p-2 { padding: 8px } .p-4 { padding: 16px }</style><b class="p-2 p-4"></b><i class="p-4 p-2"></i>\`);
  expect(['b', 'i'].map(t => window.getComputedStyle(window.document.querySelector(t)).padding)).toEqual(['16px', '16px']);
});
test('Tailwind finds whole words only: a name put together from pieces is missing in the CSS', async () => {
  const words = 'const bg = \`bg-\${tone}\`; const fixed = { late: "bg-danger" };'.split(/[^\\w-]+/);
  const file = await tailwind(words); expect(file).toContain('.bg-danger'); expect(file).not.toContain('.bg-action');
});
test('CSS Modules: two files may both call their class .tag', async () => {
  const [a, b] = await Promise.all([css('hats.module.css', '.tag { color: red }'), css('capes.module.css', '.tag { color: blue }')]);
  const name = text => text.match(/\\.([\\w-]+) \\{/)[1];
  expect(name(a)).not.toBe(name(b)); expect([name(a), name(b)]).toEqual(['hats_tag', 'capes_tag']);
});
test('Emotion: each new value is a new rule, unless it goes through a custom property', async () => {
  const { window } = new JSDOM('<!doctype html><body>'); Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement });
  const [{ createElement }, { createRoot }, { flushSync }] = await Promise.all([import('react'), import('react-dom/client'), import('react-dom')]);
  const rulesFor = async file => {
    const { outputFiles } = await build({ entryPoints: [new URL(file, import.meta.url).pathname], bundle: true, format: 'esm', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], write: false });
    const path = new URL(\`./tmp-\${file}.mjs\`, import.meta.url).pathname, { writeFileSync, rmSync } = await import('node:fs'); writeFileSync(path, outputFiles[0].text);
    const { Bar } = await import(path); rmSync(path); document.head.replaceChildren();
    const root = createRoot(document.createElement('div')); for (let done = 0; done <= 100; done += 10) flushSync(() => root.render(createElement(Bar, { done })));
    return [...document.styleSheets].reduce((sum, sheet) => sum + sheet.cssRules.length, 0);
  };
  expect(await rulesFor('emotion.jsx')).toBe(11); expect(await rulesFor('emotion-steady.jsx')).toBe(1);
});`,
        notes: [
          'All four passed.',
          'The first two are the Tailwind traps, the third the name tag, the fourth the rules of Emotion.'
        ] }
    ],
    demos: [
      {
        title: 'The free value: count the rules',
        intro: 'Pull the bar. On the left, each new width makes a new rule. On the right, only a variable changes.',
        markup: `<div class="demo-controls"><label>Cleaned <input type="range" class="fd-range" min="0" max="100" value="30"></label><button type="button" class="fd-all">Pull it once from 0 to 100</button></div>
          <div class="demo-stage fd-two"><div><b>Runtime, value in the text</b><div class="fd-bar"><i class="fd-left"></i></div><p>Rules so far: <span class="fd-n1">1</span></p><p><code class="fd-last"></code></p></div><div><b>Custom property</b><div class="fd-bar"><i class="fd-right"></i></div><p>Rules so far: <span>1</span></p><p><code>.bar { width: var(--done) }</code></p></div></div><p class="demo-readout fd-read" aria-live="polite"></p>`,
        css: '.fd-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}.fd-bar{height:16px;border:1px solid #64748b;border-radius:8px;overflow:hidden;margin:8px 0}.fd-bar i{display:block;height:100%;background:#34d399;width:var(--fd-done,0%)}:root[data-theme="light"] .fd-bar i{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), rules = new Set(), name = v => '.css-' + (v * 7919 + 46656).toString(36);
          function set(v) { rules.add(v); $('.fd-left').style.setProperty('--fd-done', v + '%'); $('.fd-right').style.setProperty('--fd-done', v + '%'); }
          function show(t) { const v = +$('.fd-range').value; G.put($('.fd-n1'), String(rules.size)); G.put($('.fd-last'), name(v) + ' { width: ' + v + '% }'); G.put($('.fd-read'), t || 'At ' + v + ' %: ' + rules.size + (rules.size === 1 ? ' rule' : ' rules') + ' on the left, 1 on the right.'); }
          $('.fd-range').addEventListener('input', () => { set(+$('.fd-range').value); show(); });
          $('.fd-all').addEventListener('click', () => { for (let v = 0; v <= 100; v++) set(v); $('.fd-range').value = '100'; show('Once across: ' + rules.size + ' rules on the left, still 1 on the right.'); });
          set(30); show();
        },
        read: 'We only count here what Emotion really does. Both bars use the variable, so that the page itself stays quiet.'
      },
      {
        title: 'Which one for your project?',
        intro: 'Tick what is true. The demo says what follows from it, and gives a drawback with it.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fc-lib"> We make a component library for others</label><label><input type="checkbox" class="fc-old"> We already have a lot of CSS-in-JS</label><label><input type="checkbox" class="fc-rsc" checked> Server Components</label><label><input type="checkbox" class="fc-css"> The team likes writing CSS</label></div><div class="demo-stage"><p><b class="fc-pick"></b></p><p class="fc-why"></p><p class="fc-cost"></p></div><p class="demo-readout fc-read" aria-live="polite"></p>`,
        css: '.fc-cost{border-left:4px solid #fbbf24;padding-left:10px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          function draw() {
            const lib = on('.fc-lib'), old = on('.fc-old'), rsc = on('.fc-rsc'), css = on('.fc-css');
            const [pick, why, cost] = lib ? ['Zero-runtime, or CSS Modules with a finished file', 'Whoever uses you gets an ordinary CSS file, and variants with types.', 'One more step in your build.'] : css ? ['CSS Modules', 'Everything CSS can do, at once, and finished in the build.', 'Two files for each component, and names to think of.'] : ['Tailwind', 'Quick, and the file hardly grows. Finished in the build.', 'Long class lists, and new people have to learn the names.'];
            G.put($('.fc-pick'), pick); G.put($('.fc-why'), why); G.put($('.fc-cost'), 'Drawback: ' + cost);
            G.put($('.fc-read'), old ? 'The old CSS-in-JS stays for now. Share the tokens, and ' + (rsc ? 'its parts need "use client".' : 'stop new imports with a lint rule.') : rsc ? 'With Server Components, everything that is finished in the build works without any extra.' : 'Without Server Components, runtime would also work. But it still sends the library along.');
          }
          for (const s of ['.fc-lib', '.fc-old', '.fc-rsc', '.fc-css']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Another team can choose differently with the same ticks. What counts is that you can name the drawback.'
      }
    ],
    mistakes: [
      { wrong: '"Tailwind is just inline styles."', right: 'It knows hover, dark mode and queries, and its values come from tokens.' },
      { wrong: '`bg-${tone}` in Tailwind.', right: 'Whole names: `late ? "bg-danger" : "bg-action"`.' },
      { wrong: 'Appending a second padding class to override the first.', right: 'A variant, or a helper such as tailwind-merge.' },
      { wrong: 'A width in percent in the text of a styled component.', right: 'A custom property in `style`.' },
      { wrong: '"CSS-in-JS is dead."', right: 'At runtime I would not begin anew. In the build it is very much alive.' },
      { wrong: 'Beginning with the tool.', right: 'Beginning with the tokens.' },
      { wrong: 'A new way without a plan for the old one.', right: 'On the same day, decide how the oldest one disappears.' }
    ],
    say: [
      'First I ask about Server Components, the team and old code. These three nearly decide it.',
      'The most important difference is whether the CSS is finished in the build or is made on the visitor\'s phone.',
      'For fixed forms I take variants, for free values a custom property. That works in all four.',
      'I would take CSS Modules here. The drawback is a second file for each component, and I can live with that.'
    ],
    follow: [
      ['Why is runtime CSS-in-JS difficult with Server Components?', 'The classic libraries hand the theme down with context and collect their rules while drawing. In a Server Component there is neither context nor effects. So each styled part needs "use client", and with it, its JavaScript goes to the browser again, which is just what one wanted to avoid. styled-components has added support for it in version 6. When streaming, the rules also have to be there before the piece of HTML that they belong to. For this, Next.js describes a registry of its own.'],
      ['How do you override something in a foreign component?', 'Best of all, I do not have to, because the component offers it: a variant, or a custom property like `--tag-paint`. If it only accepts a class, I have to know which rule wins, and this depends on the order of the files. Cascade layers clear that up: if the library stands in a layer, my rule without one always wins. In Tailwind, tailwind-merge removes the earlier of two classes for the same thing.'],
      ['What about plain CSS with @scope and nesting?', 'It has become quite a lot better. Nesting and layers have been everywhere for some time, and `@scope` has worked in all large browsers since March 2026, Safari 26.4 and Firefox 146 included. For a small site I would do without any tool today. In a big React app I still like it if a build makes sure that no two names collide, and that a deleted component takes its CSS with it. `@scope` does the first, but not the second.'],
      ['Does long HTML from Tailwind not make the page slow?', 'Hardly. The same words are repeated all the time, and compression loves that. In our count, the class names of 200 components came to 13.9 kB raw and 3.2 compressed. In exchange the CSS file stays tiny. What really disturbs people are the long lines when **reading**. Against this, a component helps: if the same twelve classes stand in five places, a part is missing there, and not a new CSS class.'],
      ['The team cannot agree. What do you do?', 'I take the taste out of it. We write down what the project needs, cross out what does not fit, and mostly two are left. Two people build the same real part in both, and somebody who was not involved changes something in it afterwards. We look at how long it took. If it is still a draw, whoever maintains it decides, and we write down the reason. A mediocre decision that all of them follow is better than a perfect one that half of them ignore.']
    ],
    quiz: [
      ['Which of the four ways makes rules in the browser?', 'CSS-in-JS at runtime.'],
      ['`class="p-4 p-2"`: which padding?', '16 pixels, because `.p-4` stands later in the CSS file.'],
      ['Why does `bg-${tone}` not work in Tailwind?', 'It searches the files for whole words, and this one does not stand anywhere.'],
      ['How do 1,000 different widths become one rule?', '`width: var(--done)`, and each element sets its own `--done`.'],
      ['Two CSS Modules both have a class `.tag`. What happens?', 'Nothing. The build gives them different names.'],
      ['What is left of vanilla-extract in the browser?', 'A CSS file and a small function that puts class names together.'],
      ['What stays if you change the tool in three years?', 'The tokens.']
    ],
    takeaways: [
      'Finished in the build, or made on the phone?',
      'Tokens before tools.',
      'Fixed form: variant. Free value: variable.',
      'Tailwind needs whole words.',
      'The last rule in the file wins.',
      'Runtime: keep it, do not begin anew.',
      'Never three at once.',
      'Name the drawback of your choice.'
    ],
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
      good: [
        'Two groups: CSS finished in the build (CSS Modules, Tailwind, zero-runtime such as vanilla-extract) or made in the browser (Emotion, styled-components). With Server Components the first group needs nothing extra. Tokens first; they outlive the tool.',
        'Fixed form = variant class; free value = custom property in style, one rule instead of 1,000. Tailwind: whole class names only, and the order in the CSS file decides, not in the attribute. Name the drawback of your choice; never three systems at once.'
      ],
      code: { lang: 'jsx', tags: ['css', 'react'], src: "/* CSS Modules: tag.module.css + import css from './tag.module.css' */\n<b className={late ? `${css.tag} ${css.late}` : css.tag}>Pirate</b>\n\n/* Tailwind: whole names, never `bg-${tone}` */\n<b className={`px-4 py-2 rounded-lg ${late ? 'bg-danger' : 'bg-action'}`}>Pirate</b>\n\n/* zero-runtime: tag.css.ts, becomes a CSS file in the build */\nexport const tag = recipe({ base: { padding: '0.5rem 1rem' }, variants: { late: { true: { background: 'var(--color-danger)' } } } });\n<b className={tag({ late })}>Pirate</b>\n\n/* runtime: made in the browser */\nconst Tag = styled.b`padding: 0.5rem 1rem; background: ${p => p.$late ? 'var(--color-danger)' : 'var(--color-action)'};`;\n\n/* a free value, in all four: one rule, the value on the element */\n/* .bar { width: var(--done, 0%); } */\n<i className={css.bar} style={{ '--done': `${done}%` }} />" }
    }
  });
})();
