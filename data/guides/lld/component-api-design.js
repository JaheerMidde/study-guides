(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: parent box, component box, three radio dots (which is on), what travels, a note.
  const fr = (parent, pk, own, ck, on, arrow, note) => `${B(12, 14, 250, 62, pk, ['the page', S], [parent, M])}${B(12, 108, 250, 62, ck, ['Choice', S], [own, M])}${arrow === 'down' ? A('M80 80 V104') + T(92, 98, 'value', S) : ''}${arrow === 'up' ? A('M200 104 V80') + T(212, 98, 'onValueChange', S) : ''}${['Front', 'Middle', 'Back'].map((s, i) => B(330, 14 + i * 54, 378, 46, on === i ? ok : gr, [(on === i ? '● ' : '○ ') + s, on === i ? 'd-bold' : 'd-text'])).join('')}${T(12, 200, note)}`;

  registerGuide('component-api-design', {
    schema: 2,
    id: 'component-api-design', track: 'lld', order: 4, level: 'Medium',
    title: 'Design a reusable component API: controlled and uncontrolled, compound and headless',
    concepts: ['low-level design', 'component api', 'react', 'design systems', 'accessibility'],
    verified: '2026-12-26',
    goal: 'At the ghost train you choose where you sit: in front, in the middle or at the back. The ticket desk, the app and the big screen at the entrance all need the same small component, and each of the three teams wants something else from it. Dario, an invented developer, builds it, and after four months it has nineteen props. By the end of this guide you will be able to design such a component from its use, decide who owns the value, let people arrange the parts themselves, and make it so that Tab, arrow keys, forms and screen readers simply work.',
    question: ['Design a component that several teams will use, for example a choice of one out of several.'],
    ask: [
      'With what do you **begin**: with the code, or with the use?',
      'What do **controlled** and **uncontrolled** mean, and do you support both?',
      'What are **compound** and **headless** components for?',
      'How do you prevent it from getting a **new prop** each week?',
      'How do you change it later without **breaking** anything for others?'
    ],
    plain: 'A component for others is a small product. Its users are developers. Write down first how you would like to use it, and only then how it works. And give people parts that they can put together, in place of switches that you have to build in.',
    expects: [
      'That you ask for two or three **real** uses.',
      'A sentence on who owns the value, and why both ways are needed.',
      'Parts to put together in place of ten switches.',
      'Native elements where they exist, because they bring the keyboard and forms along.',
      'That `ref`, `className` and the other props arrive.',
      'A plan for changes: beside each other, a warning, then out.',
      'Honesty about when one had better take a finished library.'
    ],
    words: [
      ['API of a component', 'Its props, its parts and what it promises.'],
      ['Uncontrolled', 'The component remembers its value itself.'],
      ['Controlled', 'The page owns the value and hands it in.'],
      ['Compound component', 'Several parts that belong together, such as `Choice` and `Choice.Option`.'],
      ['Headless', 'Only the behaviour. The look is yours.'],
      ['Slot', 'A place into which others put their own content.'],
      ['Function as child', 'The part tells you its state, and you draw what you like.'],
      ['Prop explosion', 'One new switch for each wish, until nobody understands it any more.'],
      ['Impossible state', 'A combination that should not exist, such as big **and** small.'],
      ['Pass through', 'To hand on props that you do not know yourself.'],
      ['Escape hatch', 'A way out for the rare case, without rebuilding the component.'],
      ['Codemod', 'A program that changes the code of the users.'],
      ['Deprecated', 'Still works, but it says that it will go.'],
      ['Radio group', 'Several choices, exactly one of which applies.']
    ],
    prereqs: [
      ['react-basics', 'components, props and state'],
      ['tabs-compound-components', 'parts that talk through a context'],
      ['html-forms', 'what a form does by itself']
    ],
    analogy: {
      title: 'a shelf or a set of boards',
      paras: [
        'You build shelves for others. The first customer wants one with four boards. The second also wants a lamp in it, the third wants doors, but only below. If you build **one** shelf with switches for all of this, there will be a sheet with nineteen boxes to tick, and still the one that somebody needs is missing. If instead you sell sides, boards and doors that fit together, each one builds their own, and you go home at five.',
        'But something has to be the same everywhere: the holes at the right distance, and that it does not fall over. This nobody should have to think about. With a component these are the keyboard, the names for screen readers and the forms. And you never leave it to the customer whether it falls over.'
      ]
    },
    figures: [
      {
        id: 'uses', viewBox: '0 0 720 208', title: 'Three real uses, before there is any code',
        desc: 'Three columns. The ticket desk: a form, defaultValue middle, the component remembers. The app: value and onValueChange, the page has a say, under ten not in front. The kiosk: big tiles with prices, another look, the same behaviour.',
        caption: 'If all three can be written down **without** a new prop, the design is finished. The code is then just diligence.',
        svg: `${[['ticket desk', 'simply a form', 'defaultValue="middle"', 'name="row"', ok], ['app', 'the page has a say', 'value={row}', 'onValueChange={…}', bl], ['big screen', 'quite another look', 'className="tiles"', '{({ checked }) =&gt; …}', ye]].map(([a, b, c, d, f], i) => B(12 + i * 236, 12, 224, 150, f) + T(124 + i * 236, 42, a, 'd-bold d-mid') + T(124 + i * 236, 70, b, 'd-small d-mid') + T(124 + i * 236, 108, c, M + ' d-mid') + T(124 + i * 236, 134, d, M + ' d-mid')).join('')}${T(12, 192, 'one component, and three teams that never have to ask Dario', S)}`
      },
      {
        id: 'props', viewBox: '0 0 720 246', title: 'Nineteen switches, or two parts',
        desc: 'On the left the old version as a list of props: options, showPrice, pricePosition, bigTiles, isKiosk, iconLeft, hideLabel, boldChosen and so on. On the right the new version: Choice with Choice.Option inside and any content in it.',
        caption: 'On the left each wish needs **you**. On the right they write `<small>` themselves.',
        svg: `${T(12, 22, 'the old one', 'd-bold')}${B(12, 32, 336, 176, bad)}${['&lt;Choice options={[…]}', '  showPrice pricePosition="below"', '  isKiosk bigTiles', '  boldChosen chosenPrefix="Chosen: "', '  hideFirstLabel iconLeft', '  … eleven more /&gt;'].map((s, i) => T(26, 60 + i * 25, s, M)).join('')}
          ${T(372, 22, 'the new one', 'd-bold')}${B(372, 32, 336, 176, ok)}${['&lt;Choice defaultValue="back"&gt;', '  &lt;Choice.Option value="front"&gt;', '    You see it first', '    &lt;small&gt;9 euros&lt;/small&gt;', '  &lt;/Choice.Option&gt;', '&lt;/Choice&gt;'].map((s, i) => T(386, 60 + i * 25, s, M)).join('')}${T(12, 236, 'bigTiles and isKiosk: what applies if both are set?', S)}${T(372, 236, 'what is inside belongs to you', S)}`
      },
      {
        id: 'levels', viewBox: '0 0 720 234', title: 'How much do you decide for the others?',
        desc: 'Four steps from top to bottom. Finished: one line, your look. Compound: they arrange the parts. Headless: only behaviour, their look. The native element: they do everything themselves. On the right how much work and how much freedom.',
        caption: 'You may offer several steps at once, if the upper one is **built from** the lower one.',
        svg: `${[['finished', '&lt;RowChoice /&gt;', 'one line, always the same look', ok], ['compound', '&lt;Choice.Option&gt;', 'they arrange and fill the parts', ok], ['headless', 'useChoice()', 'only behaviour, the look is theirs', bl], ['native', '&lt;input type="radio"&gt;', 'what the browser brings along', gr]].map(([a, b, c, f], i) => B(12, 14 + i * 50, 120, 40, f, [a, 'd-bold']) + T(148, 39 + i * 50, b, M) + T(348, 39 + i * 50, c, 'd-small')).join('')}${A('M640 20 V204')}${T(652, 34, 'less', S)}${T(652, 52, 'freedom', S)}${T(652, 184, 'more', S)}${T(652, 202, 'work', S)}${T(12, 228, 'begin at the bottom: what is there already?', S)}`
      },
      {
        id: 'free', viewBox: '0 0 720 210', title: 'What a real radio button gives you as a present',
        desc: 'Two columns. With input type radio: arrow keys, Tab lands on the chosen one, the form gets the value, Reset, required, name and state for screen readers, all present. With div and onClick: all six have to be built.',
        caption: 'The component and its hook have 40 lines. **None** of them is about the keyboard, and still the arrow keys work.',
        svg: `${T(330, 24, 'input type="radio"', M + ' d-mid')}${T(570, 24, 'div with onClick', M + ' d-mid')}${['arrow keys', 'Tab goes to the chosen one', 'the form gets the value', 'required, and its message', 'read out: "2 of 3, chosen"'].map((s, i) => T(12, 56 + i * 32, s, 'd-small') + B(250, 38 + i * 32, 160, 26, ok, ['there', 'd-small']) + B(490, 38 + i * 32, 160, 26, bad, ['build it yourself', 'd-small'])).join('')}`
      },
      {
        id: 'change', viewBox: '0 0 720 190', title: 'How a prop leaves again',
        desc: 'A time line in four stations: new way beside the old one, warning in development with the way out, a codemod and counting who still uses it, removed in the next big version.',
        caption: 'Nobody likes a surprise on a Monday. **Counting** is the step that is mostly forgotten.',
        svg: `${[['1. beside', 'old and new work', gr], ['2. say so', 'a warning, a way out', ye], ['3. help, count', 'codemod, who is left?', bl], ['4. remove', 'in the next big version', ok]].map(([a, b, f], i) => B(12 + i * 178, 40, 162, 70, f, [a, 'd-bold'], [b, 'd-small']) + (i < 3 ? A(`M${176 + i * 178} 75 H${188 + i * 178}`) : '')).join('')}${T(12, 26, 'bigTiles must go', S)}${T(12, 140, '"Choice: bigTiles will go in version 4. Use className="tiles" and your own content."', 'd-small')}${T(12, 176, 'a good warning says what to write instead', S)}`
      }
    ],
    steppers: [{
      id: 'owner', viewBox: '0 0 720 214', title: 'Who owns the value?',
      desc: 'Seven frames. On the left the page above and Choice below with their knowledge, on the right the three options. First uncontrolled: Choice knows middle, a click changes it. Then controlled: the page holds back, a click is only a request, the page says no and nothing moves, then yes. Then undefined by mistake: the owner changes and a warning comes.',
      svg: `<g class="step-frame" data-caption="Step 1: uncontrolled. The page says only with what it begins, and forgets it.">${fr('defaultValue="middle"', gr, 'own: "middle"', bl, 1, '', 'For the ticket desk this is enough. The form fetches the value when it is sent.')}</g>
        <g class="step-frame" data-caption="Step 2: a click on Back. Choice changes its own value and tells the page, if it wants to hear it.">${fr('nothing to do', gr, 'own: "back"', bl, 2, 'up', 'No useState in the page, and no line of code for it.')}</g>
        <g class="step-frame" data-caption="Step 3: controlled. The page holds the value, and Choice only shows it.">${fr('row = "back"', bl, 'shows what it is given', gr, 2, 'down', 'Needed if something else depends on it: the address, a price, a rule.')}</g>
        <g class="step-frame" data-caption="Step 4: a click on Front. Now it is only a request to the page.">${fr('row = "back", age 8', ye, 'asks: "front"?', gr, 2, 'up', 'Until the page answers, nothing changes.')}</g>
        <g class="step-frame" data-caption="Step 5: the page says no. The dot stays at Back, and a sentence explains why.">${fr('row = "back"', bl, 'shows what it is given', gr, 2, 'down', 'This is only possible because the value belongs to the page.')}</g>
        <g class="step-frame" data-caption="Step 6: with an eleven-year-old it says yes, and hands the new value down.">${fr('row = "front"', bl, 'shows what it is given', gr, 0, 'down', 'One direction down, one up. There is only one truth.')}</g>
        <g class="step-frame" data-caption="Step 7: a mistake. The page gives undefined, and suddenly nobody knows who the owner is.">${fr('row = undefined', 'f-red', 'own: null ?', 'f-red', -1, '', 'We warn about this. For "nothing chosen" there is null.')}</g>`
    }],
    bigPicture: [
      'If you only build something for yourself, you may change it tomorrow. If three teams use it, each prop is a promise. And promises are quickly given: "Can you add `bigTiles`? It is only one line." After four months there are nineteen of them, some of which exclude each other, and the fourth team builds its own after all.',
      'So the order is the reverse of the usual one. First you write down how it is **used**, three times, with real cases. Then you decide who owns the value. Then you cut it into parts. The inside comes last.',
      { figure: 'uses' },
      'If you want to see how such parts talk to each other through a context, look at the guide about tabs. Here it is about the decisions beforehand and the years afterwards.'
    ],
    stepsIntro: [
      'We design the choice of the row for three teams. In an interview you can take the same steps with a Select, with tabs or with a dialog.'
    ],
    steps: [
      {
        title: 'write the use first',
        body: [
          'Ask for real cases, best three that differ. Then write the code that you would **like** to type. The simple case should be short enough to be remembered. The unusual case may be longer, but it must be possible.',
          'Doing this on the whiteboard has a nice side effect: the interviewer can object before you have built anything. "And if a price stands beside it?" Now you change one line and not a component.',
          'Look at the names too. `onValueChange` gives the new value. An `onChange` that gives a value in place of an event is a trap, because everybody expects an event there.'
        ]
      },
      {
        title: 'decide who owns the value',
        body: [
          { stepper: 'owner' },
          '**Uncontrolled**: `defaultValue`, and the component remembers. Good for forms. **Controlled**: `value` and `onValueChange`, and the page has the last word. Necessary as soon as something else depends on it.',
          'Support both. It costs one small hook with a dozen lines. If `value` is there, it applies, otherwise the own state does. `onValueChange` is called in both cases.',
          'And reckon with the mistake that everybody makes once: the value comes from the server and is `undefined` at first. Then the component thinks it is the owner. So we warn, and say that "nothing" is called `null`.'
        ]
      },
      {
        title: 'give people parts, and not switches',
        body: [
          { figure: 'props' },
          'A new switch for the look is nearly always a sign that somebody would like to put something **inside**. So open the inside: `Choice.Option` takes any content. If this content has to know whether it is chosen, let the child be a function: `{({ checked }) => …}`.',
          'Switches are fine for what the component really does itself, such as `disabled`. A good test: could one say it with content or with a class? Then it does not need a prop.',
          'And two switches that exclude each other are one prop with several values. `size="big"` cannot also be small.'
        ]
      },
      {
        title: 'take what the browser has',
        body: [
          { figure: 'free' },
          'Under each option there is a real `<input type="radio">`. So the arrow keys work, Tab lands on the chosen one, and the form receives the value. We tested this and had not written a line for it.',
          'For the look you hide the dot, but only for the eye, and **never** with `display: none`, because then the keyboard cannot reach it either. And the focus has to be visible on the tile around it: `:has(:focus-visible)`.',
          'If there is no native element, as with a menu or a combobox, it becomes a lot of work. Then take a tested headless library and put your own API around it.'
        ]
      },
      {
        title: 'be a good neighbour',
        body: [
          'Whatever you do not know, hand on: `{...rest}`, `className`, `ref`. Then somebody can attach a `data-` attribute, an `aria-describedby` or a measuring tool, without asking you.',
          'If somebody hands in an `onChange` for the option, call theirs **first**, and respect `preventDefault`. That is an escape hatch that costs half a line.',
          'Two easily forgotten things. If two of them stand on one page, they need different names. `useId` gives them. And "Reset" in a form does not tell React anything: we listen to it, otherwise the page shows Back and the form thinks Middle.'
        ]
      },
      {
        title: 'offer several levels, if they build on each other',
        body: [
          { figure: 'levels' },
          'The ticket desk would like one line. The big screen would like a look of its own. You need not choose between them. Below lies the behaviour, above it the parts, and right at the top a finished `<RowChoice />` that is **made** of these parts.',
          'What matters is that nobody has to jump to the very bottom because one little thing is missing at the top. From the finished one down to the parts should be a small step.',
          'But do not offer all four from the start. Begin with the one that the three cases need, and go down or up when somebody really asks.'
        ]
      },
      {
        title: 'plan the farewell of each prop',
        body: [
          { figure: 'change' },
          'Every prop is quick to add and slow to remove. So say no in a friendly way and with a way out: "You can do this today already, with your own content in the option."',
          'If something has to go: old and new beside each other, a warning in development that says what to write instead, a codemod, and out in the next big version. And **count** who still uses it. In one repository a search is enough.',
          'With TypeScript, many mistakes do not even come into being. Our type allows either `value` or `defaultValue`, never both, and it demands a name for screen readers. This is documentation that nobody has to read.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What it has to do before others get it' },
      { table: { title: 'A list for the last hour', head: ['Question', 'How do I check it?'], rows: [['Can one use it without a mouse?', 'Tab, arrow keys, space, only with the keyboard'], ['What is read out?', 'name, role, state, "2 of 3"'], ['Does it work in an ordinary form?', 'send, Reset, required'], ['Two on one page?', 'two times the same example, one below the other'], ['Do `ref`, `className`, `data-…` arrive?', 'one test'], ['Long text, big font, right to left?', 'an example with ugly contents'], ['What happens with nonsense?', 'an option without a group: a sentence that helps']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Why not an `options` array as a prop?" It is good for simple lists, and one may offer it in addition. But as the **only** way it leads straight to `renderOption`, `renderPrice` and `optionClassName`. JSX is already a language for nested things, and a better one than an array with functions in it.'] } }
    ],
    staffIntro: 'A component that everybody uses is no longer about React. It is about trust, and about who may say no.',
    staffPoints: [
      { title: 'Decide what does not belong in it', body: [
        'The most important sentence in the documentation is: "This component does **not** do …" Our choice does not know prices, has no loading state, and does not save anything. As soon as it fetches data itself, it belongs to one team and is of no use to the others. Write this sentence before the first wish comes. Afterwards it sounds like a refusal, beforehand it is a design.'
      ] },
      { title: 'Watch how people get round it', body: [
        'If somebody uses `!important`, reaches into the inner classes or builds a copy, this is no bad behaviour. It is the most honest feedback that you get. Search for it once a month. Three copies of the same kind are a missing part. And ask those who have left. Often it was not a function that was missing, but an answer: somebody waited for two weeks, and then built it themselves.'
      ] },
      { title: 'Changes have a price for others', body: [
        'A tidier name for a prop costs you an hour and forty teams one hour each. So collect breaking changes, make them rarely, and bring a codemod with them. And count behaviour among them too: if the focus suddenly lands elsewhere, the tests of others turn red, although no prop has changed. A version number is a promise about that as well, and not only about names.'
      ] },
      { title: 'Build less yourself', body: [
        'A combobox that works with all screen readers takes months, and then it has to be looked after for years. That is hardly ever your business. Take a headless library for the behaviour, put your look and your names around it, and export only **yours**. Then you can exchange what is inside. The energy that is left is better put into the examples, the words in the documentation, and answering questions on the same day.'
      ] }
    ],
    walks: [
      { label: 'uses.jsx: written before the component', lang: 'jsx',
        code: `import { useState } from 'react';
import { Choice } from './Choice.jsx';

// 1. The ticket desk: simply a form.
export const Desk = ({ onSend }) => <form onSubmit={e => { e.preventDefault(); onSend(Object.fromEntries(new FormData(e.currentTarget))); }}>
  <Choice name="row" defaultValue="middle" aria-label="Row">
    <Choice.Option value="front">Front</Choice.Option><Choice.Option value="middle">Middle</Choice.Option><Choice.Option value="back">Back</Choice.Option>
  </Choice>
  <button>Buy</button><button type="reset">Reset</button>
</form>;

// 2. The app: the page has a say. Children under ten do not sit in front.
export function App({ age }) {
  const [row, setRow] = useState('back'), [note, setNote] = useState('');
  return <><Choice value={row} onValueChange={next => { if (next === 'front' && age < 10) { setNote('In front from 10 years on.'); return; } setNote(''); setRow(next); }} aria-label="Row">
    <Choice.Option value="front">Front</Choice.Option><Choice.Option value="back">Back</Choice.Option>
  </Choice><p role="status">{note || \`Row: \${row}\`}</p></>;
}

// 3. The big screen at the entrance: quite another look, the same behaviour.
export const Kiosk = () => <Choice defaultValue="back" className="tiles" aria-label="Row">
  {[['front', 'You see it first', 9], ['back', 'You scream last', 7]].map(([value, text, price]) => <Choice.Option key={value} value={value} className="tile" aria-describedby={value + '-price'}>
    {({ checked }) => <><b>{checked ? 'Chosen: ' : ''}{text}</b><small id={value + '-price'}>{price} euros</small></>}
  </Choice.Option>)}
</Choice>;`,
        notes: [
          'The desk needs no `useState` at all. `FormData` fetches the value from the real radio button.',
          'The app says no by simply not setting the value.',
          'The kiosk has tiles and prices, and the component knows of neither.'
        ] },
      { label: 'useOwnOrGiven.js: both kinds of owner', lang: 'js',
        code: `import { useCallback, useRef, useState } from 'react';

// Who owns the value? If the parent gives one, the parent does. Otherwise we remember it ourselves.
export function useOwnOrGiven({ value, defaultValue, onValueChange }) {
  const [own, setOwn] = useState(defaultValue), given = value !== undefined, before = useRef(given);
  if (process.env.NODE_ENV !== 'production' && before.current !== given) {
    console.error(\`Choice changed from \${before.current ? 'value' : 'defaultValue'} to \${given ? 'value' : 'defaultValue'}. Decide on one. For "nothing chosen", give null and not undefined.\`);
    before.current = given;
  }
  const now = given ? value : own;
  const set = useCallback(next => { if (!given) setOwn(next); if (next !== now) onValueChange?.(next); }, [given, now, onValueChange]);
  return [now, set];
}`,
        notes: [
          '`undefined` means "you remember it", `null` means "nothing is chosen". This difference has to be in the documentation.',
          'It only reports a change if something has really changed. A second click on the same option is silent.'
        ] },
      { label: 'Choice.jsx: the group and the option', lang: 'jsx',
        code: `import { createContext, useContext, useEffect, useId, useRef } from 'react';
import { useOwnOrGiven } from './useOwnOrGiven.js';

const Context = createContext(null);

export function Choice({ value, defaultValue = null, onValueChange, name, disabled = false, ref, children, ...rest }) {
  const [chosen, choose] = useOwnOrGiven({ value, defaultValue, onValueChange }), id = useId(), box = useRef(null);
  useEffect(() => {                                        // "Reset" in a form has to reach us as well
    const form = box.current?.closest('form'), back = () => choose(defaultValue);
    form?.addEventListener('reset', back); return () => form?.removeEventListener('reset', back);
  }, [choose, defaultValue]);
  return <Context value={{ chosen, choose, name: name ?? id, disabled }}>
    <div role="radiogroup" ref={node => { box.current = node; if (typeof ref === 'function') return ref(node); if (ref) ref.current = node; }} {...rest}>{children}</div>
  </Context>;
}

function Option({ value, disabled = false, className, children, onChange, ...rest }) {
  const group = useContext(Context);
  if (!group) throw new Error('<Choice.Option> has to be inside a <Choice>');
  const checked = group.chosen === value;
  return <label className={className} data-checked={checked || undefined}>
    <input type="radio" name={group.name} value={value} checked={checked} disabled={group.disabled || disabled}
      onChange={event => { onChange?.(event); if (!event.defaultPrevented) group.choose(value); }} {...rest} />
    {typeof children === 'function' ? children({ checked }) : children}
  </label>;
}
Choice.Option = Option;`,
        notes: [
          '`<Context value>` and `ref` as an ordinary prop need React 19.',
          'Theirs first, then ours: `onChange?.(event)` and then a look at `defaultPrevented`.',
          'The `reset` listener is the part that is missing in most components of this kind.'
        ] },
      { label: 'types.tsx: what should be red in the editor', lang: 'tsx',
        code: `import type { ComponentProps, ReactNode } from 'react';

// Either the parent owns the value, or the component does. Both at once is red in the editor.
type Given = { value: string | null; defaultValue?: never; onValueChange: (value: string) => void };
type Own = { value?: never; defaultValue?: string | null; onValueChange?: (value: string) => void };
type Name = { 'aria-label': string } | { 'aria-labelledby': string };          // without a name it is not finished
export type ChoiceProps = (Given | Own) & Name & Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'role'>
  & { name?: string; disabled?: boolean; children: ReactNode };

declare function Choice(props: ChoiceProps): ReactNode;
const set = (_: string) => {};

<Choice aria-label="Row" defaultValue="back">x</Choice>;
<Choice aria-label="Row" value="back" onValueChange={set} className="tiles">x</Choice>;
// @ts-expect-error both owners
<Choice aria-label="Row" value="back" defaultValue="front" onValueChange={set}>x</Choice>;
// @ts-expect-error a given value, and nobody listens
<Choice aria-label="Row" value="back">x</Choice>;
// @ts-expect-error no name for screen readers
<Choice defaultValue="back">x</Choice>;`,
        notes: [
          '`never` for the other owner makes the two kinds exclude each other.',
          'Checked with TypeScript 7.1.2 and `strict`. The three wrong uses are really red.'
        ] },
      { label: 'choice.test.jsx: as somebody without a mouse', lang: 'jsx',
        code: `// @vitest-environment jsdom
import { test, expect, vi, afterEach } from 'vitest';
import { createRef, StrictMode } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Choice } from './Choice.jsx';
import { Desk, App, Kiosk } from './uses.jsx';
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const on = () => screen.getAllByRole('radio').find(r => r.checked)?.value;

test('the desk: an ordinary form gets the value, and Reset brings it back', async () => {
  const send = vi.fn(), user = userEvent.setup(); render(<StrictMode><Desk onSend={send} /></StrictMode>); await user.click(screen.getByLabelText('Back')); await user.click(screen.getByText('Buy'));
  expect(send).toHaveBeenCalledWith({ row: 'back' }); await user.click(screen.getByText('Reset')); expect(on()).toBe('middle'); await user.click(screen.getByText('Buy')); expect(send).toHaveBeenLastCalledWith({ row: 'middle' });
});
test('the app: the parent may say no', async () => {
  const user = userEvent.setup(); render(<App age={8} />); await user.click(screen.getByLabelText('Front')); expect(on()).toBe('back'); expect(screen.getByRole('status').textContent).toContain('10 years');
  cleanup(); render(<App age={11} />); await user.click(screen.getByLabelText('Front')); expect(on()).toBe('front');
});
test('the kiosk: another look, and still a radio group with names', async () => {
  const user = userEvent.setup(); render(<Kiosk />); await user.click(screen.getByText('You see it first')); expect(screen.getByRole('radio', { name: /Chosen: You see it first/ }).checked).toBe(true); expect(screen.getByRole('radiogroup', { name: 'Row' }).className).toBe('tiles');
});
test('the arrow keys work, and we did nothing for it', async () => {
  const user = userEvent.setup(); render(<Desk onSend={() => {}} />); await user.tab(); expect(document.activeElement.value).toBe('middle'); await user.keyboard('{ArrowDown}'); expect(on()).toBe('back'); await user.keyboard('{ArrowDown}'); expect(on()).toBe('front');
});
test('two of them on one page do not disturb each other', async () => {
  const user = userEvent.setup(); render(<><Kiosk /><Kiosk /></>); await user.click(screen.getAllByText('You see it first')[1]); expect(screen.getAllByRole('radio').map(r => r.checked)).toEqual([false, true, true, false]);
});
test('ref, data and events arrive; preventDefault stops us', async () => {
  const user = userEvent.setup(), ref = createRef(), change = vi.fn(); render(<Choice ref={ref} data-test="x" onValueChange={change} aria-label="A"><Choice.Option value="1" onChange={e => e.preventDefault()}>1</Choice.Option><Choice.Option value="2">2</Choice.Option></Choice>);
  expect(ref.current.dataset.test).toBe('x'); await user.click(screen.getByLabelText('1')); expect(change).not.toHaveBeenCalled(); await user.click(screen.getByLabelText('2')); await user.click(screen.getByLabelText('2')); expect(change.mock.calls).toEqual([['2']]);
});
test('changing the owner is reported, null is not', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {}), ui = v => <Choice value={v} aria-label="A"><Choice.Option value="1">1</Choice.Option></Choice>;
  const { rerender } = render(ui(null)); rerender(ui('1')); expect(error).not.toHaveBeenCalled(); rerender(ui(undefined)); expect(error.mock.calls[0][0]).toContain('Choice changed from value to defaultValue');
});
test('an option without a group says what is missing', () => { vi.spyOn(console, 'error').mockImplementation(() => {}); expect(() => render(<Choice.Option value="1">1</Choice.Option>)).toThrow('has to be inside a <Choice>'); });`,
        notes: [
          'All 8 passed with React 19.3.1 and Vitest 5.1.2 in jsdom. A real screen reader we did not try.',
          'The three uses are the tests. If one of them breaks, a team would have noticed it.'
        ] }
    ],
    demos: [
      {
        title: 'Who has the last word?',
        intro: 'The same three rows. Choose who owns the value, and click on Front.',
        markup: `<div class="demo-controls"><label>Owner <select class="ow-who"><option value="own">the component (defaultValue)</option><option value="page">the page (value)</option><option value="deaf">the page, but it does not listen</option></select></label><label>Age <input type="number" class="ow-age" value="8" min="1" max="99"></label></div>
          <div class="demo-stage"><fieldset class="ow-set"><legend>Row</legend><label><input type="radio" name="ow-row" value="front"> Front</label><label><input type="radio" name="ow-row" value="middle"> Middle</label><label><input type="radio" name="ow-row" value="back"> Back</label></fieldset><p>The page believes: <b class="ow-page"></b></p></div><p class="demo-readout ow-read" aria-live="polite"></p>`,
        css: '.ow-set{border:1px solid #8791a7;border-radius:8px;display:flex;flex-wrap:wrap;gap:8px}.ow-set label{display:inline-flex;gap:6px;align-items:center;min-height:36px;border:1px solid #8791a7;border-radius:8px;padding:4px 12px}.ow-set label:has(:checked){border-color:#34d399;border-width:2px}.ow-set label:has(:focus-visible){outline:3px solid #60a5fa}:root[data-theme="light"] .ow-set label:has(:checked){border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), radios = [...root.querySelectorAll('input[type="radio"]')]; let page = null, shown = 'back';
          const who = () => $('.ow-who').value, paint = t => { radios.forEach(r => { r.checked = r.value === shown; }); G.put($('.ow-page'), who() === 'own' ? 'nothing, it was not told' : page); if (t) G.put($('.ow-read'), t); };
          function start() { page = 'back'; shown = 'back'; paint(who() === 'own' ? 'The component remembers the value itself.' : who() === 'page' ? 'The page holds the value. A click is only a request.' : 'value without onValueChange: look what a click does.'); }
          radios.forEach(r => r.addEventListener('change', () => {
            const next = r.value, age = +$('.ow-age').value;
            if (who() === 'own') { shown = next; paint(next + ': done. Nobody asked about the age.'); }
            else if (who() === 'deaf') paint('The click on ' + next + ' had no effect. The page gives "back" again and again.');
            else if (next === 'front' && age < 10) paint('The page said no: in front only from 10 years on. The dot is back.');
            else { page = next; shown = next; paint('The page said yes and handed "' + next + '" down.'); }
          }));
          $('.ow-who').addEventListener('change', start); start();
        },
        read: 'The third setting is the most common bug report of all: "The component does not react." In React you would see a warning for it in the console.'
      },
      {
        title: 'Prop, content or no?',
        intro: 'Six wishes have come in this week. What do you answer?',
        markup: `<div class="demo-stage"><div class="wi-rows"></div></div><p class="demo-readout wi-read" aria-live="polite"></p>`,
        css: '.wi-rows{display:grid;gap:6px}.wi-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:5px 10px}.wi-row small{grid-column:1/-1}.wi-row.wi-yes{border-color:#34d399}.wi-row.wi-no{border-color:#f87171}:root[data-theme="light"] .wi-row.wi-yes{border-color:#047857}:root[data-theme="light"] .wi-row.wi-no{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const T = [['"We need a price below the name."', 'c', 'It works today: <small> inside the option.'], ['"An option should be blocked if the row is full."', 'p', 'disabled on the option. The component itself has to know this, because of the keyboard.'], ['"In our corner everything should be purple."', 'c', 'className, or a variable for the colour.'], ['"It should save the choice on the server."', 'n', 'Then it would belong to one team. onValueChange is there for that.'], ['"The chosen one should have a tick."', 'c', 'The function as a child knows whether it is checked.'], ['"One should be able to choose two rows."', 'n', 'This is another thing: checkboxes. Another role, another keyboard, another value.']];
          const O = [['', 'choose'], ['p', 'a new prop'], ['c', 'works already'], ['n', 'no, elsewhere']];
          const rows = T.map(([t, right, why]) => { const sel = G.el('select', { 'aria-label': 'Answer to ' + t }, ...O.map(([v, w]) => G.el('option', { value: v }, w))), note = G.el('small', {}), row = G.el('div', { class: 'wi-row' }, G.el('span', {}, t), sel, note); sel.addEventListener('change', () => { row.classList.toggle('wi-yes', sel.value === right); row.classList.toggle('wi-no', !!sel.value && sel.value !== right); G.put(note, !sel.value ? '' : sel.value === right ? why : 'Try again. Could one say it with content? Does the component have to know it?'); tell(); }); return { sel, right, row }; });
          function tell() { const n = rows.filter(r => r.sel.value === r.right).length; G.put($('.wi-read'), n + ' of 6 fit.' + (n === 6 ? ' One new prop out of six wishes. This is how it stays small.' : '')); }
          G.put($('.wi-rows'), ...rows.map(r => r.row)); tell();
        },
        read: 'Each "works already" is worth an example in the documentation, because the next team will ask the same thing.'
      }
    ],
    mistakes: [
      { wrong: 'Beginning with the inside.', right: 'First write three uses.' },
      { wrong: 'onChange that gives a value.', right: 'onValueChange. onChange gives an event.' },
      { wrong: 'isBig and isSmall.', right: 'size with several values.' },
      { wrong: 'A div with onClick.', right: 'A real radio button, hidden only for the eye.' },
      { wrong: 'value={data?.row}, which is undefined at first.', right: 'null for nothing, and a warning at the change.' },
      { wrong: 'Swallowing ref and className.', right: '{...rest} and pass on ref.' },
      { wrong: 'Leaving accessibility to the teams.', right: 'It is the reason why one shares the component.' }
    ],
    say: [
      'I first write down how it is used, with three real cases. The simple one should be one line, and the unusual one possible without a new prop.',
      'I support both owners: defaultValue, and the component remembers, or value with onValueChange, and the page has the last word.',
      'For the look I offer parts and content in place of switches. Underneath there is a native element, so the keyboard, forms and screen readers work by themselves.',
      'I pass on ref, className and the rest. And for each prop that goes there is a warning with the way out, a codemod and a big version.'
    ],
    follow: [
      ['How do compound components know about each other?', 'Through a context: the group puts the chosen value and the function for choosing into it, and each option fetches both. So the option may lie anywhere inside, also in a div of its own for the layout. The older way with cloneElement breaks exactly there. The price is that all options are drawn anew when the value changes. With three options nobody notices, and with three hundred I would think about another component anyway.'],
      ['Compound or headless, how do you decide?', 'I ask how different the looks really are. If the teams have the same design system and only the content differs, compound is more pleasant: the structure is right by itself. If two brands have nothing in common, I offer the behaviour as a hook or as parts without a style. Headless moves work to the users, and also the chance of making mistakes, for example forgetting to spread the props. So I would not choose it only because it is modern.'],
      ['What do you do if a team urgently needs something that does not fit?', 'I first look for the escape hatch: can it be done with content, a class or an own event? If not, they may copy the component, with my blessing and with a date on which we talk about it. This is better than a prop for one team that then has to be kept for ever. If a second team comes with the same wish, it is no longer an exception, and I build it properly.'],
      ['How do you test it?', 'With the three uses as tests, by role and name, and only with the keyboard. Then the nasty ones: two on one page, in a form with Reset, controlled with a page that says no, and StrictMode. I test the types with expected errors. For the look I take picture comparisons of the examples. And before a release I run through it once with a real screen reader, because no tool can tell me how it sounds.'],
      ['Should it also work in Server Components?', 'The group needs state, so its file gets "use client". But that does not mean that everything inside has to be on the client: the content of the options is handed in as children and can come from the server. One thing gets in the way: a function as a child cannot be passed from the server to the client. For this case I would additionally set data-checked on the option, so that the look can be done with CSS alone. We have already done that.']
    ],
    quiz: [
      ['With what do you begin the design of a shared component?', 'With the code that uses it, for two or three real cases.'],
      ['The page gives value but no onValueChange. What happens at a click?', 'Nothing. The page keeps handing down the old value.'],
      ['Why does our warning speak of null?', 'undefined means "you remember it", null means "nothing is chosen".'],
      ['Somebody wants a price below the name. Which prop do you add?', 'None. The option takes any content.'],
      ['What do you get as a present with a real radio button?', 'Arrow keys, Tab to the chosen one, the value in the form, required, and what is read out.'],
      ['Why do we listen to the reset event of the form?', 'React hears nothing of it, so the page and the form would believe different things.'],
      ['Which four steps does a prop take when it leaves?', 'Old and new beside each other, a warning with the way out, help and counting, removal in a big version.']
    ],
    takeaways: [
      'First the use, then the inside.',
      'Two owners, one hook.',
      'Parts, not switches.',
      'null is nothing, undefined is "you".',
      'The browser already has a keyboard.',
      'Pass on what you do not know.',
      'Every prop is a promise.',
      'Say what it does not do.'
    ],
    related: ['tabs-compound-components', 'solid-patterns', 'html-forms', 'accessibility-basics', 'state-store-design'],
    staff: [
      'Write down what it does not do.',
      'Search for copies, and learn from them.',
      'Count a changed focus as a breaking change.',
      'Behaviour from a library, names from you.'
    ],
    sources: [
      ['React: Sharing state between components', 'https://react.dev/learn/sharing-state-between-components'],
      ['React: input, controlled and uncontrolled', 'https://react.dev/reference/react-dom/components/input'],
      ['W3C ARIA patterns: Radio group', 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/'],
      ['MDN: input type="radio"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio'],
      ['Radix Primitives: Composition', 'https://www.radix-ui.com/primitives/docs/guides/composition'],
      ['React Aria: Quality', 'https://react-aria.adobe.com/quality']
    ],
    portal: {
      good: [
        'Write three real uses first. Support both owners with one hook: value given → page has the last word, else own state from defaultValue; call onValueChange in both; undefined = "you remember", null = nothing chosen, warn on a switch. Name it onValueChange, keep onChange for events.',
        'Content and parts (Choice.Option, function as child) instead of look switches; native radio underneath gives keyboard, forms, screen readers. Pass on ref/className/rest, call their handler first and respect preventDefault, listen to form reset, useId for names. Removing a prop: beside → warn with the way out → codemod + count → big version.'
      ],
      code: { lang: 'jsx', tags: ['component api', 'react', 'design systems'], src: "function useOwnOrGiven({ value, defaultValue, onValueChange }) {\n  const [own, setOwn] = useState(defaultValue), given = value !== undefined, now = given ? value : own;\n  const set = next => { if (!given) setOwn(next); if (next !== now) onValueChange?.(next); };\n  return [now, set];\n}\n\nconst Context = createContext(null);\nexport function Choice({ value, defaultValue = null, onValueChange, name, children, ...rest }) {\n  const [chosen, choose] = useOwnOrGiven({ value, defaultValue, onValueChange }), id = useId();\n  return <Context value={{ chosen, choose, name: name ?? id }}><div role=\"radiogroup\" {...rest}>{children}</div></Context>;\n}\nChoice.Option = function Option({ value, className, children, onChange, ...rest }) {\n  const group = useContext(Context);\n  if (!group) throw new Error('<Choice.Option> has to be inside a <Choice>');\n  const checked = group.chosen === value;\n  return <label className={className} data-checked={checked || undefined}>\n    <input type=\"radio\" name={group.name} value={value} checked={checked}\n      onChange={e => { onChange?.(e); if (!e.defaultPrevented) group.choose(value); }} {...rest} />\n    {typeof children === 'function' ? children({ checked }) : children}\n  </label>;\n};\n// <Choice name=\"row\" defaultValue=\"back\" aria-label=\"Row\"><Choice.Option value=\"front\">Front</Choice.Option>…</Choice>" }
    }
  });
})();
