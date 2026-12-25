(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the version, what the library accepts, and where the twelve teams stand.
  const fr = (ver, old, neu, teams, note, k = 'd-dim') => `${B(14, 30, 92, 44, 'f-grey', [ver, 'd-mono d-bold'])}${T(60, 20, 'version', S + ' d-mid')}${T(232, 20, 'the library accepts', S + ' d-mid')}${B(124, 30, 104, 44, old === 2 ? 'f-green' : old ? 'f-orange' : 'f-none', ['kind', old ? M : S])}${B(236, 30, 104, 44, neu ? 'f-green' : 'f-none', ['variant', neu ? M : S])}${T(532, 20, 'twelve teams: which name do they use?', S + ' d-mid')}${Array.from({ length: 12 }, (_, i) => `<rect class="${i < teams ? 'f-green' : 'f-orange'}" x="${364 + i * 28}" y="30" width="24" height="44" rx="4"/>`).join('')}${T(360, 112, note, k + ' d-small d-mid')}`;

  registerGuide('design-system-component-library', {
    schema: 2,
    id: 'design-system-component-library', track: 'method', order: 7, level: 'Hard',
    title: 'Design a design system and component library: API, theming, versioning and adoption',
    concepts: ['system-design', 'architecture', 'accessibility', 'css'],
    verified: '2026-12-25',
    goal: 'The ferry line Northwick has twelve teams and three looks: Northwick, the cheap Puffin boats, and a dark one for the crew on the bridge at night. Each team had its own button. One of them sent the booking form whenever somebody only wanted to see more cabins. By the end of this guide you will be able to design a library that all twelve use of their own free will: how the parts are cut, how three looks come out of one set of rules, why one button can cost 109 KB, and how to change something without stopping twelve teams.',
    question: ['Your company has twelve frontend teams and three brands. Design a shared design system with a component library. How does the interface of the components look, how do the themes work, how do new versions come out, and how do you get the teams to use it?'],
    ask: [
      'A card gets its **fifteenth** property. What went wrong, and what is the way out?',
      'Three brands and a dark look. What exactly is **exchanged**, and what is not?',
      'A team imports **one** button. Why may 40 components arrive with it?',
      'You want to rename a property. How do twelve teams get there without a **bad week**?'
    ],
    plain: 'How do you build a set of parts that many teams use, that looks right for several brands, and that can change without breaking everything?',
    expects: [
      'That you ask first **who** uses it and what hurts today.',
      'That the parts can be **put together**, instead of having a switch for everything.',
      'That colours are named by their **purpose**, and that readability is tested.',
      'That a change comes in **steps**, with a tool that does most of the work.',
      'That you **measure** whether the teams use it.'
    ],
    words: [
      ['Design system', 'Rules, words, colours and parts that belong together. The library is only one piece of it.'],
      ['Token', 'A design decision with a name, such as a colour or a distance.'],
      ['Raw value', '`plum600`, `#8e2a5b`. Says what it **is**.'],
      ['Purpose', '`action`, `surface`. Says what it is **for**. Often called a semantic token.'],
      ['Custom property', 'A variable in CSS: `--nw-action`. Read with `var()`.'],
      ['Theme', 'One answer to all purposes. Exchanged with `data-theme`.'],
      ['`@layer`', 'Puts CSS rules into an order. Rules without a layer win over all of them.'],
      ['Headless', 'Parts with behaviour but without a look, for instance from Radix or React Aria.'],
      ['Tree shaking', 'The build leaves out what nobody uses.'],
      ['`sideEffects`', 'A promise in `package.json`: whoever does not use this file may leave it out.'],
      ['SemVer', 'Three numbers: breaks something, adds something, repairs something.'],
      ['Codemod', 'A program that rewrites the code of other people.'],
      ['Contrast', 'The difference in brightness between text and background. At least 4.5 for normal text.']
    ],
    prereqs: [['component-api-design', 'how one component is cut'], ['custom-properties-tokens', 'variables in CSS'], ['tabs-compound-components', 'parts that know each other']],
    analogy: {
      title: 'the chandler in the harbour',
      paras: [
        'All ships of Northwick used to buy their ropes and hooks somewhere else. Nothing fitted together. Then Philippa opened a store in the harbour. She does not sell finished ships. She sells ropes, hooks and blocks that fit each other, and each crew rigs its own ship with them. If somebody wants a rope in Puffin orange, she does not build a new one. She dips the same one into another pot of paint.',
        'Nobody is forced to buy from her. So she had to be better than what the crews made themselves, and closer. When she changed the size of a hook, both sizes lay on the counter for half a year, beside them a tool that converted old ones. And once a month she walked along the quay and looked at which ships still used knots of their own. Those were her best hints about what was missing in the store.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 216', title: 'A colour has two names',
        desc: 'On the left the raw values: plum600, mint700, plum300. In the middle the purpose: action. Northwick answers it with plum600, Puffin with mint700, the bridge with plum300. On the right the parts: button, link, focus ring. They only know the purpose.',
        caption: 'Whoever writes `plum600` into a component has decided for **all** brands. Whoever writes `action` lets the theme decide.',
        svg: `${T(100, 22, 'what it is', 'd-bold d-small d-mid')}${T(360, 22, 'what it is for', 'd-bold d-small d-mid')}${T(620, 22, 'the parts', 'd-bold d-small d-mid')}${[['plum600', 'Northwick'], ['mint700', 'Puffin'], ['plum300', 'bridge, at night']].map(([a, t], i) => `${B(14, 34 + i * 56, 172, 48, 'f-grey', [a, M], [t, S])}${A(`M186 ${58 + i * 56} L282 ${104 + i * 6}`)}`).join('')}${B(290, 82, 140, 58, 'f-yellow', ['action', 'd-mono d-bold'])}${['button', 'link', 'focus ring'].map((t, i) => `${A(`M430 ${104 + i * 6} L528 ${59 + i * 54}`, '-good')}${B(534, 38 + i * 54, 172, 42, 'f-green', [t, R])}`).join('')}`
      },
      {
        id: 'nested', viewBox: '0 0 720 226', title: 'A dark area in a light page, and the button does not take part',
        desc: 'On the left, the variable for the button is set at the root: button colour = action. It is calculated there, plum, and the finished value is inherited. In the dark area, action is changed, but the button colour is already plum. On the right, the button reads action itself, and gets the light plum of the dark area.',
        caption: 'A variable is worked out **where it stands**, and what is inherited is the result. This is in the CSS specification, and it surprises nearly everybody once.',
        svg: `${T(178, 22, 'set at the root', 'd-bold d-small d-mid')}${B(14, 34, 328, 52, 'f-grey', ['--nw-button: var(--nw-action)', M], ['is worked out here: plum600', S])}${B(44, 104, 268, 90, 'f-blue', '')}${T(178, 126, 'data-theme="bridge"'.replace(/"/g, '&quot;'), M + ' d-mid')}${B(98, 138, 160, 42, 'f-red', ['still plum600', R])}${A('M28 86 V159 H94')}${T(178, 214, 'too dark to read', 'd-bad d-small d-mid')}${T(542, 22, 'read in the component', 'd-bold d-small d-mid')}${B(378, 34, 328, 52, 'f-grey', ['--nw-action: plum600', M], ['no variable for the button', S])}${B(408, 104, 268, 90, 'f-blue', '')}${T(542, 126, '--nw-action: plum300', M + ' d-mid')}${B(462, 138, 160, 42, 'f-green', ['plum300', R])}${T(542, 214, 'right', 'd-good d-small d-mid')}`
      },
      {
        id: 'size', viewBox: '0 0 720 196', title: 'import { Button }: what arrives in the app?',
        desc: 'One large file with 40 components: 109 kilobytes. One file, but without properties like Card.Header and with marked contexts: 4.5 kilobytes. One file per component with the promise sideEffects: 0.3 kilobytes.',
        caption: 'A library with 40 test components, built with esbuild, minified, React not included. The code of the button is **the same** in all three.',
        svg: `${[['one file, Card.Header = ...', 109190, 'f-red', '109 KB'], ['one file, tidy', 4458, 'f-orange', '4.5 KB'], ['one file per part + sideEffects', 275, 'f-green', '0.3 KB']].map(([n, v, k, t], i) => `${T(14, 44 + i * 54, n, R)}<rect class="${k}" x="270" y="${20 + i * 54}" width="${Math.max(4, v / 109190 * 360)}" height="38" rx="6"/>${T(282 + Math.max(4, v / 109190 * 360), 44 + i * 54, t, 'd-bold d-small')}`).join('')}${T(360, 186, 'JavaScript, for a page that shows a single button', S + ' d-mid')}`
      },
      {
        id: 'switches', viewBox: '0 0 720 214', title: 'A switch for everything, or parts that can be put together',
        desc: 'On the left one card with title, subtitle, icon, iconPosition, badge, footer, hideBorder and more. Each new wish is a new property. On the right the card is a frame, and in it title, picture, text and buttons are put in as the team likes.',
        caption: 'On the left, each wish of a team ends on **your** desk. On the right, most of them never do.',
        svg: `${T(178, 22, '15 properties', 'd-bold d-small d-mid')}${B(14, 34, 328, 140, 'f-red', ['title  subtitle  icon  iconRight', M], ['badge  badgeColour  footer', M], ['footerAlign  hideBorder  dense', M], ['onTitleClick  titleAs  ...', M])}${T(178, 200, 'and the next team wants two badges', 'd-bad d-small d-mid')}${T(542, 22, 'parts', 'd-bold d-small d-mid')}${B(378, 34, 328, 140, 'f-none', '')}${B(392, 46, 300, 32, 'f-green', ['CardTitle', M])}${B(392, 86, 146, 32, 'f-grey', ['whatever they like', S])}${B(546, 86, 146, 32, 'f-grey', ['two badges', S])}${B(392, 126, 300, 36, 'f-green', ['CardActions', M])}${T(542, 200, 'the team does it by itself', 'd-good d-small d-mid')}`
      },
      {
        id: 'inside', viewBox: '0 0 720 178', title: 'What belongs into the library?',
        desc: 'Inside: button, field, dialog, tabs, colours. At the door: a date picker, a price tag, used by two teams. Outside: the cabin chooser, only the booking team needs it.',
        caption: 'The rule at Northwick: when a **third** team needs it, somebody asks whether it should come in. Before that, copying is cheaper.',
        svg: `${B(14, 30, 220, 110, 'f-green', ['inside', 'd-bold d-small'], ['button, field, dialog', S], ['colours, distances', S], ['knows nothing of ferries', S])}${B(250, 30, 220, 110, 'f-yellow', ['at the door', 'd-bold d-small'], ['date picker', S], ['two teams have one', S], ['wait for the third', S])}${B(486, 30, 220, 110, 'f-grey', ['outside', 'd-bold d-small'], ['cabin chooser', S], ['knows cabins and prices', S], ['belongs to its team', S])}${T(360, 166, 'whoever takes something in looks after it for years', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'rename', viewBox: '0 0 720 130', title: 'kind becomes variant: half a year, seven moments',
      desc: 'Seven frames with the version, the names accepted by the library, and how many of twelve teams use the new name. 1: 4.2, only kind, 0 teams. 2: 4.3, both, 0. 3: 4.3, the codemod, 3 teams. 4: 4.5, 9 teams. 5: 4.6, 11 teams, one is left. 6: 12 teams. 7: 5.0, only variant.',
      svg: `<g class="step-frame" data-caption="Step 1: the button has a property kind with the values primary, danger, plain. All other parts of the library call this variant. Philippa wants to make it the same everywhere.">${fr('4.2', 2, 0, 0, 'one name does not fit the others')}</g>
        <g class="step-frame" data-caption="Step 2: a small version. The button now understands both. Whoever writes kind gets a line through it in the editor and a hint. Nothing breaks.">${fr('4.3', 1, 1, 0, 'nobody has to do anything')}</g>
        <g class="step-frame" data-caption="Step 3: with it comes a program that rewrites the code. Three teams try it. What the program cannot know, it lists with the line.">${fr('4.3', 1, 1, 3, 'one command, and a list of what is left')}</g>
        <g class="step-frame" data-caption="Step 4: Philippa sends the change to the other teams herself, as a finished merge request. Most of them only have to read it.">${fr('4.5', 1, 1, 9, 'she brings it, they do not have to fetch it', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: one team is left, and it is the ticket machines. They bring out a version only four times a year. This is good to know before 5.0 and not afterwards.">${fr('4.6', 1, 1, 11, 'who is still missing, and why?', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the ticket machines have brought out their version. A search over all repositories finds kind nowhere any more.">${fr('4.8', 1, 1, 12, 'counted, not hoped', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: only now comes 5.0, in which kind no longer exists. The large version is the most boring day of the whole story, and that is how it should be.">${fr('5.0', 0, 1, 12, 'nothing happens', 'd-good')}</g>`
    }],
    bigPicture: [
      'A design system is a product, and its customers are teams. They have a deadline and can also build their button themselves in ten minutes. So the question is not only "how do I build a good button?" but "why should Linus from the booking team take mine?" The answer: because it can do things that he would otherwise get wrong, because it does not get in his way, and because it does not cost him a week each half year.',
      { figure: 'inside' },
      'From this follow the four parts of the design: how the components are cut, how the looks are exchanged, how it is delivered and changed, and how it stays alive. In an interview, most people only talk about the first. The other three decide whether anybody uses it.'
    ],
    stepsIntro: ['Philippa builds the library, Linus works in the booking team. The components have four tests, the colours 17 and the codemod six. The sizes were measured with esbuild on a library with 40 generated components. How things look was not checked in a browser. For the rule about nested themes, the CSS specification was read.'],
    steps: [
      {
        title: 'first walk along the quay',
        body: [
          'Ask before you build. Which frameworks do the twelve teams use? All React, or are there old pages as well? Do they render on the server? How many brands, and will more come? And above all: what hurts? At Northwick, Philippa photographed all buttons, fields and dialogs of the twelve apps and put them on a wall. There were 31 kinds of buttons, and 9 of 14 forms did not tell a screen reader what was wrong.',
          'This gives you the order. Not the button first, but the **form field**, because that is where it hurt the most. The first part must save somebody work this month.'
        ]
      },
      {
        title: 'cut parts, not switches',
        body: [
          { figure: 'switches' },
          'If a component gets one more property with each wish, it is cut wrongly. The way out is parts: a frame, a title, a row of buttons. What lies in between belongs to the team.',
          'Three promises hold for each part. What you do not know, you pass on: `className`, `ref`, `aria-*`, `data-*`. The safe thing happens when nobody says anything: a `<button>` in a form **sends** it if one does not write `type="button"`. That was the mistake with the cabins. And for special cases there is a way out that is not a copy, such as the function `buttonClass()` for a link that should look like a button.',
          'Do not build difficult behaviour yourself. For dialogs, menus and selection there are headless libraries that know the keys and the screen readers. You give them your look.'
        ]
      },
      {
        title: 'names for what a colour is for',
        body: [
          { figure: 'layers' },
          'There are about a dozen purposes: background, text, action, text on action, warning. Each theme answers all of them. A test checks that no theme forgets one.',
          'And the same test calculates the **contrast** of each pair that occurs: text on background, writing on the button. At least 4.5. So a new brand colour that nobody can read does not get as far as a designer, let alone a customer. This is 40 lines and has more effect than any meeting.',
          'In CSS these are custom properties, exchanged with `data-theme` on an element. React does not have to render anything for it.'
        ]
      },
      {
        title: 'the trap with nested themes',
        body: [
          { figure: 'nested' },
          'Many systems have a third layer: `--nw-button: var(--nw-action)`, set at the root. As long as the whole page has one theme, all is well. But at Northwick, the booking page has a dark area with the timetable for the crew. In it, the buttons stayed dark plum on dark brown.',
          'So either do without this layer, or read it with a way back: `background: var(--nw-button, var(--nw-action))`. Then the variable for the button is not set anywhere at first. A team can set it if they want to, and otherwise the purpose counts, at the place where the button **stands**.',
          { callout: { kind: 'version', paras: ['Put the CSS of the library into `@layer`. Then each rule of a team wins without `!important`, however complicated your selector is. All current browsers have been able to do this since 2022.'] } }
        ]
      },
      {
        title: 'package it so that it can be taken apart',
        body: [
          { figure: 'size' },
          'A page with one button got 109 KB, although the build "does tree shaking". Two harmless-looking habits were to blame. `Card.Header = ...` is a statement that runs when loading, so the build must keep it, and with it the card. The same goes for `createContext()`.',
          'So: a file for each component, names of their own (`CardHeader`), and the promise `sideEffects` in `package.json`. Careful with this promise: if it just says `false`, webpack may also throw away the CSS, because nobody "uses" it. Then the buttons are naked, only in the finished build. Write `["*.css"]`. With esbuild it was the other way round in the test: it kept the CSS of all 40 parts.',
          'Separate names have another advantage. In Next.js, the server cannot reach into `Card.Header` if the card is a client component. `CardHeader` works.'
        ]
      },
      {
        title: 'change without a bad week',
        body: [
          { stepper: 'rename' },
          'The rule is: first bring the new, then move everybody, then take away the old. The large version comes last. And the codemod does not only change, it also says what it could **not** change: a value that is calculated, or `{...props}`, in which anything may be. A tool that silently leaves out ten percent is worse than none.',
          'What counts as breaking? More than one thinks. A renamed property, of course. But also a button that is 4 pixels taller, another HTML element, or a class name that somebody uses in their tests. Pictures of all parts in all themes, compared with each change, show you the first two.'
        ]
      },
      {
        title: 'keep it alive',
        body: [
          'Philippa\'s team has three people. Twelve teams have more ideas than they can build. So others may build as well: a short text with the problem, two examples from real apps, and a draft. Her team checks the interface, the keyboard and the names, and helps to finish it. Whoever has built a part themselves uses it, and tells others about it.',
          'And they count, once a month, with a program that reads all repositories. How many buttons come from the library, and how many are `<button>` with a class of one\'s own? Which version does each app have? Which part gets overwritten most often? The last one is no reason to scold anybody. It is the list of what is missing.',
          { table: { title: 'What is measured, and what follows', head: ['Number', 'If it is bad'], rows: [
            ['Share of parts from the library', 'Ask the team what is missing'],
            ['How old are the versions?', 'Updating is too much work'],
            ['Most frequently overwritten', 'The part is cut wrongly'],
            ['Time until a request is answered', 'The store has become a bottleneck']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the teams and not with the button. A good first sentence: "Before I draw anything: which three things does each team build again and again today, and which of them do they get wrong?" After that, go through the four parts and say for each what can go wrong. The nested theme and the 109 KB are good examples, since they show that you have really delivered something like this.',
      'And say when you would **not** build one. Two teams and one brand need a folder with ten components and somebody who looks after it. A finished library with your own colours is often enough for years. A design system with its own team pays off only when several teams make the same mistakes at the same time.'
    ],
    staffIntro: 'A staff-level answer adds four points: several versions on one page, the boundary to the designers, other frameworks, and when to say no.',
    staffPoints: [
      { title: 'Two versions on one page', body: [
        'With micro frontends, the header may have version 4 and the booking page version 5. Both bring a class `.nw-button` with different rules. The one that is loaded last wins, for both.',
        { callout: { kind: 'staff', paras: ['Three things help. The large version stands in the class name (`nw5-button`), so that they do not touch each other. The tokens stay compatible across versions, because they belong to the page and not to a component. And the number of versions allowed at the same time is limited: this one and the one before. Without the last rule, you will have five of them in two years.'] } }
      ] },
      { title: 'One source for colours', body: [
        'If the designers have the colours in their tool and you have them in the code, they differ after a month. Decide on one place, for instance a file in the repository, from which CSS and the library for the drawing tool are both made. A change is then a merge request that both sides look at, with a list of all pairs and their contrast below it. What matters is not the format. What matters is that nobody types a value a second time.'
      ] },
      { title: 'Not everybody has React', body: [
        'At Northwick, the ticket machines run on something old. Tokens and CSS classes work everywhere, because they are only CSS. So offer them as a package of their own. Components as web components for all frameworks sound tempting, but server rendering, forms and React\'s events make extra work. I would do it if at least three teams without React really wait for it.'
      ] },
      { title: 'Saying no', body: [
        'The hardest work is to leave things out. A part that is taken in stays for years, with tests, documentation, three themes and questions in the chat. Say no with a way out: "Build it in your app, with our tokens. When a second team asks, we talk again." And take things out as well. A part that only one team still uses goes back to this team.'
      ] }
    ],
    walks: [
      { label: 'ui.jsx: a button and a field', lang: 'jsx',
        code: `import { createContext, use, useId } from 'react';

// The look, for everything that cannot be a <Button>: a link of the router, for example.
export function buttonClass({ variant = 'action', size = 'medium', className = '' } = {}) {
  return \`nw-button nw-button--\${variant} nw-button--\${size} \${className}\`.trim();
}

export function Button({ variant, size, className, type = 'button', ...rest }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...rest} />;
}

const FieldContext = createContext(null);

// Connects label, input, hint and error. That is the part every team got wrong by itself.
export function Field({ error, className = '', ...rest }) {
  const id = useId();
  return (
    <FieldContext value={{ id, error }}>
      <div className={\`nw-field \${className}\`.trim()} {...rest} />
    </FieldContext>
  );
}

export function FieldLabel(props) {
  return <label htmlFor={use(FieldContext).id} {...props} />;
}

export function FieldInput({ 'aria-describedby': own, ...rest }) {
  const { id, error } = use(FieldContext);
  const described = [own, \`\${id}-hint\`, error && \`\${id}-error\`].filter(Boolean).join(' ');
  return <input id={id} aria-describedby={described} aria-invalid={error ? true : undefined} {...rest} />;
}

export function FieldHint(props) {
  return <p id={\`\${use(FieldContext).id}-hint\`} {...props} />;
}

export function FieldError(props) {
  const { id, error } = use(FieldContext);
  return <p id={\`\${id}-error\`} role="alert" {...props}>{error}</p>;
}`,
        notes: [
          '`{...rest}` stands after the defaults. So a team can overwrite everything, also `type`.',
          '`FieldInput` takes a description of its own **in addition**. If one simply let it overwrite, the error message would no longer be read out.',
          '`use(Context)` and `<Context value>` need React 19. Before that: `useContext` and `<Context.Provider>`.'
        ] },
      { label: 'tokens.js: three looks and their test', lang: 'js',
        code: `// Raw colours have names nobody outside this file uses.
const raw = {
  sand100: '#fdf6e3', sand700: '#8a5a12', deck900: '#2b1d0e', deck800: '#3b2a18', plum600: '#8e2a5b',
  plum300: '#f0a6c8', mint700: '#0f6b4f', mint300: '#7fe0bd', white: '#ffffff', ink: '#1d1a16', honey400: '#f2b134',
};

// What a colour is FOR. Every brand answers the same questions.
export const themes = {
  northwick: { surface: raw.white, text: raw.ink, action: raw.plum600, onAction: raw.white, note: raw.sand100, onNote: raw.sand700 },
  puffin: { surface: raw.sand100, text: raw.deck900, action: raw.mint700, onAction: raw.white, note: raw.honey400, onNote: raw.deck900 },
  bridge: { surface: raw.deck900, text: raw.sand100, action: raw.plum300, onAction: raw.deck900, note: raw.deck800, onNote: raw.honey400 },
};

export const pairs = [['text', 'surface'], ['onAction', 'action'], ['onNote', 'note'], ['action', 'surface']];

const light = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const kebab = s => s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
export const toCss = () => '@layer tokens {\\n' + Object.entries(themes).map(([name, t], i) =>
  \`  \${i ? '' : ':root, '}[data-theme="\${name}"] {\\n\` +
  Object.entries(t).map(([k, v]) => \`    --nw-\${kebab(k)}: \${v};\\n\`).join('') + '  }\\n').join('') + '}\\n';`,
        notes: [
          'The formula for the contrast comes from WCAG. The test goes through `pairs` for each theme and demands at least 4.5.',
          'The lowest pair here is brown on sand at Northwick, with 5.48. If somebody makes the brown a little lighter, the test turns red.'
        ] },
      { label: 'button.css: with a layer and a way back', lang: 'css',
        code: `@layer tokens, parts;          /* the order counts, not the place in the file */

@layer parts {
  .nw-button {
    /* --nw-button is set nowhere. Whoever needs it may set it. */
    background: var(--nw-button, var(--nw-action));
    color: var(--nw-on-action);
    min-height: 44px;
    border: 0;
    border-radius: 8px;
  }
  .nw-button:focus-visible {
    outline: 3px solid var(--nw-action);
    outline-offset: 2px;
  }
}

/* in the app of a team, without any layer: always wins */
.checkout .nw-button { border-radius: 0; }`,
        notes: ['Rules without a layer are stronger than all rules in layers. That is unusual at first, but it is exactly what a library needs: the team has the last word.'] },
      { label: 'codemod.js: rewrite and report', lang: 'js',
        code: `// kind="danger" becomes variant="warning". Only for the Button from OUR package.
import ts from 'typescript';
const VALUES = { primary: 'action', danger: 'warning', plain: 'quiet' };

export function codemod(code, file = 'x.tsx') {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = new Set(), edits = [], byHand = [];

  for (const node of tree.statements) {
    if (!ts.isImportDeclaration(node) || node.moduleSpecifier.text !== '@northwick/ui') continue;
    for (const s of node.importClause?.namedBindings?.elements ?? []) {
      if ((s.propertyName ?? s.name).text === 'Button') names.add(s.name.text);   // also "as Knopf"
    }
  }
  const line = node => tree.getLineAndCharacterOfPosition(node.getStart()).line + 1;

  (function visit(node) {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && names.has(node.tagName.getText())) {
      for (const a of node.attributes.properties) {
        if (ts.isJsxSpreadAttribute(a)) { byHand.push([line(a), 'may contain kind']); continue; }
        if (a.name.getText() !== 'kind') continue;
        if (a.initializer && ts.isStringLiteral(a.initializer) && VALUES[a.initializer.text]) {
          edits.push([a.getStart(), a.getEnd(), \`variant="\${VALUES[a.initializer.text]}"\`]);
        } else {
          byHand.push([line(a), 'the value is calculated']);
        }
      }
    }
    ts.forEachChild(node, visit);
  })(tree);

  for (const [from, to, text] of edits.reverse()) code = code.slice(0, from) + text + code.slice(to);
  return { code, changed: edits.length, byHand };
}`,
        notes: [
          'It reads the code as a tree and does not search in the text. So it leaves a `Button` from another package alone, and also a string in which `kind=` happens to stand.',
          'The changes are made from back to front. Otherwise each one would shift the places of the following ones.',
          'Run with TypeScript 6. The main entry of the package for TypeScript 7 no longer has these functions.'
        ] },
      { label: 'package.json, and what was measured', lang: 'text',
        code: `{
  "name": "@northwick/ui",
  "type": "module",
  "sideEffects": ["*.css"],
  "exports": {
    "./button": "./dist/button.js",
    "./field": "./dist/field.js",
    "./tokens.css": "./dist/tokens.css"
  },
  "peerDependencies": { "react": "^19.0.0" }
}

import { Button } from '@northwick/ui', 40 components, esbuild, minified
  one file, Card.Header = ...                     109,190 B
  one file, own names, contexts marked as pure      4,458 B
  a file per part, without sideEffects            109,190 B
  a file per part, sideEffects: false or *.css        275 B
  (CSS: esbuild kept the rules of all 40 parts in the last three cases)`,
        notes: ['React is a peer dependency. If the library brought its own, there would be two Reacts on the page, and hooks would fail.', 'With one entry per part, as in `exports`, nobody has to rely on tree shaking at all.'] }
    ],
    demos: [
      {
        title: 'A dark area in a light page',
        intro: 'Real CSS variables in your browser. Choose the looks of the page and of the area inside, and where the colour of the button is worked out.',
        markup: `<div class="demo-controls"><label>Page <select class="th-out"><option value="northwick">Northwick</option><option value="puffin">Puffin</option><option value="bridge">bridge</option></select></label><label>Area inside <select class="th-in"><option value="bridge">bridge</option><option value="northwick">Northwick</option><option value="puffin">Puffin</option></select></label><label>Button reads <select class="th-how"><option value="root">--th-button, set outside</option><option value="own">--th-action, by itself</option></select></label></div>
          <div class="demo-stage"><div class="th-page"><p>Crossing at 18:40</p><span class="th-b">Book</span><div class="th-area"><p>Crew: lines at 18:10</p><span class="th-b">Report</span></div></div></div><p class="demo-readout th-read" aria-live="polite"></p>`,
        css: '.th-page,.th-area{padding:14px;border-radius:12px;background:var(--th-surface);color:var(--th-text)}.th-page{border:1px solid var(--line)}.th-area{margin-top:14px}.th-page p{margin:0 0 10px;color:inherit}.th-b{display:inline-block;padding:9px 18px;border-radius:8px;background:var(--th-action);color:var(--th-on);font-weight:600}.th-rooted .th-b{background:var(--th-button)}',
        js(root, G) {
          const $ = s => root.querySelector(s), W = { northwick: ['#ffffff', '#1d1a16', '#8e2a5b', '#ffffff'], puffin: ['#fdf6e3', '#2b1d0e', '#0f6b4f', '#ffffff'], bridge: ['#2b1d0e', '#fdf6e3', '#f0a6c8', '#2b1d0e'] }, set = (e, t) => ['surface', 'text', 'action', 'on'].forEach((n, i) => e.style.setProperty('--th-' + n, W[t][i]));
          const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0), con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
          function show() { const o = $('.th-out').value, i = $('.th-in').value, rooted = $('.th-how').value === 'root', page = $('.th-page'); set(page, o); set($('.th-area'), i); page.style.setProperty('--th-button', 'var(--th-action)'); page.classList.toggle('th-rooted', rooted); const back = rooted ? W[o][2] : W[i][2], c = con(W[i][3], back); G.put($('.th-read'), `Button in the area: ${back}, its writing has a contrast of ${c.toFixed(1)}. ${c >= 4.5 ? 'Readable.' : 'Too little, 4.5 is needed.'}${rooted && o !== i ? ' The colour comes from the page, not from the area.' : ''}`); }
          for (const c of ['.th-out', '.th-in', '.th-how']) $(c).addEventListener('change', show); show();
        },
        read: 'Leave everything as it is at first: the writing is dark on dark. Then let the button read the purpose by itself.'
      },
      {
        title: 'Can one read this?',
        intro: 'The same calculation as in the test of the tokens. Try out a new brand colour.',
        markup: `<div class="demo-controls"><label>Writing <input type="color" class="ct-a" value="#ffffff"></label><label>Background <input type="color" class="ct-b" value="#f2b134"></label><button type="button" class="ct-fix">Make the background darker</button></div>
          <div class="demo-stage"><p class="ct-box">Book a cabin</p></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.ct-box{margin:0;padding:22px;border-radius:12px;font-size:18px;font-weight:600;text-align:center}',
        js(root, G) {
          const $ = s => root.querySelector(s), part = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = h => part(h).map(v => v / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0);
          const con = () => { const [x, y] = [lum($('.ct-a').value), lum($('.ct-b').value)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
          function show() { const c = con(), b = $('.ct-box'); b.style.color = $('.ct-a').value; b.style.background = $('.ct-b').value; G.put($('.ct-read'), `Contrast ${c.toFixed(2)}. ${c >= 4.5 ? 'Enough for all text.' : c >= 3 ? 'Enough for large text and icons, too little for normal text.' : 'Too little for everything.'} Background ${$('.ct-b').value}.`); }
          $('.ct-a').addEventListener('input', show); $('.ct-b').addEventListener('input', show); $('.ct-fix').addEventListener('click', () => { $('.ct-b').value = '#' + part($('.ct-b').value).map(v => Math.round(v * .9).toString(16).padStart(2, '0')).join(''); show(); }); show();
        },
        read: 'White on honey yellow looks friendly and has less than 2. How often do you have to press until it is 4.5? And is it still honey?'
      }
    ],
    mistakes: [
      { wrong: 'One more property for each wish.', right: 'Cut the component into parts. What lies in between belongs to the team.' },
      { wrong: '`plum600` in a component.', right: 'Then all brands are plum. Use the purpose: `action`.' },
      { wrong: '`--nw-button: var(--nw-action)` at the root.', right: 'It is worked out there. In a dark area, the button stays light or dark as outside. Read it with a way back.' },
      { wrong: '`Card.Header = ...` and one large file.', right: '109 KB for one button. Own names, a file per part.' },
      { wrong: '`"sideEffects": false` with imported CSS.', right: 'webpack may leave out the CSS. Write `["*.css"]`.' },
      { wrong: 'A large version, and the teams should see how they manage.', right: 'Both names at the same time, a codemod, count, and only then take the old one away.' },
      { wrong: 'Building the library without the teams.', right: 'They will build their own again. Let them join in, and measure what is missing.' }
    ],
    say: [
      'I begin with the teams: what do they build again and again, and what do they get wrong? A design system is a product for them. The first part should be the one that hurts most, often the form field with its label and error, and not the button.',
      'The components are cut into parts and not covered with switches. They pass on what they do not know, and do the safe thing by default. For difficult behaviour I use a headless library. For the looks, I name colours by their purpose. Each theme answers the same dozen questions, and a test checks the contrast of each pair.',
      'I deliver one file per part, so that a button does not cost a hundred kilobytes, and put the CSS into a layer, so that the teams have the last word. Changes come in steps: both names at the same time, a codemod that also reports what it could not do, counting, and only then the large version.',
      'And I measure: how many parts come from the library, how old are the versions, what gets overwritten most often. Other teams may build parts. A small team cannot do that alone for twelve others, and nobody likes to use something they have no say in.'
    ],
    follow: [
      ['Build it yourself, or take a finished library?', 'Take the behaviour, build the look. Headless libraries have years of experience with keys and screen readers, and we will not catch up with that. A finished library with a look of its own is good for internal tools, and for a small company also for customers. With three brands, one usually fights against its look. What I would build myself in any case: the tokens, the names, and the simple parts.'],
      ['How do you test the parts?', 'In four layers. Types. Tests with keyboard and roles for the behaviour. An automatic check for accessibility, which finds perhaps a third of the problems, so somebody also goes through each new part with a screen reader. And pictures of each part in each state and theme, compared with each change. The last one catches what nobody would have thought of testing.'],
      ['How does dark mode work without flashing when loading?', 'The theme must be on the `html` element before anything is painted. If it lies in a cookie, the server writes it there. Otherwise a tiny script in the head does it, before the CSS. With `color-scheme`, scroll bars and form fields go along with it. React comes much too late for this.'],
      ['Tailwind or a component library?', 'They do not exclude each other. The tokens can be the source of the Tailwind configuration, and then all teams have the same colours and distances, also for what is not in the library. The components contain the behaviour and the accessibility. What I would avoid is both at once without a rule, or there are two ways for each button after a year.'],
      ['One team does not want to join in. What do you do?', 'Listen first. Usually they have a reason: a part is missing, updating took them a week, or the library is too large for their page. If I can remove the reason, I do it, and pair with them for a day. If their app is really different, such as a map with thousands of points, they use the tokens only. I would try force last, and only for things where it is not about taste, such as accessibility.']
    ],
    quiz: [
      ['What does a `<button>` without `type` do in a form?', 'It sends the form.'],
      ['Which name belongs into a component: `plum600` or `action`?', '`action`. The theme decides what that is.'],
      ['`--nw-button: var(--nw-action)` stands at `:root`. A dark area inside changes `--nw-action`. Which colour does the button have?', 'The one from outside. The value was worked out at the root and then inherited.'],
      ['Why does `Card.Header = ...` make the package larger?', 'It is a statement that runs when loading. The build has to keep it, and the card with it.'],
      ['What can happen to the CSS with `sideEffects: false`?', 'webpack may leave it out, because nobody uses anything from it.'],
      ['When does the large version come?', 'When nobody uses the old name any more. Counted, not hoped.'],
      ['What does a codemod do with `{...props}`?', 'It cannot know what is in there. It reports the line.']
    ],
    takeaways: [
      'The customers are teams with a deadline.',
      'Parts instead of switches.',
      'Safe by default, everything else is passed on.',
      'Name colours by their purpose, and test the contrast.',
      'Variables are worked out where they stand.',
      'A file per part, CSS in a layer.',
      'Bring the new, move all, take away the old.',
      'What gets overwritten shows what is missing.'
    ],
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
      good: [
        'Cut components into parts, pass on unknown props, be safe by default (`type="button"`). Name colours by purpose and test every pair for contrast 4.5 in every theme. `--button: var(--action)` at `:root` is resolved there, so nested themes break: read `var(--button, var(--action))` in the component.',
        'Packaging: with one file and `Card.Header = ...`, importing one button cost 109 KB, with a file per part 0.3 KB. CSS in `@layer`, `sideEffects: ["*.css"]`. Rename in steps: both names, a codemod that reports what it could not change, count usage, then the major version.'
      ],
      code: { lang: 'css', tags: ['design system', 'tokens', 'theming', 'layers'], src: "@layer tokens, parts;\n\n@layer tokens {\n  :root, [data-theme=\"northwick\"] { --nw-action: #8e2a5b; --nw-on-action: #ffffff; }\n  [data-theme=\"bridge\"]           { --nw-action: #f0a6c8; --nw-on-action: #2b1d0e; }\n}\n@layer parts {\n  .nw-button {\n    background: var(--nw-button, var(--nw-action));  /* resolved here, so nested themes work */\n    color: var(--nw-on-action);\n  }\n}\n.checkout .nw-button { border-radius: 0; }           /* no layer: the team always wins */" }
    }
  });
})();
