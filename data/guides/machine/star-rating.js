(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // A star: the outline, and the full or the left half on top.
  const pts = (cx, cy, r) => Array.from({ length: 11 }, (_, i) => { const a = (-90 + 36 * i) * Math.PI / 180, q = i % 2 ? r * .45 : r; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; });
  const star = (cx, cy, r, amount, k = 'f-yellow') => `<polygon class="f-grey" points="${pts(cx, cy, r).slice(0, 10).join(' ')}"/>${amount ? `<polygon class="${k}" points="${(amount === 1 ? pts(cx, cy, r).slice(0, 10) : pts(cx, cy, r).slice(5)).join(' ')}"/>` : ''}`;
  const stars = (x, y, v, r = 20, gap = 48, k) => [0, 1, 2, 3, 4].map(i => star(x + i * gap, y, r, Math.min(1, Math.max(0, v - i)), k)).join('');
  // Stepper frame: the stars that are seen, and the three values behind them.
  const fr = (v, pre, val, form, note, k = 'd-dim', col) => `${stars(40, 60, v, 21, 48, col)}${T(136, 112, v ? v + ' of 5' : 'Not rated yet', S + ' d-mid')}${[['preview', pre], ['choice', val], ['in the form', form]].map(([n, t], i) => `${T(362 + i * 124, 30, n, S + ' d-mid')}${B(306 + i * 124, 40, 112, 40, t[1], [t[0], 'd-mono d-small d-bold'])}`).join('')}${T(486, 116, note, k + ' d-small d-mid')}`;

  registerGuide('star-rating', {
    schema: 2,
    id: 'star-rating', track: 'machine', order: 22, level: 'Hard',
    title: 'Star Rating Widget (half stars, keyboard, read-only, form-ready)',
    concepts: ['react', 'forms', 'accessibility', 'radio group', 'pointer events', 'machine coding'],
    build: {
      time: '45 min',
      needs: [
        'Whole and half stars',
        'Preview on hover',
        'Arrow keys change the value',
        'Read-only mode and form value'
      ]
    },
    verified: '2026-12-25',
    goal: 'A small shop for candles wants to know how its scents are liked. Five stars, half ones too. It looks like ten minutes of work: five icons and a click. Then somebody tries it with the keyboard, on a phone, in a form with two ratings, and each time something is missing. By the end of this guide you will be able to build the stars on top of ten radio buttons, keep the preview and the choice apart, and show an average without pretending that it can be clicked.',
    question: ['Build a star rating with half stars, a preview on hover, keyboard control, a value in the form, and a read-only version for averages.'],
    ask: [
      'Which **HTML element** is a star rating, if you take the stars away?',
      'How do you get **half** stars, without calculating with the position of the mouse?',
      'Which values do you need, and which of them goes into the **form**?',
      'How is an **average** of 4.26 shown and read out?'
    ],
    plain: 'Somebody chooses one of ten values, and the choice looks like stars. Build it so that it works with a mouse, a finger and a keyboard, and so that the server gets the right number.',
    expects: [
      'That you see the **radio group** behind the stars and say so in the first minute.',
      'That preview and choice are **two** values, and only one of them is sent.',
      'That the read-only version is a **separate** component: a picture with a text.',
      'That you mention the size of the targets, the contrast, and touch without hover.',
      'That you test through the roles and the **form**, not through CSS classes.'
    ],
    words: [
      ['Radio group', 'Several options with one `name`. Exactly one can be chosen.'],
      ['`fieldset` and `legend`', 'A frame around a group, and its title. The title is read out, too.'],
      ['Label', 'The text of an input. A click on it is a click on the input.'],
      ['Preview', 'What would be chosen if one clicked now.'],
      ['Choice', 'What has really been chosen.'],
      ['`FormData`', 'The names and values that a form sends.'],
      ['Visually hidden', 'Not visible, but there for the keyboard and for screen readers.'],
      ['Decorative', 'Says nothing that is not said elsewhere. Hidden from screen readers with `aria-hidden`.'],
      ['`role="img"`', 'Makes one picture out of several parts, with one text.'],
      ['Target size', 'The area one has to hit. At least 24 by 24 pixels.'],
      ['`pointerType`', 'Mouse, pen or touch: which one fired the event.'],
      ['Controlled', 'The parent holds the value and passes it in.'],
      ['Contrast', 'How different two colours are in brightness, as a number from 1 to 21.'],
      ['Autosave', 'Each change is sent at once, without a button.']
    ],
    prereqs: [['toggle-switch', 'a native input under a nice surface'], ['semantic-html-landmarks', 'the right element first'], ['keyboard-navigation-focus', 'where the focus is']],
    analogy: {
      title: 'the card at the counter of the candle shop',
      paras: [
        'At Nettlecombe Candles, there is a card at the counter: "How do you like this scent?" Below it is a row of ten little boxes, and you tick one. Rufus, who pours the candles, has painted stars around the boxes, two boxes to each star. People see the stars. But what counts in the evening is which box has a cross.',
        'While they are thinking, they let the pen wander over the row. That is not an answer yet. And on the shelf there is a printed sign: "4.3 of 5, from 128 people". On this sign, nobody can tick anything, and nobody tries to. It would be strange to print the card there with a cross already on it.'
      ]
    },
    figures: [
      {
        id: 'halves', viewBox: '0 0 720 246', title: 'Ten labels lie over five stars',
        desc: 'Five stars, each 48 pixels wide. Over them lie ten labels, each 24 pixels wide and 48 high, with the values 0.5 to 5. Each label holds a radio button. The label with the value 3.5 lies on the left half of the fourth star and is highlighted.',
        caption: 'You never have to ask **where** the mouse is. Whoever hits the left half of star 4 hits the label **3.5**.',
        svg: `${[0, 1, 2, 3, 4].map(i => star(120 + i * 120, 70, 50, i < 3 ? 1 : i === 3 ? .5 : 0)).join('')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect class="f-none" x="${60 + i * 60}" y="14" width="60" height="112"/>${B(64 + i * 60, 140, 52, 34, i === 6 ? 'f-green' : 'f-blue', [String((i + 1) / 2), 'd-mono d-small d-bold'])}`).join('')}${T(360, 206, 'ten labels, 24 pixels wide each, with one radio button inside each of them', S + ' d-mid')}${T(360, 230, 'the browser finds the right one, also from right to left, also on a phone', 'd-good d-small d-mid')}`
      },
      {
        id: 'values', viewBox: '0 0 720 226', title: 'What is seen, and what is sent',
        desc: 'Hovering or a pen sets the preview. A click, a tap or an arrow key sets the choice. The stars show the preview if there is one, otherwise the choice. The form only gets the choice.',
        caption: 'The preview goes **only** to the eyes. The way to the form begins at the choice.',
        svg: `${B(14, 24, 150, 50, 'f-grey', ['mouse over it', R])}${A('M164 49 H216')}${B(220, 24, 150, 50, 'f-yellow', ['preview', 'd-bold d-small'], ['4.5', M])}${B(14, 124, 150, 50, 'f-grey', ['click, tap,', R], ['arrow key', R])}${A('M164 149 H216')}${B(220, 124, 150, 50, 'f-green', ['choice', 'd-bold d-small'], ['2', M])}
          ${A('M370 49 L486 58')}${A('M370 138 L486 84')}${B(490, 34, 216, 60, 'f-blue', ['the stars', 'd-bold d-small'], ['preview, or else the choice', S])}${A('M370 160 H486', '-good')}${B(490, 134, 216, 50, 'f-green', ['the form', 'd-bold d-small'], ['scent=2', M])}${T(360, 214, 'mouse leaves: the preview is empty again, and the stars show 2', S + ' d-mid')}`
      },
      {
        id: 'fill', viewBox: '0 0 720 200', title: 'How full is each star at 4.26?',
        desc: 'Formula: shown minus k minus one, cut to between 0 and 1. For 4.26: star 1 to 4 are 100 percent full, star 5 is 26 percent full.',
        caption: 'One formula for whole stars, half stars and averages: `min(1, max(0, shown - (k - 1)))`.',
        svg: `${[1, 1, 1, 1, .26].map((v, i) => { const x = 20 + i * 140; return `${T(x + 60, 24, 'star ' + (i + 1), S + ' d-mid')}${B(x, 36, 120, 60, 'f-grey')}<rect class="f-yellow" x="${x}" y="36" width="${120 * v}" height="60" rx="6"/>${T(x + 60, 124, '4.26 - ' + i + ' = ' + (4.26 - i).toFixed(2), M + ' d-mid')}${T(x + 60, 150, v === 1 ? 'cut to 1' : 'stays', S + ' d-mid')}${T(x + 60, 176, Math.round(v * 100) + ' %', 'd-bold d-small d-mid')}`; }).join('')}`
      },
      {
        id: 'two', viewBox: '0 0 720 236', title: 'A question and an answer are two things',
        desc: 'On the left the input: fieldset with legend, ten radio buttons, one stop for the Tab key, a value in the form, read out as 3.5 stars, radio button. On the right the average: a picture with a text, no stop, no value, read out as 4.3 of 5 stars, 128 ratings.',
        caption: 'They look alike and have **nothing** else in common. So write two components.',
        svg: `${[[14, 'Your rating', 3.5, 'f-blue', ['fieldset, legend, 10 radios', 'one stop with Tab, arrows inside', 'has a value in the form']], [374, 'What others say', 4.5, 'f-grey', ['one picture, one text', 'no stop with Tab', 'has no value']]].map(([x, t, v, k, l]) => `${B(x, 14, 332, 208, 'f-none', ['', R])}${T(x + 166, 40, t, 'd-bold d-small d-mid')}${stars(x + 90, 74, v, 16, 38)}${l.map((s, i) => B(x + 16, 104 + i * 38, 300, 30, k, [s, R])).join('')}`).join('')}`
      },
      {
        id: 'contrast', viewBox: '0 0 720 226', title: 'Is the star visible at all?',
        desc: 'Contrast on white. Light gold ffb400: 1.78. Light grey d0d0d0: 1.54. Dark amber b45309: 5.02. Grey 767676: 4.54. The rule for symbols asks for at least 3.',
        caption: 'The gold that everybody takes fails on white. A **dark outline** around each star solves it, and the gold may stay.',
        svg: `${[['#ffb400, gold', 1.78, 'f-red'], ['#d0d0d0, light grey', 1.54, 'f-red'], ['#b45309, dark amber', 5.02, 'f-green'], ['#767676, grey', 4.54, 'f-green']].map(([n, v, k], i) => `${T(14, 48 + i * 42, n, M)}<rect class="${k}" x="190" y="${28 + i * 42}" width="${v * 84}" height="30" rx="6"/>${T(200 + v * 84, 48 + i * 42, String(v), 'd-bold d-small')}`).join('')}${L('M442 14 V196', 'd-line d-dash')}${T(442, 216, 'at least 3', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 132', title: 'One rating, seven moments',
      desc: 'Seven frames with the stars and three values: preview, choice, value in the form. 1: empty. 2: mouse over 4.5, only a preview. 3: mouse leaves, empty again. 4: click on 4. 5: mouse over 2, preview 2, choice still 4. 6: arrow left, choice 3.5. 7: remove, all empty.',
      svg: `<g class="step-frame" data-caption="Step 1: nobody has rated yet. There is no choice, and the form would send nothing for this name. Nothing is not the same as 0 stars.">${fr(0, ['null', 'f-grey'], ['null', 'f-grey'], ['nothing', 'f-grey'], 'not rated yet')}</g>
        <g class="step-frame" data-caption="Step 2: the mouse is over the right place for 4.5. The stars show what a click would do. The choice and the form have not changed.">${fr(4.5, ['4.5', 'f-yellow'], ['null', 'f-grey'], ['nothing', 'f-grey'], 'only for the eyes')}</g>
        <g class="step-frame" data-caption="Step 3: the mouse leaves the row. The preview is cleared, and the stars are empty again. If you forget this, the page claims a rating that does not exist.">${fr(0, ['null', 'f-grey'], ['null', 'f-grey'], ['nothing', 'f-grey'], 'the preview is gone')}</g>
        <g class="step-frame" data-caption="Step 4: a click on 4. The label lies there, so the radio button with the value 4 is chosen. The change event sets the choice, and the form has a value.">${fr(4, ['null', 'f-grey'], ['4', 'f-green'], ['4', 'f-green'], 'chosen', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the mouse wanders over 2 on its way out. The stars show 2, but the choice is still 4. If the form were sent now, 4 would be sent.">${fr(2, ['2', 'f-yellow'], ['4', 'f-green'], ['4', 'f-green'], 'seen: 2, sent: 4')}</g>
        <g class="step-frame" data-caption="Step 6: now with the keyboard. The group is one stop for Tab. The left arrow goes to the previous radio button and chooses it at once. That is how the browser does it.">${fr(3.5, ['null', 'f-grey'], ['3.5', 'f-green'], ['3.5', 'f-green'], 'an arrow is already a choice', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the button Remove my rating. A radio group cannot be emptied by a click, so there is a button for it. Afterwards the button disappears, so the focus goes to the first radio button.">${fr(0, ['null', 'f-grey'], ['null', 'f-grey'], ['nothing', 'f-grey'], 'empty again, and the focus is not lost')}</g>`
    }],
    bigPicture: [
      'Take the stars away and look at what is left: ten values, and one of them is chosen. HTML has had an element for this for decades. A radio group can be reached with Tab, moves with the arrow keys, is read out correctly, and sends its value with the form. All of this comes without a line of JavaScript.',
      { figure: 'halves' },
      'So the plan is: radio buttons do the **work**, stars do the **looks**. With five clickable icons, you would have to build everything again: focus, keys, roles, the hidden input. Interviewers see this version most often. Whoever says "that is a radio group" in the first minute has won half of the round.'
    ],
    stepsIntro: ['Nettlecombe Candles sells scents such as "Rain on slate". Rufus pours the candles, Magda builds the page. You have 45 minutes. A good order: the markup with radio buttons (10 minutes), choice and form (5), stars and half stars (10), preview (5), average (5), tests and checks (10). After a quarter of an hour, there is something that works, though it is ugly.'],
    steps: [
      {
        title: 'begin with radio buttons that work',
        body: [
          'A `fieldset` with a `legend`, in it ten labels with one radio button each, all with the same `name`. The texts are "0.5 stars", "1 star", "1.5 stars". Press Tab, use the arrow keys, send the form. Everything works, before a single star is there.',
          'Then hide the buttons and texts for the eyes, but only for the eyes. With `display: none`, they would also be gone for the keyboard and for screen readers. The class `sr-only` makes them tiny and transparent instead.',
          { callout: { kind: 'warn', paras: ['Demand the `name` from the parent and give it no default. In the test, two ratings on one page had the same name. The stars looked right, "4 of 5" and "2 of 5", but the form sent only **one** value. For the browser, both were one group.'] } }
        ]
      },
      {
        title: 'lay two labels over each star',
        body: [
          'The usual solution for half stars calculates: where is the mouse, where does the star begin, is it more than half? This needs `getBoundingClientRect()`, has to be turned round for languages from right to left, and is nothing for the keyboard.',
          'It is easier with a grid of ten columns. Each star covers two columns, each label one. The label **is** the half. The browser finds out where one clicks, and in a page from right to left, the columns turn round by themselves.',
          'Mind the size. A half star is a target of its own, and it should be at least 24 pixels wide. So the star must be 48 pixels wide. If there is no room for this, offer only whole stars. Half stars with a width of 10 pixels cannot be hit with a finger.'
        ]
      },
      {
        title: 'keep the preview away from the choice',
        body: [
          { figure: 'values' },
          'The stars show `preview ?? current ?? 0`. `??` takes the first value that is not `null`. The radio button gets `checked={current === v}`, so only the choice.',
          { stepper: 'journey' },
          'In the test, the mistake was made on purpose: `checked` was tied to what is shown. The first version of the tests did **not** notice it. Only when a line checked the radio button during the hovering did it fail. So test exactly this: hover, and look at the value.',
          'A finger does not hover. On a phone, the browser fires the events for a touch as well, and then a preview may remain. So the component ignores them if `pointerType` is `touch`.'
        ]
      },
      {
        title: 'fill the stars with one formula',
        body: [
          { figure: 'fill' },
          'Each star has a grey outline, and over it the same star in colour, cut off at a certain width. The width comes from one formula. It works for 3, for 3.5 and for 4.26.',
          'The stars themselves are `aria-hidden`. Otherwise a screen reader would read "black star, black star, black star". What has to be said is already said by the label.'
        ]
      },
      {
        title: 'let people take it back',
        body: [
          'A radio button cannot be switched off. Whoever has clicked once can only change the rating, never remove it. Some components remove it on a second click on the same star. Nobody can guess this, and a nervous double click deletes the rating.',
          'A visible button "Remove my rating" is clear. It appears only when there is something to remove, and then it disappears. Exactly here the focus gets lost: the button that was just pressed no longer exists. So the component sets the focus to the first radio button.',
          'If the rating is required, this button is left out. `required` on the radio buttons is enough for the check by the browser.'
        ]
      },
      {
        title: 'build the average as a picture',
        body: [
          { figure: 'two' },
          'Do not use the input with `disabled` for this. An average is not a question that is switched off at the moment. It is a piece of information: one picture, one text, "4.3 of 5 stars", and next to it the number of ratings as normal text.',
          { table: { title: 'What a screen reader gets', head: ['Version', 'Read out, roughly', 'Good?'], rows: [
            ['five icons', '"star, star, star, star, star"', 'no: how many are full?'],
            ['input, disabled', '"4.5 stars, radio button, checked, dimmed"', 'no: sounds like your own rating'],
            ['`role="img"` with a text', '"4.3 of 5 stars, image", then "128 ratings"', 'yes']
          ], note: 'The exact words differ from one screen reader to another.' } }
        ]
      },
      {
        title: 'check colour, size and the visible focus',
        body: [
          { figure: 'contrast' },
          'Symbols that carry meaning need a contrast of 3 to their surroundings. The bright gold reaches 1.78 on white. For many people, a full and an empty star then look the same. Take a dark outline for all stars, and fill it with whatever you like.',
          'The radio button is invisible, so its focus ring is invisible as well. Show it at the label: `.half:has(:focus-visible)`. Try it without a mouse. If you do not know where you are, nobody knows.',
          'And put a text next to it: "3.5 of 5". It helps those who do not count stars, and those who cannot tell the colours apart.'
        ]
      }
    ],
    stepsAfter: ['Magda put the finished component into the page of each candle. Then she filled in the form with the keyboard only, once in English and once with `dir="rtl"` on the page, and looked at what arrives at the server. The stars were the last thing she looked at.',
      'Is there less time in the interview than you thought? Then leave things out in this order: first the button to remove the rating, then the average, then half stars. Never leave out the radio buttons. Five whole stars that everybody can use are a better result than ten halves for the mouse only, and you can still explain how the halves would be added: ten columns instead of five.',
      'If the interviewer insists on five icons with `onClick`, build it, but say what is missing and what it would cost to add. This is also an answer they want to hear: you know the price of the short way.'],
    staffIntro: 'A staff-level answer adds four points: saving without a flood of requests, what an average really says, the interface of the component, and what remains of it in five years.',
    staffPoints: [
      { title: 'Autosave and the arrow keys', body: [
        'Many shops save a rating at once, without a button. With a mouse, this is one request. With the keyboard, each arrow is a choice: in the test, the way from 0.5 to 4 took **8** calls of `onChange`. Each of them would have been a request, and the average would have jumped on the page.',
        'So wait a moment before saving, for example 800 milliseconds after the last change, and send only the last value. And make sure that an old answer cannot overwrite a newer one. Or simply offer a button "Send". In a form with a text field, this is the better solution anyway.'
      ] },
      { title: 'An honest average', body: [
        '5.0 from two people is not better than 4.6 from two thousand. Always show the number, and for sorting use a calculation that takes it into account.',
        'If stars are rounded to halves, 4.26 becomes 4.5, and 4.24 becomes 4. Two candles that are practically the same then look different by half a star. Fill the stars exactly, and write the number next to them.',
        { callout: { kind: 'staff', paras: ['Ask what the stars are for. If the shop only wants to know what to pour again, "Would you buy it again? Yes, no" gives clearer answers. Half stars look exact, but most people use only 1, 4 and 5.'] } }
      ] },
      { title: 'The interface of the component', body: [
        'Controlled with `value` and `onChange`, or free with `defaultValue`, like every input in React. The name and the legend are required. The texts must come from outside, because "stars" has more than two forms in some languages: use `Intl.PluralRules` or your translation library.',
        'One gap of the version here: if the form is reset, the browser sets the radio buttons back, but React does not notice. In the test, 2 was chosen after the reset, and the text still said "4 of 5". Whoever needs `reset` listens to the event of the form, or gives the component a new `key`.'
      ] },
      { title: 'Less JavaScript', body: [
        'With `:has()`, even the preview works in CSS alone: all half stars up to the one under the mouse get a colour. Then the whole input works without React, also while the page is still loading. The component keeps only the text and the button.',
        'For a page with 40 products, this makes a difference: averages need no JavaScript at all and can come from the server as finished HTML.'
      ] }
    ],
    walks: [
      { label: 'StarRating.jsx, as it was tested', lang: 'jsx',
        code: `import { useId, useState } from 'react';

const VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const say = v => (v === 1 ? '1 star' : \`\${v} stars\`);

// How full is star number k? 0 = empty, 1 = full, 0.5 = half
export const fill = (shown, k) => Math.min(1, Math.max(0, shown - (k - 1)));

function Star({ at, amount }) {
  return (
    <span className="star" aria-hidden="true" style={{ '--at': at * 2 - 1 }}>
      <span className="star-full" style={{ inlineSize: \`\${Math.round(amount * 100)}%\` }}>★</span>
    </span>
  );
}

export function StarRating({ legend, name, value, defaultValue = null, onChange, required = false }) {
  const [inner, setInner] = useState(defaultValue);
  const [preview, setPreview] = useState(null);
  const id = useId();
  const current = value === undefined ? inner : value;      // controlled or not
  const shown = preview ?? current ?? 0;

  function choose(next) {
    setInner(next);
    setPreview(null);
    onChange?.(next);
  }

  return (
    <fieldset className="rating">
      <legend>{legend}</legend>
      <div className="stars" onPointerLeave={() => setPreview(null)}>
        {[1, 2, 3, 4, 5].map(k => <Star key={k} at={k} amount={fill(shown, k)} />)}
        {VALUES.map(v => (
          <label
            key={v}
            className="half"
            style={{ '--at': v * 2 }}
            onPointerEnter={e => { if (e.pointerType !== 'touch') setPreview(v); }}
          >
            <input
              type="radio" name={name} value={v} required={required}
              checked={current === v}
              onChange={() => choose(v)}
              id={\`\${id}-\${v}\`}
            />
            <span className="sr-only">{say(v)}</span>
          </label>
        ))}
      </div>
      <p className="rating-text">{shown ? \`\${shown} of 5\` : 'Not rated yet'}</p>
      {current !== null && !required && (
        <button type="button" onClick={() => { choose(null); document.getElementById(\`\${id}-0.5\`).focus(); }}>
          Remove my rating
        </button>
      )}
    </fieldset>
  );
}

export function RatingAverage({ average, count }) {
  const text = average.toFixed(1);
  return (
    <p className="average">
      <span role="img" aria-label={\`\${text} of 5 stars\`}>
        {[1, 2, 3, 4, 5].map(k => <Star key={k} at={k} amount={fill(average, k)} />)}
      </span>
      <span aria-hidden="true"> {text} </span>
      <span>({count} ratings)</span>
    </p>
  );
}`,
        notes: [
          '`current !== null` and not only `current`: with a scale that begins at 0, a rating of 0 would otherwise count as "not rated".',
          'The parent of a controlled component must accept `null`, because the button passes it on.'
        ] },
      { label: 'rating.css: ten columns, two layers', lang: 'css',
        code: `.stars {
  display: grid;
  grid-template-columns: repeat(10, 24px);
  grid-template-rows: 48px;
  inline-size: max-content;
}
.star { grid-row: 1; grid-column: var(--at) / span 2; position: relative; }
.half { grid-row: 1; grid-column: var(--at); cursor: pointer; z-index: 1; }

/* the outline is always there, dark enough for everybody */
.star::before { content: "☆"; font-size: 48px; line-height: 1; color: #6b4a00; }

/* the full star on top, cut off at the width from the formula */
.star-full {
  position: absolute; inset-block: 0; inset-inline-start: 0;
  overflow: hidden; white-space: nowrap;
  font-size: 48px; line-height: 1; color: #b45309;
}

/* hidden for the eyes, there for everybody else */
.half input, .sr-only {
  position: absolute; inline-size: 1px; block-size: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

/* the focus of the invisible button is shown at its label */
.half:has(:focus-visible) { outline: 3px solid #1d4ed8; outline-offset: 2px; border-radius: 4px; }

@media (forced-colors: active) { .star-full { color: Highlight; } }`,
        notes: [
          '`inset-inline-start` instead of `left`: in a page from right to left, the star is filled from the right.',
          'This file was not looked at in a browser for this guide. In a real project, use an SVG star instead of the character: the characters look different on each system, and ★ and ☆ are not always equally wide.'
        ] },
      { label: 'StarRating.test.jsx, all five pass', lang: 'jsx',
        code: `import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { StarRating, RatingAverage, fill } from './StarRating';

afterEach(cleanup);
const star = name => screen.getByRole('radio', { name });
const formValue = () => new FormData(document.querySelector('form')).get('scent');

test('a click on the left half of star 4 gives 3.5, also in the form', async () => {
  const user = userEvent.setup();
  render(<form><StarRating name="scent" legend="Rate the scent" /></form>);
  await user.click(star('3.5 stars'));
  expect(star('3.5 stars').checked).toBe(true);
  expect(formValue()).toBe('3.5');
});

test('looking is not choosing', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<StarRating name="scent" legend="Rate the scent" defaultValue={2} onChange={onChange} />);
  await user.hover(star('4.5 stars').closest('label'));
  expect(screen.queryByText('4.5 of 5')).toBeTruthy();
  expect(star('2 stars').checked).toBe(true);         // still the old choice
  await user.unhover(star('4.5 stars').closest('label'));
  expect(screen.queryByText('2 of 5')).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();
});

test('keyboard: one stop, and the arrows choose', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<><StarRating name="scent" legend="Rate the scent" onChange={onChange} /><button>Send</button></>);
  await user.tab();
  await user.keyboard(' ');
  await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
  expect(star('2 stars').checked).toBe(true);
  expect(onChange).toHaveBeenCalledTimes(4);          // every step is a choice
});

test('remove my rating, and the focus stays in the group', async () => {
  const user = userEvent.setup();
  render(<form><StarRating name="scent" legend="Rate the scent" defaultValue={4} /></form>);
  await user.click(screen.getByRole('button', { name: 'Remove my rating' }));
  expect(formValue()).toBeNull();
  expect(document.activeElement).toBe(star('0.5 stars'));
});

test('the average is one picture with a text, and no input', () => {
  render(<RatingAverage average={4.26} count={128} />);
  expect(screen.getByRole('img', { name: '4.3 of 5 stars' })).toBeTruthy();
  expect(screen.queryAllByRole('radio')).toHaveLength(0);
  expect([1, 2, 3, 4, 5].map(k => fill(4.26, k)).at(-1)).toBeCloseTo(0.26);
});`,
        notes: [
          'These tests are written for Vitest and Testing Library. Here they ran on a small stand-in with the same functions, in jsdom with React 19.3.1, because the libraries were not installed.',
          'They ask the form what it would send. A test that looks for a class such as `star--full` would pass even if the form were empty.'
        ] },
      { label: 'the version that most people write', lang: 'jsx',
        code: `function Stars({ onChange }) {
  const [value, setValue] = useState(0);
  return (
    <div onMouseLeave={() => setValue(value)}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} onMouseEnter={() => setValue(n)} onClick={() => onChange(n)}>
          {n <= value ? '★' : '☆'}
        </span>
      ))}
    </div>
  );
}

// Tab                    goes past it: a span cannot get the focus
// arrow keys             nothing
// screen reader          "black star black star black star white star white star"
// form                   no value
// mouse leaves           the preview stays: setValue(value) changes nothing
// 0 stars                looks like the worst rating, but means "not rated"`,
        notes: [
          'One can repair this with `tabIndex`, `role`, `onKeyDown` and a hidden input. After an hour, one has built a radio group.'
        ] }
    ],
    demos: [
      {
        title: 'Rate "Rain on slate"',
        intro: 'Ten real radio buttons are under these stars. Use the mouse first, then only Tab and the arrow keys. Watch the requests.',
        markup: `<fieldset class="sr-set"><legend>How do you like the scent?</legend><div class="sr-stars"></div><button type="button" class="sr-clear" hidden>Remove my rating</button></fieldset>
          <div class="demo-controls"><label>Saving <select class="sr-save"><option value="now">at once, on each change</option><option value="wait">800 ms after the last change</option></select></label></div>
          <div class="demo-stage"><p>Preview: <strong class="sr-pre"></strong></p><p>Choice, and value in the form: <strong class="sr-val"></strong></p><p>Requests sent: <strong class="sr-req"></strong></p></div><p class="demo-readout sr-read" aria-live="polite"></p>`,
        css: '.sr-set{border:1px solid var(--line);border-radius:10px;padding:10px 14px}.sr-stars{display:grid;grid-template-columns:repeat(10,24px);grid-template-rows:48px;width:max-content}.sr-star{grid-row:1;position:relative;font-size:46px;line-height:48px;text-align:center}.sr-star::before{content:"☆"}.sr-full{position:absolute;top:0;left:0;overflow:hidden;color:#ffc24d}.sr-half{grid-row:1;z-index:1;cursor:pointer;margin:0}.sr-half input,.sr-half span{position:absolute;width:1px;height:1px;min-height:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.sr-half:focus-within{outline:3px solid #7cc4ff;border-radius:4px}:root[data-theme="light"] .sr-full{color:#b45309}:root[data-theme="light"] .sr-half:focus-within{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.sr-stars'), name = 'sr-' + Math.random().toString(36).slice(2, 8); let choice = null, preview = null, requests = 0, timer = 0;
          const fulls = [1, 2, 3, 4, 5].map(k => { const f = G.el('span', { class: 'sr-full' }, '★'), s = G.el('span', { class: 'sr-star', 'aria-hidden': 'true' }, f); s.style.gridColumn = `${k * 2 - 1} / span 2`; box.append(s); return f; });
          const say = t => G.put($('.sr-read'), t);
          function show() {
            const v = preview ?? choice ?? 0; fulls.forEach((f, i) => { f.style.width = Math.min(1, Math.max(0, v - i)) * 100 + '%'; });
            G.put($('.sr-pre'), preview === null ? 'none' : String(preview)); G.put($('.sr-val'), choice === null ? 'none' : String(choice)); G.put($('.sr-req'), String(requests)); $('.sr-clear').hidden = choice === null;
          }
          const send = () => { requests++; show(); say(`Request ${requests}: ${choice === null ? 'remove my rating' : choice + ' stars'}.`); };
          function choose(v) { choice = v; preview = null; clearTimeout(timer); if ($('.sr-save').value === 'now') send(); else { show(); say('Waiting. Another change starts the time again.'); timer = setTimeout(send, 800); } }
          for (let i = 1; i <= 10; i++) {
            const v = i / 2, input = G.el('input', { type: 'radio', name, value: String(v) }), label = G.el('label', { class: 'sr-half' }, input, G.el('span', {}, v === 1 ? '1 star' : v + ' stars')); label.style.gridColumn = String(i); box.append(label);
            input.addEventListener('change', () => choose(v)); label.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { preview = v; show(); } });
          }
          box.addEventListener('pointerleave', () => { preview = null; show(); });
          $('.sr-clear').addEventListener('click', () => { const on = box.querySelector('input:checked'); if (on) on.checked = false; choose(null); box.querySelector('input').focus(); });
          $('.sr-save').addEventListener('change', () => { clearTimeout(timer); requests = 0; show(); say('The counter starts again.'); });
          show(); say('Nothing is chosen yet.');
        },
        read: 'Go with Tab into the group, press the space bar, then the right arrow seven times. How many requests were that? Then change the way of saving and do it again.'
      },
      {
        title: 'What do the stars make of the average?',
        intro: 'Move the average and compare three ways to draw it.',
        markup: `<div class="demo-controls"><label>Average <input type="range" class="av-r" min="0" max="500" value="426"> <output class="av-v"></output></label><label>Number of ratings <input type="range" class="av-n" min="1" max="300" value="128"> <output class="av-nv"></output></label></div>
          <div class="demo-stage"><p>Exact: <span class="av-s av-exact" aria-hidden="true"></span> <span class="av-t"></span></p><p>To half stars: <span class="av-s av-half" aria-hidden="true"></span> <span class="av-ht"></span></p><p>To whole stars: <span class="av-s av-whole" aria-hidden="true"></span> <span class="av-wt"></span></p></div><p class="demo-readout av-read" aria-live="polite"></p>`,
        css: '.av-s{position:relative;display:inline-block;font-size:26px;line-height:1.2;letter-spacing:0;white-space:nowrap;vertical-align:middle}.av-on{position:absolute;left:0;top:0;overflow:hidden;color:#ffc24d}:root[data-theme="light"] .av-on{color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const draw = (sel, v) => { const on = G.el('span', { class: 'av-on' }, '★★★★★'); on.style.width = v / 5 * 100 + '%'; G.put($(sel), ['☆☆☆☆☆', on]); };
          function run() {
            const a = +$('.av-r').value / 100, n = +$('.av-n').value, half = Math.round(a * 2) / 2, whole = Math.round(a);
            draw('.av-exact', a); draw('.av-half', half); draw('.av-whole', whole);
            G.put($('.av-v'), a.toFixed(2)); G.put($('.av-nv'), String(n)); G.put($('.av-t'), a.toFixed(1)); G.put($('.av-ht'), String(half)); G.put($('.av-wt'), String(whole));
            const off = Math.abs(half - a);
            G.put($('.av-read'), `A screen reader should say: "${a.toFixed(1)} of 5 stars", then "${n} rating${n === 1 ? '' : 's'}". ` + (n < 5 ? 'With so few ratings, the number says little.' : off >= .2 ? `Half stars are off by ${off.toFixed(2)} here.` : 'Here, half stars are close to the truth.'));
          }
          for (const s of ['.av-r', '.av-n']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Look for two averages that are nearly the same but differ by half a star in the second row. 4.24 and 4.26 is one pair.'
      }
    ],
    mistakes: [
      { wrong: 'Five `span` elements with `onClick`.', right: 'No focus, no keys, no value in the form. Take radio buttons and put the stars over them.' },
      { wrong: 'One state for hovering and for the rating.', right: 'Two. Otherwise, moving the mouse out changes the rating or leaves a wrong picture.' },
      { wrong: 'The radio buttons get `display: none`.', right: 'Then the keyboard is gone. Hide them only for the eyes.' },
      { wrong: 'A default such as `name = \'rating\'`.', right: 'Two ratings on one page become one group. Let the parent give the name.' },
      { wrong: 'The average is the input with `disabled`.', right: 'It is a picture with a text. Write a second, small component.' },
      { wrong: '0 stars at the beginning.', right: '`null`: not rated. 0 would be a very bad rating.' },
      { wrong: 'Bright gold on white is fine, everybody does it.', right: 'The contrast is 1.78, and 3 is needed. Add a dark outline.' }
    ],
    say: [
      'A star rating is a choice of one value out of ten. So I build it on a radio group: a fieldset with a legend, ten labels with a radio button each, one name. Keyboard, screen reader and form then work from the beginning, and the stars are only the surface.',
      'For half stars, I do not calculate with the mouse position. I lay a grid of ten columns over the five stars, and each label covers half a star. The browser finds the right one. A half should be 24 pixels wide, so a star is 48.',
      'I have two values: the choice, and a preview while the mouse is over it. The stars show the preview or else the choice. The form only ever gets the choice. For touch, I ignore the preview.',
      'The average is a separate component: one picture with the text 4.3 of 5 stars, and the number of ratings next to it. I also think of a button to remove the rating, of the contrast of the stars, and that each arrow key is a change. So I would not save at once, but wait a moment.'
    ],
    follow: [
      ['Why not a slider, `input type="range"`?', 'It would be possible: one input, a step of 0.5, arrow keys included. But a slider always has a value, so "not rated" is hard to express, and it is read as a number and not as "3.5 stars". It is good for long scales. For ten named values, radio buttons fit better.'],
      ['How would you do it without JavaScript?', 'The radio buttons already work. The colour up to the chosen star comes from CSS with `:has()`, for example "all halves before the one that is checked". The preview works the same way with `:hover`. Only the text next to it and the button to remove need a script.'],
      ['Does it work from right to left?', 'Yes, because nothing calculates with left and right. The grid turns round with `dir="rtl"`, so the first star is on the right, and its first half as well. For the filled part, I use `inset-inline-start` instead of `left`. The arrow keys are turned round by the browser. I would still look at it once in a real browser.'],
      ['How do you save it at once and still correctly?', 'I show the new value immediately, wait about 800 milliseconds after the last change, and send only the last one. If a request is still under way, I cancel it with `AbortController`. If saving fails, I go back to the last saved value and say so in a line of text. Then nobody believes that their rating has arrived when it has not.'],
      ['What do you test?', 'Four things through roles: a click on half a star gives the right value in the form, hovering changes nothing in the form, the arrow keys choose, and after removing the focus is not lost. And one for the average. What it looks like is checked by a screenshot in a real browser, because jsdom does not know any layout.']
    ],
    quiz: [
      ['Which element is behind a star rating?', 'A radio group: a `fieldset` with a `legend` and radio buttons with one name.'],
      ['How do you get half stars without calculating?', 'Two labels over each star, one for each half.'],
      ['The mouse is over 2, the choice is 4. What does the form send?', '4. The preview is only for the eyes.'],
      ['How full is star 5 at an average of 4.26?', '26 per cent: 4.26 - 4.'],
      ['Two ratings with the same name. What happens?', 'The browser sees one group and sends only one value.'],
      ['Why is there a button to remove the rating?', 'A radio button cannot be switched off by a click.'],
      ['From 0.5 to 4 with the arrow keys: how many changes?', '8, with the first choice. So do not send a request for each one.']
    ],
    takeaways: [
      'Radio buttons do the work, stars do the looks.',
      'A label covers half a star. No calculating with the mouse.',
      'Preview and choice are two values. Only the choice is sent.',
      'One formula fills all stars, also for averages.',
      'The name comes from the parent, without a default.',
      '`null` means not rated. 0 is a rating.',
      'An average is a picture with a text, never a disabled input.',
      'Check target size, contrast and the visible focus.'
    ],
    related: ['toggle-switch', 'accessible-modal-dialog-element', 'nested-checkbox-tree', 'keyboard-navigation-focus', 'debounce'],
    staff: [
      'Wait before saving: every arrow key is a change.',
      'Always show how many people have rated.',
      'Take the texts from outside, with the right plural forms.',
      'Send averages as finished HTML, without JavaScript.'
    ],
    sources: [
      ['WAI: Radio Group Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/'],
      ['WCAG 2.2: Target Size (Minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
      ['WCAG 2.2: Non-text Contrast', 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html'],
      ['MDN: fieldset', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset'],
      ['MDN: input type radio', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio'],
      ['MDN: PointerEvent.pointerType', 'https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType'],
      ['React: input', 'https://react.dev/reference/react-dom/components/input']
    ],
    portal: {
      good: [
        'A star rating is a radio group: `fieldset`, `legend`, ten visually hidden radios with one required `name`. Lay two labels over each star (24 px each) instead of computing the half from `clientX`. Stars show `preview ?? value ?? 0`, the form only gets `value`.',
        'Fill per star: `min(1, max(0, shown - (k - 1)))`. Averages are a separate `role="img"` with "4.3 of 5 stars". `null` is not rated. Every arrow key fires a change, so debounce autosave.'
      ],
      code: { lang: 'jsx', tags: ['react', 'forms', 'accessibility', 'machine coding'], src: "const shown = preview ?? value ?? 0;\n<fieldset>\n  <legend>{legend}</legend>\n  <div className=\"stars\" onPointerLeave={() => setPreview(null)}>\n    {[1, 2, 3, 4, 5].map(k => <Star key={k} amount={fill(shown, k)} />)}\n    {VALUES.map(v => (\n      <label key={v} onPointerEnter={() => setPreview(v)}>\n        <input type=\"radio\" name={name} value={v} checked={value === v} onChange={() => choose(v)} />\n        <span className=\"sr-only\">{v} stars</span>\n      </label>\n    ))}\n  </div>\n</fieldset>" }
    }
  });
})();
