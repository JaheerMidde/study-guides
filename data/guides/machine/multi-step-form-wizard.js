(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A row of steps. The one with the number `at` is the current one.
  const path = (y, names, at, bad) => names.map((n, i) => B(12 + i * 140, y, 126, 38, i === at ? (bad ? 'f-red' : 'f-green') : 'f-grey', [n, i === at ? 'd-bold' : 'd-text'])).join('');
  // One stepper frame: event, path, data, address, focus.
  const fr = (what, names, at, data, url, focus, bad) => `${T(12, 22, what, 'd-warn')}${path(38, names, at, bad)}${T(12, 106, 'data: ' + data, M)}${T(12, 132, 'address: ' + url, M)}${T(12, 158, 'focus: ' + focus, 'd-dim')}`;
  const three = ['About you', 'Your home', 'Check'], four = ['About you', 'Your home', 'Your cats', 'Check'];

  registerGuide('multi-step-form-wizard', {
    schema: 2,
    id: 'multi-step-form-wizard', track: 'machine', order: 19, level: 'Medium',
    title: 'Multi-step Form Wizard',
    concepts: ['react', 'forms', 'validation', 'state management', 'accessibility', 'machine coding'],
    build: {
      time: '50 min',
      needs: [
        'Each step is checked before the next',
        'Going back keeps the answers',
        'Progress is visible',
        'Errors move the focus'
      ]
    },
    verified: '2026-12-25',
    goal: 'A rescue centre gives retired racing greyhounds a new home. Wilma fills in the form, comes to the third page, wants to correct her address and presses the Back button of the browser. The whole form is gone. By the end of this guide you will be able to build a form in steps in 50 minutes: with one place for all answers, a check for each step, a Back that loses nothing, errors that people find, and exactly one application in the end.',
    question: ['Multi-step form wizard.'],
    ask: [
      'Build a form in **steps**: about you, your home, check and send.',
      'Where do the **answers** live while the steps come and go?',
      'What does **Next** check, and what does **Back** check?',
      'What happens on a **reload**, with the **Back button of the browser**, and when somebody presses Send twice?'
    ],
    plain: 'A long form is cut into short pages. You answer a few questions, press Next, and at the end you see everything once more before you send it. You can always go back, and nothing is lost.',
    expects: [
      'That all answers are in **one** object above the steps.',
      'That steps are **data**: a list with questions and checks, and not a chain of `if`.',
      'That Next checks this step only, and Back checks nothing.',
      'That errors are listed at the top, with links, and that the **focus** goes there.',
      'That the step is in the **address**, and that nobody can jump over an unfinished step.',
      'That a double click, a lost network and an old answer do not lead to wrong data.'
    ],
    words: [
      ['Wizard', 'A form that shows its questions in steps.'],
      ['Step', 'A small group of questions that belong together.'],
      ['Draft', 'All answers so far, before the form is sent.'],
      ['Derived value', 'Something that you compute from the state and do not store.'],
      ['Validation', 'To check whether an answer is there and makes sense.'],
      ['Error summary', 'A box at the top of the step that lists all mistakes with links to the fields.'],
      ['`pushState`', 'A browser function that changes the address and adds an entry to the history, without loading a page.'],
      ['`popstate`', 'The event when somebody goes back or forward in the history.'],
      ['`sessionStorage`', 'A small store in the browser that lives as long as the tab.'],
      ['Idempotency key', 'A random name for one application. If it arrives twice, the server knows that it is the same one.'],
      ['`aria-current="step"`', 'Marks the current step in a list of steps for a screen reader.'],
      ['`fieldset`', 'An HTML element for a group of fields, with a `legend` as its name.'],
      ['`noValidate`', 'Tells the browser not to show its own error bubbles.'],
      ['Conditional question', 'A question that is asked only after a certain answer.']
    ],
    prereqs: [
      ['html-forms', 'labels, the submit event, and what Enter does'],
      ['refactor-form-usereducer', 'many fields in one object'],
      ['keyboard-navigation-focus', 'moving the focus on purpose']
    ],
    analogy: {
      title: 'the folder at the counter',
      paras: [
        'Wilma sits at the counter of the rescue centre. The person behind it, Emre, has **one folder** with her name on it. First sheet: name and address. Emre reads it: "The street is missing." Wilma adds it, and Emre lays the second sheet on the table. Has she a garden? Then there is a question about the fence. No garden? Then the question about the fence is **crossed out**, and nobody asks for it later.',
        'If Wilma wants to see the first sheet again, Emre just turns the page. Emre does not say: "First finish this one." At the end they read the folder together, and only then Emre puts it into the box for the post, **once**. A bad counter has no folder. Each sheet lies on another table, and whoever goes back finds the table empty.'
      ]
    },
    figures: [
      {
        id: 'folder', viewBox: '0 0 720 222', title: 'One folder, and everything else is worked out',
        desc: 'On the left two stored things: the draft with all answers and its key, saved in sessionStorage, and the wanted step in the address. From both, four things are worked out: the list of steps, the step to show, the mistakes in it, and the answers to send.',
        caption: '**Two** things are stored. Steps, mistakes and the parcel for the server are computed.',
        svg: `${B(12, 24, 250, 74, 'f-green', ['draft: key + data', 'd-mono d-bold'], ['saved in sessionStorage', S])}${B(12, 124, 250, 74, 'f-blue', ['?step=home', 'd-mono d-bold'], ['saved in the address', S])}
          ${[['stepsFor(data)', 'which steps are there?'], ['stepToShow(data, wanted)', 'which one may be shown?'], ['errorsIn(step, data)', 'what is wrong here?'], ['answersOf(data)', 'what is sent?']].map(([f, s], i) => `${A(`M264 ${i === 1 ? 84 : 62 + i * 8} L380 ${28 + i * 54}`)}${B(384, 6 + i * 54, 324, 46, 'f-grey', [f, M], [s, S])}`).join('')}${A('M264 158 L380 92', '-good')}`
      },
      {
        id: 'gate', viewBox: '0 0 720 184', title: 'The first unfinished step is the end of the road',
        desc: 'Three steps: About you is finished, Your home has a mistake, Check is not started. The address asks for the step review. The function goes to the first step with a mistake and stops there, so Your home is shown.',
        caption: 'The address may **ask** for any step. The answers decide how far you may go.',
        svg: `${B(12, 60, 190, 60, 'f-green', ['About you', 'd-bold'], ['no mistakes', S])}${A('M204 90 H262')}${B(266, 60, 190, 60, 'f-yellow', ['Your home', 'd-bold'], ['the fence is missing', S])}${A('M458 90 H484', '-bad')}${B(524, 60, 184, 60, 'f-grey', 'Check and send', ['not reached', S])}
          ${T(616, 24, '?step=review', 'd-mono d-mid')}${A('M560 30 C500 34 420 36 384 56')}${T(361, 150, 'this one is shown', 'd-warn d-mid')}${T(616, 150, 'closed for now', S + ' d-mid')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 214', title: 'Where does the focus go?',
        desc: 'After pressing Next there are two ways. No mistakes: the next step appears, and the focus goes to its heading. Mistakes: the same step stays, a summary appears at the top, the focus goes to the summary, and each link in it leads to a field. Back always leads to the heading of the step before.',
        caption: 'A new step: to its **heading**. Mistakes: to the **summary**, and from there by link to the field.',
        svg: `${B(12, 72, 110, 50, 'f-blue', ['Next', 'd-bold'])}${A('M124 88 L186 46', '-good')}${A('M124 108 L186 150', '-bad')}
          ${B(190, 18, 220, 56, 'f-green', ['no mistakes', 'd-bold'], ['the next step appears', S])}${A('M412 46 H446')}${B(450, 18, 258, 56, 'f-grey', ['Step 2 of 3: Your home', 'd-bold'], ['focus on this heading', S])}
          ${B(190, 122, 220, 56, 'f-red', ['two mistakes', 'd-bold'], ['the step stays', S])}${A('M412 150 H446')}${B(450, 112, 258, 76, 'f-grey', ['Please correct 2 answers', 'd-bold'], ['focus on this box', S], ['each line is a link to a field', S])}`
      },
      {
        id: 'ghost', viewBox: '0 0 720 226', title: 'The answer to a question that is gone',
        desc: 'Wilma first says that she has a garden and writes a fence of 90 centimetres. Then she corrects the answer: no garden. The question about the fence disappears, but the 90 is still in the draft. The naive way sends the whole draft with fence 90. Our way sends only answers to questions that are asked now.',
        caption: 'Keep the old answer in the **draft**, but never put it into the **parcel**.',
        svg: `${B(12, 20, 300, 60, 'f-grey', ['garden: yes, fence: 90', M], ['first answers', S])}${A('M162 82 V110')}${T(174, 102, 'there is no garden after all', S)}${B(12, 114, 300, 60, 'f-yellow', ['garden: no, fence: 90', M], ['the question about the fence is gone', S])}
          ${A('M314 130 L396 66', '-bad')}${A('M314 158 L396 168', '-good')}${B(400, 26, 308, 60, 'f-red', ['garden: no, fence: 90', M], ['sends the draft: refused, fence too low', S])}${B(400, 136, 308, 60, 'f-green', ['garden: no', M], ['sends only what is asked now', S])}`
      },
      {
        id: 'once', viewBox: '0 0 720 232', title: 'One application, although it is sent twice',
        desc: 'Time runs down. The page sends the application with the key 7f3a. The server saves it, but the answer is lost on the way. The page says: please send again. Wilma presses Send again, with the same key. The server finds the key, saves nothing new and says yes.',
        caption: 'The page cannot know whether a lost request **arrived**. The key lets the server decide.',
        svg: `${B(12, 6, 150, 34, 'f-blue', ['the page', 'd-bold'])}${B(558, 6, 150, 34, 'f-blue', ['the server', 'd-bold'])}${L('M87 40 V226')}${L('M633 40 V226')}
          ${T(360, 58, 'application, key 7f3a', 'd-mid')}${A('M91 66 H629')}${T(620, 92, 'saved', 'd-good d-end')}${A('M629 104 H352', '-bad')}${T(340, 110, 'the answer is lost', 'd-bad d-end')}
          ${T(100, 140, 'Send again', 'd-warn')}${T(360, 160, 'application, key 7f3a', 'd-mid')}${A('M91 168 H629')}${T(620, 192, 'known: nothing new', 'd-good d-end')}${A('M629 210 H91', '-good')}${T(360, 204, 'yes', 'd-mid')}`
      }
    ],
    steppers: [{
      id: 'wilma', viewBox: '0 0 720 170', title: 'Wilma applies for a greyhound',
      desc: 'Seven frames with the steps, the data, the address and the focus. Wilma forgets her email, corrects it, reaches the second step, says that a cat lives with her and so a step is added, goes on, uses the Back button of the browser, corrects the answer, and arrives at the last step.',
      svg: `<g class="step-frame" data-caption="Step 1: Wilma writes only her name and presses Next. The step stays, and the summary with one mistake gets the focus.">${fr('presses Next without an email', three, 0, "name 'Wilma'", '?step=you', 'the summary: Please correct one answer', true)}</g>
        <g class="step-frame" data-caption="Step 2: the email is there. Enter sends the form of this step, and Next has nothing to complain about.">${fr('writes the email, presses Enter', three, 1, "name 'Wilma', email 'wilma@…'", '?step=home', 'the heading of step 2')}</g>
        <g class="step-frame" data-caption="Step 3: no garden, but a cat. At this moment the list has four steps. Nobody stored that; it is computed from the answer.">${fr('garden: no, cat: yes', four, 1, "…, garden 'no', cat 'yes'", '?step=home', 'the answer yes')}</g>
        <g class="step-frame" data-caption="Step 4: Next leads to the new step.">${fr('presses Next', four, 2, "…, garden 'no', cat 'yes'", '?step=cats', 'the heading of step 3')}</g>
        <g class="step-frame" data-caption="Step 5: the Back button of the browser. The address changes, and the page follows it. Nothing is checked, and nothing is lost.">${fr('the Back button of the browser', four, 1, "…, garden 'no', cat 'yes'", '?step=home', 'the heading of step 2')}</g>
        <g class="step-frame" data-caption="Step 6: the cat belongs to the neighbour. The answer is corrected to no, and the step about cats is gone again.">${fr('cat: no', three, 1, "…, garden 'no', cat 'no'", '?step=home', 'the answer no')}</g>
        <g class="step-frame" data-caption="Step 7: everything is finished, and the last step shows all answers. Now Send makes one parcel of them.">${fr('presses Next', three, 2, "…, garden 'no', cat 'no'", '?step=review', 'the heading of step 3')}</g>`
    }],
    bigPicture: [
      'The form has three steps: "About you", "Your home" and "Check and send". If a cat lives in the house, there is a fourth one, because not every greyhound gets on with cats.',
      { figure: 'folder' },
      'The first idea of many people is a component for each step, with its own `useState`. It works until somebody goes back. Then the component of the step is gone, and its state with it. So the answers live **above** the steps, in one object.',
      'The second idea is a number, `step = 2`. That works too, until a step comes and goes. We store the **name** of the wanted step, and we store it where a page has always kept its place: in the address.',
      'Everything else is computed. This is less code, and it cannot contradict itself.'
    ],
    stepsIntro: [
      'A plan for 50 minutes: questions (4), steps as data (10), the fields (8), Next with errors and focus (12), the address and the saved draft (8), the last step and sending (8).'
    ],
    steps: [
      {
        title: 'ask whether it needs steps',
        body: [
          'Seven questions fit on one page. Say so. Steps make sense when the form is long, when later questions depend on earlier ones, or when people need to look something up in between.',
          'Then ask: may somebody jump to a step? (Back always, forward only up to the first unfinished one.) Should a half-finished form survive a reload? (Yes, in this tab.) Is there something secret in it? (No. A card number would never be saved.) What does the server answer when it refuses something? (The name of the field and a sentence.)'
        ]
      },
      {
        title: 'write the steps as a list',
        body: [
          'A step has a name, a title, and a function that says **which questions it asks** with the answers so far. "Your home" asks about the fence only if there is a garden. "Your cats" has a condition for the whole step.',
          'From this list come four small functions, and they are the heart of the task:',
          { table: { title: 'Four questions to the same data', head: ['Function', 'Answers', 'Used by'], rows: [['`stepsFor(data)`', 'Which steps are there now?', 'the progress list'], ['`errorsIn(step, data)`', 'What is wrong in this step?', 'Next, and the gate'], ['`stepToShow(data, wanted)`', 'Which step may be shown?', 'the page'], ['`answersOf(data)`', 'What is sent?', 'Send']], note: 'None of them needs React. Five minutes of tests cover the hard rules.' } },
          { figure: 'gate' },
          '`stepToShow` is a gate. It looks for the first step with a mistake, and nobody gets behind it. A link with `?step=review` in a new tab leads to the first question and not to an empty overview.'
        ]
      },
      {
        title: 'draw one question, not twenty fields',
        body: [
          'All questions look the same: a label, perhaps an error, a field. So there is one component, and the list says what is special about each question.',
          'For a choice between yes and no, use radio buttons in a `fieldset`. Its `legend` is the question. Without it, a screen reader says "yes, radio button" and nobody knows what was asked.',
          'Give each field the right `autoComplete`, such as `name` and `email`. Then the browser offers the values, and Wilma does not type them. WCAG 2.2 has a rule in the same spirit, 3.3.7: do not ask for the same thing twice in one process.',
          'Our fields are controlled, and each letter goes into the draft. For seven questions this is fast enough. The gain: a half-finished step is saved as well, whichever way Wilma leaves it.'
        ]
      },
      {
        title: 'let Next check, and take people to the mistake',
        body: [
          'Next is the **submit** button of a real `form`. So Enter works in each text field, without a line of code. Set `noValidate`, because the bubbles of the browser show only one mistake at a time and look different everywhere.',
          { figure: 'focus' },
          'If there are mistakes, the step stays, and a box at the top lists them. The focus goes to this box. Each line is a link that puts the cursor into the field. The same sentence stands at the field. The design system of the British government describes this pattern in detail, and says to show the box **even for one mistake**.',
          'If all is well, the next step appears, and the focus goes to its **heading**. Otherwise the focus stays on a Next button that has moved, and a person with a screen reader does not notice that the page has changed.',
          'Two traps: do not move the focus when the page is opened for the first time. And remember with the errors **for which step** they are. Otherwise the mistakes of step two appear on step one after the Back button of the browser.',
          'Write each message as an instruction: "Write an email address such as ana@mail.example" and not "Invalid input".'
        ]
      },
      {
        title: 'put the step into the address and the draft into the tab',
        body: [
          { stepper: 'wilma' },
          'With `pushState`, each Next becomes an entry in the history. Then the Back button of the browser does what everybody expects. `pushState` itself fires no event, so tell your own listeners; for back and forward the browser sends `popstate`.',
          'If the gate shows another step than the address wants, correct the address with `replaceState`. This does not add an entry, so nobody is caught in a circle.',
          'The answers do **not** belong into the address. They would stand in the history, in logs, and in every link that Wilma sends to a friend. Save them in `sessionStorage`. It survives a reload and ends with the tab, which is right for a shared computer.',
          'Reading can fail: storage may be forbidden or damaged, or the form has changed since yesterday. So read inside `try`, put the saved answers over the empty ones, and give the store a number in its name.'
        ]
      },
      {
        title: 'show everything once more and send it once',
        body: [
          'The last step lists all questions with the answers and a "Change" button for each part. It is the cheapest protection against mistakes, and for legal or money matters WCAG 3.3.4 asks for something of this kind.',
          { figure: 'ghost' },
          'Now the quiet bug of most wizards. Wilma had written a fence of 90 centimetres and then said that there is no garden. The 90 is still in the draft, and that is good: if she changes her mind again, it is there. But it must **not be sent**. `answersOf` collects only answers to questions that are asked now.',
          { figure: 'once' },
          'Against double clicks a **ref** helps, because it changes at once. A state changes only with the next render. Against the lost answer only a key helps: a random name that belongs to the draft and stays the same for each try.',
          'If the server refuses an answer, its reply names the field. Go to the step that asks for it and show the reason in the same box as all other mistakes.'
        ]
      },
      {
        title: 'show the progress, and be honest',
        body: [
          'A numbered list with the titles of the steps is enough. The current one has `aria-current="step"`, and the heading says "Step 2 of 3: Your home". Do not show the progress with colour alone.',
          'When Wilma says that a cat lives with her, "2 of 3" becomes "2 of 4". This is honest, but nobody likes it on step seven. So ask the questions that add steps **early**.',
          'If there are many branches, leave the total out and show only the titles of finished steps. A percentage that goes backwards is worse than none.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What each action does' },
      { table: { title: 'The rules on one page', head: ['Action', 'Checks', 'Address', 'Focus'], rows: [['Next', 'this step', 'new entry', 'next heading, or the summary'], ['Back, Change', 'nothing', 'new entry', 'heading of that step'], ['browser Back', 'nothing', 'one entry back', 'heading of that step'], ['reload', 'the gate', 'stays', 'nothing is moved'], ['strange link', 'the gate', 'is corrected', 'nothing is moved'], ['Send', 'this step, then the server', 'stays, or back to a mistake', 'the thanks are read out, or the summary']], note: 'In all six rows the answers stay. Only a successful Send throws the draft away.' } }
    ],
    staffIntro: 'A senior answer adds four things: shared rules with the server, forms that are finished on another day, measuring where people give up, and the question of a library.',
    staffPoints: [
      { title: 'One set of rules for page and server', body: [
        'The server must check everything again, because anybody can send it a request without your page. If both sides use the same schema, for example written with Zod, a rule changes in one place. The server also has rules that the page cannot know: "This address has already sent a form."',
        { callout: { kind: 'staff', paras: ['The gate is a help for people, not a protection. Whoever changes the JavaScript can call `send` directly. All rules that matter live on the server.'] } }
      ] },
      { title: 'Finished next week, on another device', body: [
        'For a long form, save the draft on the server after each Next, under an address that only this person gets. Then two devices can write to the same draft. Send a version number with each save, and let the server refuse an old one. Say when unfinished drafts are deleted, because they are personal data.'
      ] },
      { title: 'Find the step where people leave', body: [
        'Send one small event for each step that is reached, and one for each error message that is shown, without the answers themselves. Often a single question loses most of the people. In many forms the best improvement is to delete a question.'
      ] },
      { title: 'When the list is not enough', body: [
        'A list with conditions is fine while each step has **one** next step that follows from the answers. If there are loops, such as "add another dog", or parts in parallel, write the transitions down as a state machine.',
        'A form library helps with hundreds of fields, because not every letter renders everything. But it does not take over the parts of this guide: the gate, the address, the old answers and the key.'
      ] }
    ],
    walks: [
      { label: 'steps.js: questions, steps and the gate', lang: 'js',
        code: `// steps.js: the questions, the steps and the way through them (no React here)
export const EMPTY = { name: '', email: '', garden: '', fence: '', cat: '', cats: '' };
const yesNo = ['yes', 'no'];

export const QUESTIONS = {
  name: { label: 'Your name', autoComplete: 'name' },
  email: { label: 'Your email address', type: 'email', autoComplete: 'email' },
  garden: { label: 'Do you have a garden?', options: yesNo },
  fence: { label: 'How high is the fence, in centimetres?', inputMode: 'numeric' },
  cat: { label: 'Does a cat live with you?', options: yesNo },
  cats: { label: 'Tell us about your cats' }
};

// One check for each question: a message, or nothing
const CHECKS = {
  name: text => !text.trim() && 'Write your name',
  email: text => !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(text.trim()) && 'Write an email address such as ana@mail.example',
  garden: text => !text && 'Say whether you have a garden',
  fence: text => !(Number(text) >= 150) && 'The fence must be a number, at least 150',
  cat: text => !text && 'Say whether a cat lives with you',
  cats: text => !text.trim() && 'Write one sentence about your cats'
};

const STEPS = [
  { id: 'you', title: 'About you', asks: () => ['name', 'email'] },
  { id: 'home', title: 'Your home', asks: data => (data.garden === 'yes' ? ['garden', 'fence', 'cat'] : ['garden', 'cat']) },
  { id: 'cats', title: 'Your cats', asks: () => ['cats'], when: data => data.cat === 'yes' },
  { id: 'review', title: 'Check and send', asks: () => [] }
];

export const stepsFor = data => STEPS.filter(step => !step.when || step.when(data));

// [['email', 'Write an email …'], …] in the order of the page
export const errorsIn = (step, data) =>
  step.asks(data).map(name => [name, CHECKS[name](data[name])]).filter(([, message]) => message);

// Nobody gets past an unfinished step, whatever the address of the page says
export function stepToShow(data, wanted) {
  const steps = stepsFor(data);
  const open = steps.findIndex(step => errorsIn(step, data).length > 0);
  const last = open === -1 ? steps.length - 1 : open;
  const at = Math.max(0, steps.findIndex(step => step.id === wanted));
  return steps[Math.min(at, last)];
}

// Only the answers to questions that were really asked
export const answersOf = data =>
  Object.fromEntries(stepsFor(data).flatMap(step => step.asks(data)).map(name => [name, data[name].trim()]));`,
        notes: [
          'The checks return a message or `false`. `errorsIn` keeps only those with a message, in the order in which the questions stand on the page.',
          '`!(Number(text) >= 150)` also catches "high", because `Number(\'high\')` is `NaN`, and every comparison with it is false.',
          'The last step asks nothing, so it never has mistakes. If all others are finished, `open` is -1, and the gate is open.'
        ] },
      { label: 'browser.js: the tab and the address', lang: 'js',
        code: `// browser.js: the draft in sessionStorage, the step in the address
import { useSyncExternalStore } from 'react';
import { EMPTY } from './steps.js';

const PLACE = 'greyhound-form-1';                 // a new number when the questions change

export function loadDraft() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PLACE));
    if (saved?.key) return { key: saved.key, data: { ...EMPTY, ...saved.data } };
  } catch { /* no storage, or damaged: begin again */ }
  return { key: crypto.randomUUID(), data: EMPTY };
}
export function saveDraft(draft) {
  try { sessionStorage.setItem(PLACE, JSON.stringify(draft)); } catch { /* full or forbidden */ }
}
export function dropDraft() {
  try { sessionStorage.removeItem(PLACE); } catch { /* nothing to do */ }
}

const listeners = new Set();
const tellAll = () => listeners.forEach(tell => tell());
function watch(tell) {
  listeners.add(tell);
  addEventListener('popstate', tell);             // the Back button of the browser
  return () => { listeners.delete(tell); removeEventListener('popstate', tell); };
}
const read = () => new URLSearchParams(location.search).get('step') ?? '';

export const useStepInUrl = () => useSyncExternalStore(watch, read, () => '');

export function goTo(id, replace = false) {
  history[replace ? 'replaceState' : 'pushState'](null, '', \`?step=\${id}\`);
  tellAll();                                      // pushState itself sends no event
}`,
        notes: [
          '`{ ...EMPTY, ...saved.data }` helps when a new question was added after the draft was saved: it starts empty and not as `undefined`.',
          '`useSyncExternalStore` reads the address and draws again when somebody tells it. The set `listeners` is for our own `goTo`, and `popstate` for the browser.',
          'In a framework with a router, use its functions for the address instead of this half of the file.'
        ] },
      { label: 'Question.jsx: label, error, field', lang: 'jsx',
        code: `// Question.jsx: one question, as text or as a choice, with its error
import { QUESTIONS } from './steps.js';

export function Question({ name, value, error, onAnswer }) {
  const { label, options, ...input } = QUESTIONS[name];
  const wrong = { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? \`\${name}-error\` : undefined };
  const message = error && <p id={\`\${name}-error\`} className="error">{error}</p>;
  const answer = e => onAnswer(name, e.target.value);

  if (!options) {
    return (
      <div className="question">
        <label htmlFor={name}>{label}</label>
        {message}
        <input id={name} name={name} type="text" {...input} {...wrong} value={value} onChange={answer} />
      </div>
    );
  }
  return (
    <fieldset className="question" aria-describedby={wrong['aria-describedby']}>
      <legend>{label}</legend>
      {message}
      {options.map((option, i) => (
        <label key={option}>
          <input type="radio" id={i === 0 ? name : undefined} name={name} value={option}
            checked={value === option} onChange={answer} />
          {option}
        </label>
      ))}
    </fieldset>
  );
}`,
        notes: [
          '`...input` passes what is special about a question: its `type`, `inputMode` or `autoComplete`.',
          'The first radio button gets the name of the question as its `id`. So a link in the summary works for a choice as well.'
        ] },
      { label: 'Wizard.jsx: one form for all steps', lang: 'jsx',
        code: `// Wizard.jsx: one form, one step at a time
import { useEffect, useRef, useState } from 'react';
import { dropDraft, goTo, loadDraft, saveDraft, useStepInUrl } from './browser.js';
import { Question } from './Question.jsx';
import { answersOf, errorsIn, QUESTIONS, stepsFor, stepToShow } from './steps.js';

export function Wizard({ send }) {
  const [draft, setDraft] = useState(loadDraft);  // { key, data }
  const [errors, setErrors] = useState({ step: '', list: [] });
  const [state, setState] = useState('open');     // 'open', 'sending', 'failed' or 'sent'
  const { data, key } = draft;
  const wanted = useStepInUrl();
  const steps = stepsFor(data);
  const step = stepToShow(data, wanted);
  const at = steps.findIndex(s => s.id === step.id);
  const shown = errors.step === step.id ? errors.list : [];
  const heading = useRef(null);
  const summary = useRef(null);
  const focused = useRef(step.id);
  const busy = useRef(false);

  useEffect(() => saveDraft(draft), [draft]);
  useEffect(() => {
    if (wanted !== step.id) goTo(step.id, true);  // the address must not promise another step
  }, [wanted, step.id]);
  useEffect(() => {
    if (focused.current === step.id) return;      // not when the page opens
    focused.current = step.id;
    heading.current.focus();
  }, [step.id]);
  useEffect(() => {
    if (errors.list.length) summary.current?.focus();
  }, [errors]);

  const answer = (name, value) => setDraft(old => ({ ...old, data: { ...old.data, [name]: value } }));

  async function onSubmit(e) {
    e.preventDefault();
    const list = errorsIn(step, data);
    setErrors({ step: step.id, list });
    if (list.length) return;
    if (at < steps.length - 1) { goTo(steps[at + 1].id); return; }

    if (busy.current) return;
    busy.current = true;
    setState('sending');
    try {
      const reply = await send(answersOf(data), key);
      if (reply.errors) {                         // the server knows more than this page
        const names = Object.keys(reply.errors);
        const back = steps.find(s => s.asks(data).includes(names[0]));
        setErrors({ step: back.id, list: Object.entries(reply.errors).filter(([name]) => back.asks(data).includes(name)) });
        setState('open');
        goTo(back.id);
      } else {
        dropDraft();
        setState('sent');
      }
    } catch {
      setState('failed');                         // the draft and its key stay
    } finally {
      busy.current = false;
    }
  }

  if (state === 'sent') return <p role="status">Thank you, {data.name}. We will write to {data.email}.</p>;

  return (
    <form onSubmit={onSubmit} noValidate>
      <ol className="progress">
        {steps.map(s => <li key={s.id} aria-current={s.id === step.id ? 'step' : undefined}>{s.title}</li>)}
      </ol>
      <h2 ref={heading} tabIndex={-1}>Step {at + 1} of {steps.length}: {step.title}</h2>

      {shown.length > 0 && (
        <div ref={summary} tabIndex={-1} role="group" aria-labelledby="summary-title" className="summary">
          <h3 id="summary-title">Please correct {shown.length === 1 ? 'one answer' : \`\${shown.length} answers\`}</h3>
          <ul>
            {shown.map(([name, message]) => (
              <li key={name}>
                <a href={\`#\${name}\`} onClick={e => { e.preventDefault(); document.getElementById(name).focus(); }}>{message}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step.asks(data).map(name => (
        <Question key={name} name={name} value={data[name]} onAnswer={answer}
          error={shown.find(([wrong]) => wrong === name)?.[1]} />
      ))}

      {step.id === 'review' && steps.slice(0, -1).map(s => (
        <section key={s.id}>
          <h3>{s.title}</h3>
          <dl>{s.asks(data).map(name => <div key={name}><dt>{QUESTIONS[name].label}</dt><dd>{data[name]}</dd></div>)}</dl>
          <button type="button" onClick={() => goTo(s.id)}>Change: {s.title}</button>
        </section>
      ))}

      <p role="status">{state === 'sending' ? 'Sending…' : state === 'failed' ? 'That did not work. Your answers are still here. Please send again.' : ''}</p>
      {at > 0 && <button type="button" onClick={() => goTo(steps[at - 1].id)}>Back</button>}
      <button type="submit" aria-disabled={state === 'sending'}>{step.id === 'review' ? 'Send' : 'Next'}</button>
    </form>
  );
}`,
        notes: [
          '`steps`, `step`, `at` and `shown` are computed with each render. There is no setter for them, so nobody can forget to call it.',
          '`focused` remembers the last step that had the focus. This also works in Strict Mode, where React runs effects twice during development.',
          'The effect for the summary stands **after** the one for the heading. If the server sends Wilma back to step one, both run, and the summary wins.',
          'After a failure the draft and the key stay. Only a clear yes from the server deletes them.'
        ] },
      { label: 'wizard.test.jsx: forward, back, reload, twice', lang: 'jsx',
        code: `// wizard.test.jsx
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { beforeEach, expect, test, vi } from 'vitest';
import { answersOf, EMPTY, stepsFor, stepToShow } from './steps.js';
import { Wizard } from './Wizard.jsx';

const good = { ...EMPTY, name: 'Wilma', email: 'wilma@mail.example', garden: 'yes', fence: '180', cat: 'no' };
const start = (send = async () => ({ ok: true })) => ({ user: userEvent.setup(), ...render(<StrictMode><Wizard send={send} /></StrictMode>) });
const title = () => screen.getByRole('heading', { level: 2 }).textContent;
const press = (user, name) => user.click(screen.getByRole('button', { name }));
const choose = (user, question, option) =>
  user.click([...screen.getByRole('group', { name: question }).querySelectorAll('input')].find(i => i.value === option));

async function toReview(user) {
  await user.type(screen.getByLabelText('Your name'), 'Wilma');
  await user.type(screen.getByLabelText('Your email address'), 'wilma@mail.example{Enter}');
  await choose(user, 'Do you have a garden?', 'no');
  await choose(user, 'Does a cat live with you?', 'no');
  await press(user, 'Next');
}

beforeEach(() => {
  sessionStorage.clear();
  history.replaceState(null, '', '/adopt');
});

test('the way through the steps follows the answers', () => {
  expect(stepsFor(good).map(s => s.id)).toEqual(['you', 'home', 'review']);
  expect(stepsFor({ ...good, cat: 'yes' }).map(s => s.id)).toEqual(['you', 'home', 'cats', 'review']);
});

test('no step can be reached before the ones in front of it are finished', () => {
  expect(stepToShow(EMPTY, 'review').id).toBe('you');
  expect(stepToShow({ ...good, fence: '90' }, 'review').id).toBe('home');
  expect(stepToShow(good, 'review').id).toBe('review');
  expect(stepToShow(good, 'nonsense').id).toBe('you');
});

test('an old answer to a question that is gone is not sent', () => {
  const changed = { ...good, garden: 'no', cats: 'Two, both shy' };
  expect(answersOf(changed)).toEqual({ name: 'Wilma', email: 'wilma@mail.example', garden: 'no', cat: 'no' });
});

test('Next with mistakes: a summary gets the focus and links to the fields', async () => {
  const { user } = start();
  await press(user, 'Next');
  expect(title()).toBe('Step 1 of 3: About you');
  expect(document.activeElement.textContent).toContain('Please correct 2 answers');
  await user.click(screen.getByRole('link', { name: /email address such as/ }));
  const email = screen.getByLabelText('Your email address');
  expect(document.activeElement).toBe(email);
  expect(document.getElementById(email.getAttribute('aria-describedby')).textContent).toMatch(/^Write an email/);
});

test('Enter goes on, and the focus moves to the new heading', async () => {
  const { user } = start();
  expect(document.activeElement).toBe(document.body);        // not when the page opens
  await user.type(screen.getByLabelText('Your name'), 'Wilma');
  await user.type(screen.getByLabelText('Your email address'), 'wilma@mail.example{Enter}');
  expect(title()).toBe('Step 2 of 3: Your home');
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 2 }));
  expect(document.querySelector('[aria-current=step]').textContent).toBe('Your home');
});

test('Back does not check, and keeps half an answer', async () => {
  const { user } = start();
  await user.type(screen.getByLabelText('Your name'), 'Wilma');
  await user.type(screen.getByLabelText('Your email address'), 'wilma@mail.example{Enter}');
  await choose(user, 'Do you have a garden?', 'yes');
  await user.type(screen.getByLabelText(/fence/), '1');
  await press(user, 'Back');
  expect(screen.getByLabelText('Your name').value).toBe('Wilma');
  await press(user, 'Next');
  expect(screen.getByLabelText(/fence/).value).toBe('1');
  expect(document.querySelector('.summary')).toBe(null);
});

test('a cat adds a step', async () => {
  const { user } = start();
  await user.type(screen.getByLabelText('Your name'), 'Wilma');
  await user.type(screen.getByLabelText('Your email address'), 'wilma@mail.example{Enter}');
  await choose(user, 'Do you have a garden?', 'no');
  await choose(user, 'Does a cat live with you?', 'yes');
  expect(title()).toBe('Step 2 of 4: Your home');
  await press(user, 'Next');
  expect(title()).toBe('Step 3 of 4: Your cats');
});

test('the Back button of the browser goes one step back', async () => {
  const { user } = start();
  await toReview(user);
  expect(location.search).toBe('?step=review');
  act(() => history.back());
  await waitFor(() => expect(title()).toBe('Step 2 of 3: Your home'));
  expect(document.querySelectorAll('input:checked').length).toBe(2);
});

test('a reload brings back the step and the answers', async () => {
  const first = start();
  await toReview(first.user);
  first.unmount();
  start();
  expect(title()).toBe('Step 3 of 3: Check and send');
  expect(screen.getByText('wilma@mail.example')).toBeTruthy();
});

test('a link to the last step does not jump over the questions', async () => {
  history.replaceState(null, '', '/adopt?step=review');
  start();
  expect(title()).toBe('Step 1 of 3: About you');
  await waitFor(() => expect(location.search).toBe('?step=you'));
});

test('damaged storage: the form begins again', () => {
  sessionStorage.setItem('greyhound-form-1', '{"key":');
  start();
  expect(title()).toBe('Step 1 of 3: About you');
});

test('two quick clicks send once, and the draft is gone', async () => {
  let finish;
  const send = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const { user } = start(send);
  await toReview(user);
  await user.dblClick(screen.getByRole('button', { name: 'Send' }));
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][0]).toEqual({ name: 'Wilma', email: 'wilma@mail.example', garden: 'no', cat: 'no' });
  await act(async () => finish({ ok: true }));
  expect(screen.getByRole('status').textContent).toMatch(/^Thank you, Wilma/);
  expect(sessionStorage.length).toBe(0);
});

test('no network: nothing is lost, and the second try has the same key', async () => {
  const send = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ ok: true });
  const { user } = start(send);
  await toReview(user);
  await press(user, 'Send');
  expect(screen.getByRole('status').textContent).toMatch(/Your answers are still here/);
  await press(user, 'Send');
  expect(send.mock.calls[0][1]).toBe(send.mock.calls[1][1]);
});

test('the server refuses an answer: back to its step, with the reason', async () => {
  const { user } = start(async () => ({ errors: { email: 'This address has already sent a form' } }));
  await toReview(user);
  await press(user, 'Send');
  await waitFor(() => expect(title()).toBe('Step 1 of 3: About you'));
  expect(document.activeElement.textContent).toContain('This address has already sent a form');
  expect(screen.getByLabelText('Your email address').getAttribute('aria-invalid')).toBe('true');
});`,
        notes: [
          'These 14 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0, all in Strict Mode.',
          '`dblClick` presses twice before the server has answered. The test then also looks at what was sent.',
          'The test with a lost network checks the key of both calls. It is one line, and it protects against two applications.'
        ] }
    ],
    demos: [
      {
        title: 'A home for a greyhound',
        intro: 'Press Next at once and look at the summary. Then fill in the form. "Reload the page" throws the screen away and reads the saved draft again.',
        markup: `<div class="demo-controls"><button type="button" class="wz-reload">Reload the page</button><button type="button" class="wz-browser">Back button of the browser</button><label class="wz-check"><input type="checkbox" class="wz-lost"> the answer of the server gets lost</label></div>
          <div class="demo-stage"><p class="wz-url"></p><form class="wz-form" novalidate></form></div><p class="demo-readout wz-read" aria-live="off"></p>`,
        css: '.wz-check{flex-direction:row!important;align-items:center;gap:6px!important}.wz-url{margin:0 0 10px;padding:6px 10px;border-radius:6px;background:#334155;color:#f8fafc;font:14px ui-monospace,Menlo,Consolas,monospace}.wz-steps{display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 8px;padding-inline-start:20px}.wz-steps [aria-current]{font-weight:700;text-decoration:underline}.wz-q{margin:12px 0;padding:0;border:0}.wz-q>label,.wz-q legend{display:block;font-weight:600;padding:0}.wz-q input[type="text"],.wz-q input[type="email"]{width:100%;max-width:340px;box-sizing:border-box;min-height:42px;padding:8px;font:inherit}.wz-q .wz-opt{display:inline-flex;gap:6px;align-items:center;min-height:36px;margin-inline-end:18px;font-weight:400}.wz-err{margin:2px 0;color:#f87171}.wz-sum{border:3px solid #f87171;border-radius:8px;padding:8px 14px;margin:8px 0}.wz-sum h4{margin:0}.wz-form h3{margin:6px 0}:root[data-theme="light"] .wz-url{background:#e2e8f0;color:#0f172a}:root[data-theme="light"] .wz-err{color:#b91c1c}:root[data-theme="light"] .wz-sum{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), form = $('.wz-form'), tag = 'wz' + Math.random().toString(36).slice(2, 7) + '-';
          const EMPTY = { name: '', email: '', garden: '', fence: '', cat: '', cats: '' }, yn = ['yes', 'no'];
          const Q = { name: ['Your name'], email: ['Your email address'], garden: ['Do you have a garden?', yn], fence: ['How high is the fence, in centimetres?'], cat: ['Does a cat live with you?', yn], cats: ['Tell us about your cats'] };
          const C = { name: t => !t.trim() && 'Write your name', email: t => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.trim()) && 'Write an email address such as ana@mail.example', garden: t => !t && 'Say whether you have a garden', fence: t => !(Number(t) >= 150) && 'The fence must be a number, at least 150', cat: t => !t && 'Say whether a cat lives with you', cats: t => !t.trim() && 'Write one sentence about your cats' };
          const S = [{ id: 'you', title: 'About you', asks: () => ['name', 'email'] }, { id: 'home', title: 'Your home', asks: d => d.garden === 'yes' ? ['garden', 'fence', 'cat'] : ['garden', 'cat'] }, { id: 'cats', title: 'Your cats', asks: () => ['cats'], when: d => d.cat === 'yes' }, { id: 'review', title: 'Check and send', asks: () => [] }];
          const stepsFor = d => S.filter(s => !s.when || s.when(d)), errorsIn = (s, d) => s.asks(d).map(n => [n, C[n](d[n])]).filter(e => e[1]);
          const gate = (d, id) => { const s = stepsFor(d), o = s.findIndex(x => errorsIn(x, d).length); return s[Math.min(Math.max(0, s.findIndex(x => x.id === id)), o < 0 ? s.length - 1 : o)]; };
          const answers = d => Object.fromEntries(stepsFor(d).flatMap(s => s.asks(d)).map(n => [n, d[n].trim()]));
          const newKey = () => Math.random().toString(16).slice(2, 6);
          let saved = JSON.stringify({ key: newKey(), data: EMPTY }), draft = JSON.parse(saved), trail = ['you'], errors = { step: '', list: [] }, note = '', busy = false; const server = new Map(); let arrived = 0;
          const save = () => { saved = JSON.stringify(draft); read(); };
          const read = () => G.put($('.wz-read'), 'saved draft: ' + saved + ' · requests that reached the server: ' + arrived + ' · applications: ' + server.size);
          function question(n, err) {
            const [label, options] = Q[n], id = tag + n, msg = err ? G.el('p', { class: 'wz-err', id: id + '-e' }, err) : null;
            const change = e => { draft.data[n] = e.target.value; save(); if (options) { const v = e.target.value; draw(); [...form.querySelectorAll('input[name="' + n + '"]')].find(i => i.value === v)?.focus(); } };
            if (!options) return G.el('div', { class: 'wz-q' }, G.el('label', { for: id }, label), msg, G.el('input', { id, name: n, type: n === 'email' ? 'email' : 'text', inputmode: n === 'fence' ? 'numeric' : null, value: draft.data[n], 'aria-invalid': err ? 'true' : null, 'aria-describedby': err ? id + '-e' : null, autocomplete: 'off', oninput: change }));
            return G.el('fieldset', { class: 'wz-q', 'aria-describedby': err ? id + '-e' : null }, G.el('legend', {}, label), msg, options.map((o, i) => { const box = G.el('input', { type: 'radio', name: n, value: o, id: i ? null : id, onchange: change }); box.checked = draft.data[n] === o; return G.el('label', { class: 'wz-opt' }, box, o); }));
          }
          function draw(focus) {
            const d = draft.data, step = gate(d, trail.at(-1)), steps = stepsFor(d), at = steps.indexOf(step), list = errors.step === step.id ? errors.list : [];
            trail[trail.length - 1] = step.id;
            G.put($('.wz-url'), 'dogs.example/adopt?step=' + step.id);
            const sum = list.length ? G.el('div', { class: 'wz-sum', tabindex: '-1', role: 'group', 'aria-label': 'Mistakes' }, G.el('h4', {}, 'Please correct ' + (list.length === 1 ? 'one answer' : list.length + ' answers')), G.el('ul', {}, list.map(([n, m]) => G.el('li', {}, G.el('a', { href: '#' + tag + n, onclick: e => { e.preventDefault(); form.querySelector('#' + tag + n).focus(); } }, m))))) : null;
            const head = G.el('h3', { tabindex: '-1' }, 'Step ' + (at + 1) + ' of ' + steps.length + ': ' + step.title);
            G.put(form, G.el('ol', { class: 'wz-steps' }, steps.map(s => G.el('li', { 'aria-current': s === step ? 'step' : null }, s.title))), head, sum,
              step.asks(d).map(n => question(n, (list.find(e => e[0] === n) || [])[1])),
              step.id === 'review' ? steps.slice(0, -1).map(s => G.el('div', {}, G.el('p', {}, s.asks(d).map(n => Q[n][0] + ' ' + d[n]).join(' · ')), G.el('button', { type: 'button', onclick: () => go(s.id) }, 'Change: ' + s.title))) : null,
              G.el('p', { role: 'status', class: 'wz-note' }, note),
              at > 0 ? G.el('button', { type: 'button', class: 'wz-back', onclick: () => go(steps[at - 1].id) }, 'Back') : null, ' ', G.el('button', { type: 'submit', class: 'wz-next' }, step.id === 'review' ? 'Send' : 'Next'));
            read(); if (focus) (sum || head).focus();
          }
          function go(id) { trail.push(id); note = ''; draw(true); }
          form.addEventListener('submit', e => {
            e.preventDefault(); const d = draft.data, steps = stepsFor(d), step = gate(d, trail.at(-1)), at = steps.indexOf(step), list = errorsIn(step, d);
            errors = { step: step.id, list }; if (list.length) { draw(true); return; }
            if (at < steps.length - 1) { go(steps[at + 1].id); return; }
            if (busy) return; busy = true; form.querySelector('.wz-note').textContent = 'Sending…';
            const parcel = answers(d), key = draft.key;
            setTimeout(() => {
              if (!root.isConnected) return; busy = false; arrived++; if (!server.has(key)) server.set(key, parcel);
              if ($('.wz-lost').checked) { note = 'That did not work. Your answers are still here. Please send again.'; draw(); return; }
              draft = { key: newKey(), data: { ...EMPTY } }; trail = ['you']; save();
              G.put(form, G.el('p', { role: 'status' }, 'Thank you, ' + parcel.name + '. The server got: ' + JSON.stringify(server.get(key))), G.el('button', { type: 'button', onclick: () => { note = ''; draw(true); } }, 'New application'));
            }, 700);
          });
          $('.wz-reload').addEventListener('click', () => { draft = JSON.parse(saved); errors = { step: '', list: [] }; note = ''; draw(); });
          $('.wz-browser').addEventListener('click', () => { if (trail.length > 1) trail.pop(); note = ''; draw(true); });
          draw();
        },
        read: 'Say that you have a garden with a fence of 200, and then change the garden to no. The draft keeps the fence, but the server never gets it. With the lost answer, press Send twice: two requests arrive, and there is one application.'
      },
      {
        title: 'Which steps, and what is sent?',
        intro: 'These are all answers that were ever given. Change two of them and see which steps are there and which answers go into the parcel.',
        markup: `<div class="demo-controls"><label class="wy-check"><input type="checkbox" class="wy-garden" checked> has a garden</label><label class="wy-check"><input type="checkbox" class="wy-cat" checked> has a cat</label><label>Fence <input type="number" class="wy-fence" value="90" min="0" max="300" step="10"></label></div>
          <div class="demo-stage"><dl class="wy-out"></dl></div><p class="demo-readout wy-read" aria-live="polite"></p>`,
        css: '.wy-check{flex-direction:row!important;align-items:center;gap:6px!important}.wy-out dt{font-weight:700;margin-top:8px}.wy-out dd{margin:2px 0 0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const d = { name: 'Wilma', garden: $('.wy-garden').checked ? 'yes' : 'no', fence: $('.wy-fence').value, cat: $('.wy-cat').checked ? 'yes' : 'no', cats: 'Two, both shy' };
            const asks = ['name', 'garden', ...(d.garden === 'yes' ? ['fence'] : []), 'cat', ...(d.cat === 'yes' ? ['cats'] : [])], steps = ['About you', 'Your home', ...(d.cat === 'yes' ? ['Your cats'] : []), 'Check and send'];
            const low = asks.includes('fence') && !(Number(d.fence) >= 150);
            G.put($('.wy-out'), G.el('dt', {}, 'the draft'), G.el('dd', {}, JSON.stringify(d)), G.el('dt', {}, 'the steps'), G.el('dd', {}, steps.join(' > ')), G.el('dt', {}, 'the parcel for the server'), G.el('dd', {}, JSON.stringify(Object.fromEntries(asks.map(n => [n, d[n]])))));
            G.put($('.wy-read'), (low ? 'The gate stops at "Your home": the fence must be at least 150.' : 'The gate is open up to "Check and send".') + ' Left out: ' + (Object.keys(d).filter(n => !asks.includes(n)).join(', ') || 'nothing') + '.');
          }
          ['.wy-garden', '.wy-cat', '.wy-fence'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'At the beginning, the low fence stops Wilma. Take the garden away: the same draft is now fine, because nobody asks for the fence. A check of the whole draft would still refuse it.'
      }
    ],
    mistakes: [
      { wrong: 'Each step has its own state.', right: 'Going back then shows empty fields. Keep one object above all steps.' },
      { wrong: 'All steps are on the page, and I hide them with CSS.', right: 'Then the check of the browser can complain about a field that nobody sees. If you do it, use `hidden` or `inert`, and check step by step.' },
      { wrong: 'Back checks the step first.', right: 'Wilma goes back because she needs something from there. Do not lock her in.' },
      { wrong: 'An error is red, and that is enough.', right: 'The field may be above the visible part, and red is not a message. Use a summary, a sentence at the field, and the focus.' },
      { wrong: 'I send the whole data object.', right: 'It contains answers to questions that are gone. Send only what is asked now.' },
      { wrong: 'I disable the Next button until all is correct.', right: 'Then nobody learns what is missing. Let them press, and answer.' },
      { wrong: 'The Send button is disabled after the click, so nothing is sent twice.', right: 'It helps against clicks, not against a lost answer. Send a key that stays the same for each try.' }
    ],
    say: [
      'All answers live in one object above the steps. The steps are a list: each one says which questions it asks with the answers so far, and some have a condition. The visible step, its mistakes and the parcel for the server are computed.',
      'Next is the submit button. It checks only this step. If something is wrong, a summary with links gets the focus, and each field has its message. If not, the next step comes, and its heading gets the focus. Back checks nothing.',
      'The step is in the address, so the Back button of the browser works. A gate shows at most the first unfinished step, whatever the address says. The draft is in sessionStorage and survives a reload.',
      'At the end I show everything once more. I send only the answers to questions that are asked now, with a key for the server, so that a second try does not make a second application. The server checks everything again and can send people back to a field.'
    ],
    follow: [
      ['Someone changes one answer from the last step. Must they press Next three times?', 'With this code, yes. A kind version remembers that they came from the overview, for example with `?step=you&then=review`, and Next then goes straight back. The gate still protects us: if the change opens a new question, such as the one about cats, it stops there and not at the overview.'],
      ['How do you add a file, such as a photo of the garden?', 'A file does not fit into `sessionStorage`. I upload it as soon as it is chosen and keep only the name that the server gives back. The draft then holds a short text, and a reload loses nothing. The server deletes files that belong to no application after a day.'],
      ['What would you change with React 19 actions?', 'I could give the form an `action` and read the values with `FormData`. It saves the controlled fields and gives me the pending state. But a form with an action resets its uncontrolled fields after success, and leaving a step half-finished would lose the letters. For steps I still like the draft object better.'],
      ['The same form must work without JavaScript. Is that possible?', 'Yes, with a page for each step from the server. Next is a normal POST, the server saves the draft and sends a redirect to the next step. Address, gate and draft are the same ideas, only their place changes. The JavaScript version is then a faster coat over it.'],
      ['How do you test twenty branches?', 'I do not click through them. `stepsFor` and `answersOf` are pure functions, so I write a table with answers and expected steps. In the browser I test two ways: the shortest one, and the one with the most steps.']
    ],
    quiz: [
      ['Can Wilma be on step two while the email is empty?', 'No. Next checks step one first, and the gate would send her back, even if the address said `?step=home`.'],
      ['Step two is half finished. She presses Back and then Next. What is in the fields of step two?', 'What she had written. Back checks nothing, and each letter is already in the draft.'],
      ['Somebody opens the link with `?step=review` in a new tab. What do they see?', 'The first step. In the new tab the draft is empty, so the gate stops at the first question, and the address is corrected.'],
      ['The garden is changed from yes to no, and the fence was 180. What is sent for the fence?', 'Nothing. The question is not asked any more. The 180 stays only in the draft.'],
      ['The server has saved the application, but the answer is lost. Wilma sends again. How many applications are there?', 'One. The second request has the same key, and the server recognises it.'],
      ['There is one mistake in the step. Is a summary still useful?', 'Yes. It gets the focus and says what happened. The field may be far away from the button.'],
      ['Why does the focus not go to the heading when the page is opened?', 'Because the person has not done anything yet. The page should begin at its beginning.']
    ],
    takeaways: [
      'One object with all answers, above the steps.',
      'Steps are a list with questions, checks and conditions.',
      'Next checks this step, Back checks nothing.',
      'Mistakes: a summary with links gets the focus. New step: its heading gets it.',
      'The wanted step is in the address, and a gate decides which one is shown.',
      'The draft is in `sessionStorage`, without secrets, and goes after success.',
      'Send only answers to questions that are asked now.',
      'A ref stops the double click, and a key makes a second try harmless.'
    ],
    related: ['refactor-form-usereducer', 'react19-forms-actions', 'form-autosave-drafts-conflicts', 'html-forms', 'browser-storage-options'],
    staff: [
      'Share the rules with the server, and treat the gate as a help and not as a protection.',
      'Save long drafts on the server with a version number and a date of deletion.',
      'Measure the step where people leave, and delete questions first.',
      'Move to a state machine only when there are loops or parallel parts.'
    ],
    sources: [
      ['GOV.UK Design System: Error summary', 'https://design-system.service.gov.uk/components/error-summary/'],
      ['GOV.UK Design System: Question pages', 'https://design-system.service.gov.uk/patterns/question-pages/'],
      ['MDN: History.pushState()', 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState'],
      ['MDN: Window.sessionStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
      ['W3C: Understanding WCAG 3.3.7 Redundant Entry', 'https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html'],
      ['W3C: Understanding WCAG 3.3.4 Error Prevention', 'https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: {
      good: [
        'One draft object above a list of steps (`asks(data)`, `when(data)`); shown step, errors and payload are derived; a gate stops at the first unfinished step whatever `?step=` says.',
        'Next is the submit button: error summary with links gets the focus, else the new heading; Back never validates; draft in sessionStorage; only asked answers are sent, once, with an idempotency key.'
      ],
      code: { lang: 'js', tags: ['react', 'forms', 'state management'], src: "const stepsFor = data => STEPS.filter(s => !s.when || s.when(data));\n\n// nobody gets past an unfinished step\nfunction stepToShow(data, wanted) {\n  const steps = stepsFor(data);\n  const open = steps.findIndex(s => errorsIn(s, data).length > 0);\n  const last = open === -1 ? steps.length - 1 : open;\n  const at = Math.max(0, steps.findIndex(s => s.id === wanted));\n  return steps[Math.min(at, last)];\n}\n\n// only answers to questions that are asked now\nconst answersOf = data => Object.fromEntries(\n  stepsFor(data).flatMap(s => s.asks(data)).map(name => [name, data[name]]));" }
    }
  });
})();
