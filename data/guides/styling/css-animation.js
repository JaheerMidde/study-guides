(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: five rows with boats; `rows` = [name, y offset, class], a note on the right.
  const fr = (rows, what, call, line, k = 'd-dim') => `${rows.map((x, i) => `<rect class="f-none d-dash" x="20" y="${14 + i * 32}" width="250" height="26" rx="4"/>`).join('')}${rows.map(([n, dy, c], i) => [c ? 1 : 0, B(c && dy ? 34 : 20, 14 + i * 32 + dy, c && dy ? 222 : 250, 26, c || 'f-grey', [n, R])]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}${B(300, 14, 406, 44, 'f-blue', [what, R])}${B(300, 70, 406, 44, 'f-none', [call, M])}${T(503, 146, line, k + ' d-small d-mid')}`;

  registerGuide('css-animation', {
    schema: 2,
    id: 'css-animation', track: 'styling', order: 5, level: 'Hard',
    title: 'CSS animation and transitions: what is cheap, FLIP, WAAPI and View Transitions',
    concepts: ['styling', 'animation', 'performance', 'accessibility'],
    verified: '2026-12-26',
    goal: 'Dunmere hires out 40 rowing boats. On the tablet at the counter there is a list, the boat that will be back soonest is at the top. If one comes back, the list is rearranged, all at once, and Humphrey regularly taps on the wrong boat. So the rows are to slide to their new place. The first attempt stutters. The second one runs smoothly but jumps if two boats come back shortly one after another. With the third one Clarissa feels sick. By the end of this guide you will be able to build a movement that is cheap, that can be interrupted and that respects people who do not tolerate it.',
    question: ['A list changes its order, and the rows are to slide to their new place. How do you do that so that it stays smooth on a cheap tablet, and what belongs to it apart from the movement?'],
    ask: [
      'Why is `transform` cheap and `top` expensive?',
      'How does a row slide if the browser has long since moved it?',
      'What happens if the list changes **again** on the way?',
      'Who does not want any movement, and what do these people see instead?'
    ],
    plain: 'Things on a page should not jump but slide, so that the eye can follow. How do you do that without the device getting out of breath, and without anybody feeling sick?',
    expects: [
      'That each movement has a **purpose**.',
      'That you name the three jobs of the browser: layout, paint, composite.',
      'That you can explain FLIP: first, last, invert, play.',
      'That you think of interruptions.',
      'That less movement is part of the solution, not an extra.'
    ],
    words: [
      ['Transition', 'CSS slides from one value to the next when it changes.'],
      ['Animation, @keyframes', 'A fixed sequence with several stations. Runs without any change having happened.'],
      ['Layout', 'The browser calculates where everything is and how large. Expensive, since one thing moves the others.'],
      ['Paint', 'Filling in colours, writing and shadows.'],
      ['Composite', 'Putting finished layers on top of each other. Cheap, often done by the graphics chip.'],
      ['Frame', 'One picture. With 60 in a second there are about 16 milliseconds for each.'],
      ['Easing', 'The curve: begins quickly and ends gently, for example ease-out.'],
      ['FLIP', 'First, Last, Invert, Play. Set it to the new place, push it back to the old one, let it slide.'],
      ['WAAPI', 'Web Animations API: element.animate(…) in JavaScript.'],
      ['View Transition', 'The browser takes a picture before and one after, and fades between them.'],
      ['prefers-reduced-motion', 'A setting of the user: please move less.']
    ],
    prereqs: [['event-loop', 'when the browser gets round to painting'], ['kanban-board', 'another list whose rows move'], ['custom-properties-tokens', 'where names for times and curves belong']],
    analogy: {
      title: 'moving furniture with a photograph',
      paras: [
        'You want to show how the cupboard moves from the left wall to the right one. The expensive way: push it by a centimetre, put all the other furniture straight, measure again, and that fifteen times. The room is chaos the entire time.',
        'The cheap way: first take a photograph of the cupboard on the left. Then **really** carry it to the right, once, and tidy up. Now hold the photograph where the cupboard was, and let it glide over to the right. The room has long been finished, only the picture is moving. That is FLIP. And if somebody says "no, over there after all" half way, you take the next photograph from where the picture is **now**, not from where the cupboard stands.'
      ]
    },
    figures: [
      {
        id: 'cost', viewBox: '0 0 720 214', title: 'What a change sets off',
        desc: 'top, width, margin: layout, paint, composite. background, box-shadow: paint, composite. transform, translate, scale, opacity: only composite.',
        caption: 'With the third row, the browser moves finished pictures around. That can go on even when your JavaScript is busy.',
        svg: `${[['top, left, width, height, margin', 1, 1, 'f-red'], ['background, box-shadow', 0, 1, 'f-yellow'], ['transform, translate, scale, opacity', 0, 0, 'f-green']].map(([p, l, pt, c], i) => `${B(14, 34 + i * 54, 290, 42, c, [p, M])}${A(`M304 ${55 + i * 54} H336`)}${B(340, 34 + i * 54, 110, 42, l ? 'f-red' : 'f-none d-dash', [l ? 'layout' : '-', R])}${B(462, 34 + i * 54, 110, 42, pt ? 'f-yellow' : 'f-none d-dash', [pt ? 'paint' : '-', R])}${B(584, 34 + i * 54, 122, 42, 'f-green', ['composite', R])}`).join('')}${T(523, 22, 'for every frame', S + ' d-mid')}${T(159, 22, 'you change', S + ' d-mid')}`
      },
      {
        id: 'flip', viewBox: '0 0 720 200', title: 'FLIP in four steps',
        desc: 'First: boat 12 is at 528. Last: after rearranging it is at 96. Invert: transform pushes it by 432 down, it looks as before. Play: transform goes to none, it slides to 96.',
        caption: 'The list is really rearranged only once. After that, only the transform changes.',
        svg: `${[['First', 'read: 528', 'f-grey', 118], ['Last', 'rearrange, read: 96', 'f-blue', 46], ['Invert', 'translateY(432px)', 'f-yellow', 118], ['Play', 'to none, 250 ms', 'f-green', 46]].map(([n, t, c, y], i) => `<rect class="f-none" x="${14 + i * 178}" y="36" width="162" height="124" rx="5"/>${T(95 + i * 178, 24, n, 'd-bold d-small d-mid')}${B(24 + i * 178, y, 142, 32, c, ['boat 12', R])}${T(95 + i * 178, 182, t, S + ' d-mid')}`).join('')}<rect class="f-none d-dash" x="380" y="46" width="142" height="32" rx="4"/><rect class="f-none d-dash" x="558" y="118" width="142" height="32" rx="4"/>${A('M629 116 V82', '-good')}`
      },
      {
        id: 'rounds', viewBox: '0 0 720 170', title: 'First read everything, then write everything',
        desc: 'Mixed: read, write, read, write, 41 rounds of work with 40 rows. Separated: read all, write all, 2 rounds.',
        caption: 'Counted in a small replica of a page with 40 rows. If you write and then read, the browser has to calculate everything afresh immediately.',
        svg: `${T(14, 26, 'mixed', 'd-bold d-small')}${Array.from({ length: 12 }, (_, i) => `<rect class="${i % 2 ? 'f-red' : 'f-blue'}" x="${14 + i * 38}" y="36" width="34" height="34" rx="3"/>${T(31 + i * 38, 58, i % 2 ? 'write' : 'read', S + ' d-mid')}`).join('')}${T(484, 58, '… 41 rounds of work', 'd-bad d-small')}${T(14, 104, 'separated', 'd-bold d-small')}${B(14, 114, 224, 34, 'f-blue', ['read, 40 times', S])}${B(242, 114, 224, 34, 'f-red', ['write, 40 times', S])}${T(484, 136, '2 rounds of work', 'd-good d-small')}`
      },
      {
        id: 'turn', viewBox: '0 0 720 210', title: 'Turned round half way',
        desc: 'Menu opens in 200 ms, after 50 ms the pointer leaves. With ease-out, 38 per cent of the way has been covered. The way back takes 76 ms and not 200.',
        caption: 'A CSS transition begins where the element is at the moment, and shortens the way back. @keyframes would begin again from the start.',
        svg: `<line class="d-line" x1="60" y1="170" x2="690" y2="170"/><line class="d-line" x1="60" y1="20" x2="60" y2="170"/><path class="d-line d-dash" fill="none" d="M60 170 C 60 170, 408 30, 660 30"/><path class="d-arrow-good" style="marker-end:none" fill="none" d="M60 170 L108 150 L156 132 L210 114"/><path class="d-arrow-bad" fill="none" d="M210 114 L270 134 L340 152 L436 168"/>${T(72, 74, '50 ms: 38 % of the way', 'd-bold d-small')}${T(456, 156, 'back again after 76 ms, not after 200', 'd-good d-small')}${T(654, 48, 'open', S + ' d-end')}${T(70, 188, 'closed', S)}${T(654, 188, '200 ms', S + ' d-end')}`
      },
      {
        id: 'which', viewBox: '0 0 720 206', title: 'Four tools',
        desc: 'Transition: a value changes, menu or button. Keyframes: fixed sequence, waiting circle. element.animate: values that are only known while running, FLIP. View Transition: whole areas are exchanged.',
        caption: 'Take the leftmost one that is enough. It is the one with the least code of your own.',
        svg: `${[['transition', 'between two states', 'menu, button', 'can be turned round', 'f-green'], ['@keyframes', 'a fixed sequence', 'waiting circle', 'begins from the start', 'f-blue'], ['.animate()', 'values known late', 'FLIP', 'can be cancelled', 'f-yellow'], ['View Transition', 'whole areas', 'list to details', 'pictures by the browser', 'f-orange']].map(([n, a, b, c, k], i) => `${B(14 + i * 177, 18, 164, 132, k, [n, 'd-bold d-small'], [a, S], [b, S], [c, S])}`).join('')}${A('M40 172 H680')}${T(360, 194, 'more possibilities, more to look after', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'boat', viewBox: '0 0 720 178', title: 'Boat 12 comes back, and shortly afterwards another one',
      desc: 'Seven frames with five rows. Read old places, stop old movement, rearrange, read new places, push back, slide, new change on the way.',
      svg: `<g class="step-frame" data-caption="Step 1, First: before anything changes, all the places are written down. getBoundingClientRect gives the VISIBLE place, including a movement that is under way. That will be important in a moment.">${fr([['boat 3', 0], ['boat 7', 0], ['boat 9', 0], ['boat 12', 0, 'f-yellow'], ['boat 20', 0]], 'read all the places', 'getBoundingClientRect()', 'one round of work')}</g>
        <g class="step-frame" data-caption="Step 2: the list is really rearranged, once. For the screen reader, for the keyboard and for tapping, everything is already finished now. Nobody has to wait for the movement.">${fr([['boat 12', 0, 'f-yellow'], ['boat 3', 0], ['boat 7', 0], ['boat 9', 0], ['boat 20', 0]], 'rearrange the list, once', 'change()', 'nothing of this is painted yet')}</g>
        <g class="step-frame" data-caption="Step 3, Last: read the new places, all in one go. The browser calculates the layout once for it. If one read and wrote alternately, it would be 40 times.">${fr([['boat 12', 0, 'f-yellow'], ['boat 3', 0], ['boat 7', 0], ['boat 9', 0], ['boat 20', 0]], 'read the new places, all together', 'rows.map(place)', 'second and last round of work')}</g>
        <g class="step-frame" data-caption="Step 4, Invert: each row is pushed back to its old place by a transform. It looks exactly as before, although the list is already new. boat 20 has not moved, so it gets nothing.">${fr([['boat 12', 96, 'f-yellow'], ['boat 3', -32], ['boat 7', -32], ['boat 9', -32], ['boat 20', 0]], 'push back to where they were', 'translate(0px, 432px)', 'the eye does not notice anything')}</g>
        <g class="step-frame" data-caption="Step 5, Play: the transform goes to none within 250 milliseconds. Only finished pictures are moved, no layout, no painting.">${fr([['boat 12', 44, 'f-yellow'], ['boat 3', -14], ['boat 7', -14], ['boat 9', -14], ['boat 20', 0]], 'let them slide', '250 ms, ease-out', 'only putting layers together', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: half way, boat 9 comes back too. First again: the places as they are visible NOW. Then stop the old movements. If you leave them, the new places are measured wrongly, and everything jumps.">${fr([['boat 12', 30, 'f-yellow'], ['boat 3', -10], ['boat 7', -10], ['boat 9', -10, 'f-orange'], ['boat 20', 0]], 'on the way: read, then stop', 'a.cancel()', 'without this line: a jump', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: Clarissa has set the device to less movement. The list is rearranged immediately. A new row may still fade in, because fading does not move anything.">${fr([['boat 9', 0, 'f-orange'], ['boat 12', 0, 'f-yellow'], ['boat 3', 0], ['boat 7', 0], ['boat 20', 0]], 'less movement: no sliding', 'if (less) return;', 'the same list, without the ride', 'd-good')}</g>`
    }],
    bigPicture: [
      'A movement in a user interface is not decoration. It answers a question that the eye would otherwise have to ask: where has it gone? Where does it come from? If there is no such question, leave the movement out. That is the best animation, and the cheapest.',
      { figure: 'cost' },
      'If there is one, there is a simple rule: change only what the browser can do with finished pictures, that is `transform` and `opacity`. Everything difficult in this guide, FLIP above all, is only a trick for making something out of these two that looks like something else.'
    ],
    stepsIntro: ['Dunmere and its people are invented. The programs are real and have eleven tests. The rows for them are in a small replica of a page that counts how often it has to calculate. How smoothly it runs on a real tablet I could **not** measure, since there was no browser here. What is said about browsers comes from their documentation.'],
    steps: [
      {
        title: 'give it a purpose, and keep it short',
        body: [
          { stepper: 'boat' },
          'Write down in one sentence what the movement explains. "So that Humphrey sees where boat 12 has gone." If you find no sentence, leave it out.',
          'And keep it short: about 150 to 250 milliseconds for small things, up to about 400 for large areas. Somebody sees this list two hundred times a day. What is pretty the first time is a delay the tenth time. Coming in with `ease-out`: quick at the beginning, so that it reacts at once, and gentle at the end.',
          'Do not let anybody **wait** for the end. The list is new immediately, and one can tap. The movement only follows.'
        ]
      },
      {
        title: 'only transform and opacity',
        body: [
          'The first attempt at Dunmere changed `top`. For each frame, the browser had to calculate anew where 40 rows are, 60 times a second. On Edmund’s laptop that worked, on the tablet at the counter it did not.',
          '`transform` leaves the layout alone. For its neighbours, the row stays where it is, only its picture is moved. The same applies to `translate`, `scale` and `rotate`, which today are properties of their own and can be animated separately. web.dev recommends restricting animations to `opacity` and `transform` where possible.',
          'And `will-change`? It asks the browser to prepare a layer of its own. That costs memory. web.dev recommends **not** using it early but only when there is a real problem, and removing it afterwards. Forty rows with `will-change` can make it worse.'
        ]
      },
      {
        title: 'FLIP: work once, then slide',
        body: [
          { figure: 'flip' },
          'But the row **has** moved, by 432 pixels, nine places. FLIP turns the question round. Not: how do I get it there? But: it is already there, how do I make it look as if it were still coming?',
          'Read the old place. Rearrange. Read the new place. Push it back by the difference with a `transform`, and let this `transform` go to `none`. In between, the browser does not paint anything, so nobody sees the first jump.',
          { figure: 'rounds' },
          'The order of reading and writing is the second trap. Whoever writes something and then reads a place forces the browser to calculate straight away. In the replica with 40 rows, that made 41 rounds instead of 2. So: first read **everything**, then write **everything**.'
        ]
      },
      {
        title: 'plan for interruptions',
        body: [
          { figure: 'turn' },
          'With a **transition** the browser does it for you. If a menu is closed again while it is opening, it begins from where it is. And it shortens the way back: the specification counts the share of the **way** and not of the time. After 50 of 200 milliseconds with `ease-out`, 38 per cent has been covered, so the way back takes 76 milliseconds.',
          'With **@keyframes** it is different. They begin at the first station again, and that is a jump. So for everything that can be opened and closed, take a transition.',
          'With **FLIP** you have to do it yourself, and that was the second fault at Dunmere. Read the visible places first. Then `cancel()` for the old movements. Then rearrange. If you forget `cancel`, the new places are read with the remainder of the old movement in them. In the test, row 12 jumps at once if this line is missing.'
        ]
      },
      {
        title: 'something appears that was not there before',
        body: [
          'A menu with `display: none` had no beginning from which it could slide. For this there are two newer building blocks. `@starting-style` says where it comes from. `transition-behavior: allow-discrete` makes sure that `display` only changes at the end when closing, so that one still sees the fading out.',
          { callout: { kind: 'version', paras: ['According to web.dev, `@starting-style` and `allow-discrete` have been in all large browsers since August 2024. `overlay`, which keeps a menu on top while it fades out, was not at that time. If it is missing, the menu disappears at once when closing. That is a perfectly good fallback.'] } }
        ]
      },
      {
        title: 'let the browser take the photographs',
        body: [
          { figure: 'which' },
          'With `document.startViewTransition(update)` the browser does the FLIP itself. It takes a picture of the old page, calls your function, and fades to the new one. If an element in both has the same `view-transition-name`, it slides from one place to the other, also if it is a completely different element, for example a small picture in the list and a large one on the detail page.',
          'Three things you should know. Each name may only be there **once** at a time. If it is there twice, the transition is skipped, and `ready` is rejected. The change itself still takes place, and `view()` makes sure that nobody notices anything of it. For lists there is `match-element`, then the browser gives the names by itself. And while it is running, there are pictures over the page. So keep it short.',
          'Between two real pages of the same site it works without any JavaScript: `@view-transition { navigation: auto; }` on both.',
          { callout: { kind: 'version', paras: ['Within a page: Chrome 111, Safari 18, Firefox 144, so in all large browsers since October 2025. Between two pages: Firefox joined in with version 162 on 8 December 2026. Without support, the page simply changes without a movement.'] } }
        ]
      },
      {
        title: 'less movement for those who want it',
        body: [
          'Clarissa feels sick when large areas slide. That is not a matter of taste, there is an illness of the sense of balance behind it, and it affects many people. In the settings of each system there is a switch for this, and `prefers-reduced-motion` tells you about it.',
          'Less does not mean nothing. A short fade is mostly fine, since nothing changes its place. WCAG 2.3.3 (level AAA) asks that movement caused by operating something can be switched off, and does not count changes of colour and opacity as movement.',
          'Do not forget that `element.animate()` knows nothing of your `@media`. There you have to ask yourself, as `calm()` does. And ask each time, not once when loading: somebody may flip the switch while your page is open.',
          { table: { title: 'What do I take for what?', head: ['Task', 'Tool', 'Watch out for'], rows: [
            ['Opening a menu, colouring a button', 'transition', 'opacity and translate, not height'],
            ['Waiting circle', '@keyframes', 'with less movement: writing instead'],
            ['Rearranging a list', 'FLIP with .animate()', 'cancel, first read then write'],
            ['From the list to the details', 'View Transition', 'names only once, keep it short'],
            ['Opening something of unknown height', 'grid-template-rows 0fr to 1fr', 'costs layout: only for something small']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the three jobs (layout, paint, composite), and go from there to FLIP. Draw the four letters next to each other. Then ask yourself aloud: "And if it changes again on the way?" This is the question which the interviewer was about to ask.',
      'If you want to measure: the Performance panel of the browser, with the processor slowed down four times, and preferably a real cheap device. On your own laptop almost everything is smooth.'
    ],
    staffIntro: 'A staff-level answer thinks of the entire product: common times and curves, a place that switches it off for everybody, a budget, and the courage to leave something out.',
    staffPoints: [
      { title: 'Names for times and curves', body: [
        'If each team chooses its own numbers, one menu opens in 120 milliseconds and the next one in 450. So few names: `--time-short: 150ms`, `--time-medium: 250ms`, `--ease-in: …`. Three times and two curves are enough for most products. The second advantage is larger: with less movement you set them in **one** place. `@media (prefers-reduced-motion: reduce) { :root { --time-medium: 80ms } }`. And a lint rule that reports plain numbers in `transition` keeps it that way.',
        { callout: { kind: 'staff', paras: ['Do not set all times to 0. Some programs wait for `transitionend`, and that event never comes then. The menu stays open for ever. Take 1 millisecond, or better: do not wait for the end of a movement at all.'] } }
      ] },
      { title: 'The data does not wait for the picture', body: [
        'The worst mistake with animations is not a stutter. It is a program that only goes on after the movement: first fade out, then delete, then load. If somebody taps twice, it gets out of step. So change the state **first** and let the movement follow. Then a cancelled animation is harmless, the tests do not need waiting times, and the interface reacts at once. View Transitions and FLIP are both built in this way: the page is finished before anything moves.'
      ] },
      { title: 'What runs where?', body: [
        'Movements with `transform` and `opacity` from CSS or `.animate()` can run beside your JavaScript. If your program calculates for 300 milliseconds, they go on. Movements with `requestAnimationFrame` cannot do this, they stand still. So for things that follow the pointer you need it, for everything else not. And look at INP: if somebody taps and first of all 40 rows are measured, that is part of the waiting time. With 40 it does not matter. With 4,000 you only move those that are visible, and let the others jump.'
      ] },
      { title: 'Decide what does not move', body: [
        'A budget helps in discussions: per action, one movement. If the row slides, the number next to it does not count up as well. Large areas, moving backgrounds and everything that runs by itself need a reason and a button for stopping. And look at your product once with less movement switched on, from beginning to end, as a normal part of the test before a release. In many products nobody has ever done that. Mostly you find something that is not only still but gone: a message that had only existed as an animation.'
      ] }
    ],
    walks: [
      { label: 'flip.js: rearranging a list', lang: 'js',
        code: `const place = el => el.getBoundingClientRect();
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// First, Last, Invert, Play: move the rows to where they WERE,
// and let them slide to where they are now.
export function flip(list, change, { time = 250, less = calm() } = {}) {
  const first = new Map([...list.children].map(el => [el, place(el)]));  // read

  for (const el of list.children) {
    for (const a of el.getAnimations()) a.cancel();        // still on the way? stop
  }
  change();                                                // write, once

  const rows = [...list.children];
  const last = rows.map(place);                            // read everything
  rows.forEach((el, i) => {                                // then write everything
    const from = first.get(el), to = last[i];
    if (!from || less) {
      if (!from) el.animate({ opacity: [0, 1] }, time);    // new: only fade in
      return;
    }
    const dx = from.left - to.left, dy = from.top - to.top;
    if (!dx && !dy) return;
    el.animate({ transform: [\`translate(\${dx}px, \${dy}px)\`, 'none'] },
      { duration: time, easing: 'ease-out' });
  });
}`,
        notes: [
          'First `first`, then `cancel`. The other way round, the visible place on the way would be lost, and everything would jump.',
          'Rows that have not moved get no animation. In the test only 10 of 40 slide.'
        ] },
      { label: 'menu.css: appearing and disappearing', lang: 'css',
        code: `.menu {
  opacity: 0;
  translate: 0 -8px;
  transition: opacity 180ms ease-out, translate 180ms ease-out,
              display 180ms allow-discrete, overlay 180ms allow-discrete;

  &:popover-open {
    opacity: 1;
    translate: 0 0;
    @starting-style { opacity: 0; translate: 0 -8px; }   /* where it comes from */
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu { translate: none; transition-duration: 80ms; }  /* only the fade is left */
  .menu:popover-open { @starting-style { translate: none; } }
  ::view-transition-group(*) { animation-duration: 1ms; }
}`,
        notes: [
          'Not tried in a browser. The building blocks and their spelling come from MDN and web.dev.',
          'With less movement, `translate` is gone and the short fade stays.'
        ] },
      { label: 'view.js: the browser takes the photographs', lang: 'js',
        code: `const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The browser takes a picture before and one after, and fades between them.
// Whatever happens to the animation, the change itself must take place.
export async function view(update, { doc = document, less = calm() } = {}) {
  if (less || !doc.startViewTransition) {
    await update();
    return 'without';
  }
  const t = doc.startViewTransition(update);
  t.finished.catch(() => {});               // belongs to update, comes below too
  let how = 'with';
  t.ready.catch(() => { how = 'skipped'; }); // two equal names, tab hidden ...
  await t.updateCallbackDone;               // here the new page is in place
  await t.ready.catch(() => {});
  return how;
}`,
        notes: [
          '`updateCallbackDone` says: the change is there. `ready` says: the movement can begin. These are two different things.',
          'If the change itself fails, the error has to reach the caller. There is a test for that.'
        ] },
      { label: 'back.js: how long is the way back?', lang: 'js',
        code: `// How far along is a curve cubic-bezier(x1, y1, x2, y2) at time t (0 to 1)?
export function curve([x1, y1, x2, y2], t) {
  const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let low = 0, high = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (at(x1, x2, mid) < t) low = mid; else high = mid;
  }
  return at(y1, y2, low);
}

// A CSS transition is turned round half way. How long does the way back take?
// The share already covered, not the time that has passed, counts.
export function wayBack({ total, passed, ease, share = 1 }) {
  const covered = Math.min(1, Math.abs(
    curve(ease, Math.min(1, passed / total)) * share + (1 - share)));
  return { share: covered, time: total * covered };
}`,
        notes: [
          'The browser does this by itself. It is worth writing it down once in order to understand it.',
          'If it is turned round a second time, `share` takes the first turn into account.'
        ] }
    ],
    demos: [
      {
        title: 'A boat comes back',
        intro: 'Tap quickly twice in succession, and compare the three ways. If your device is set to less movement, nothing slides here.',
        markup: `<div class="demo-controls"><label>Way <select class="fl-k"><option value="flip">FLIP</option><option value="no">FLIP without cancel</option><option value="jump">without movement</option></select></label><label>Duration, ms <input type="range" class="fl-t" min="100" max="2000" step="100" value="600"></label><button type="button" class="fl-b">A boat comes back</button></div>
          <div class="demo-stage"><ol class="fl-l"></ol></div><p class="demo-readout fl-read" aria-live="polite"></p>`,
        css: '.fl-l{list-style:none;margin:0;padding:0;display:grid;gap:4px;max-width:20rem}.fl-l li{border:1px solid var(--border,#8888);border-radius:6px;padding:.35rem .6rem;background:var(--surface,Canvas)}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = $('.fl-l'); let n = 4;
          for (const b of [3, 7, 9, 12, 20, 31]) list.append(G.el('li', {}, `boat ${b}`));
          const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, place = e => e.getBoundingClientRect();
          $('.fl-b').addEventListener('click', () => { const kind = $('.fl-k').value, first = new Map([...list.children].map(e => [e, place(e)])); if (kind !== 'no') for (const e of list.children) for (const a of e.getAnimations?.() ?? []) a.cancel(); const el = list.children[n = (n + 2) % 5 + 1]; list.prepend(el); let moved = 0; const rows = [...list.children], last = rows.map(place); rows.forEach((e, i) => { const dy = first.get(e).top - last[i].top; if (!dy || kind === 'jump' || calm() || !e.animate) return; moved++; e.animate({ transform: [`translate(0px, ${dy}px)`, 'none'] }, { duration: +$('.fl-t').value, easing: 'ease-out' }); }); G.put($('.fl-read'), `${el.textContent} is now at the top. ${calm() ? 'Less movement is switched on.' : `${moved} rows slide.`}`); });
          G.put($('.fl-read'), 'Six boats are out.');
        },
        read: 'Set the duration to 2,000 and tap three times quickly. "FLIP without cancel" jumps, FLIP does not.'
      },
      {
        title: 'Turned round on the way',
        intro: 'A menu opens in 200 milliseconds. When does the pointer leave it? How long does the way back take?',
        markup: `<div class="demo-controls"><label>Leaves after, ms <input type="range" class="tu-p" min="0" max="200" step="10" value="50"></label><label>Curve <select class="tu-e"><option value="0,0,0.58,1">ease-out</option><option value="0,0,1,1">linear</option><option value="0.25,0.1,0.25,1">ease</option><option value="0.42,0,1,1">ease-in</option></select></label></div>
          <div class="demo-stage"><p class="tu-out"></p></div><p class="demo-readout tu-read" aria-live="polite"></p>`,
        css: '.tu-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function curve([x1, y1, x2, y2], t) { const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(x1, x2, m) < t) lo = m; else hi = m; } return at(y1, y2, lo); }
          function show() { const p = +$('.tu-p').value, e = $('.tu-e').value.split(',').map(Number), c = curve(e, p / 200), pct = Math.round(c * 100); G.put($('.tu-out'), `way covered   ${'█'.repeat(Math.round(c * 30)).padEnd(30, '·')} ${pct} %\ntime passed   ${'█'.repeat(Math.round(p / 200 * 30)).padEnd(30, '·')} ${Math.round(p / 2)} %`); G.put($('.tu-read'), `Transition: begins at ${pct} per cent and is closed after ${Math.round(200 * c)} ms. With @keyframes: jumps to 100 per cent first and then takes 200 ms.`); }
          for (const s of ['.tu-p', '.tu-e']) $(s).addEventListener('input', show); show();
        },
        read: 'Compare ease-out and ease-in at 50 ms. The same time has passed, but a very different part of the way.'
      }
    ],
    mistakes: [
      { wrong: 'Animating `top`, `left` or `height`.', right: '`transform` and `opacity`. For changes of layout: FLIP.' },
      { wrong: 'Reading and writing alternately in a loop.', right: 'First read everything, then write everything. 2 rounds instead of 41.' },
      { wrong: 'Forgetting old movements in FLIP.', right: 'Read the visible place, then `cancel()`, then rearrange.' },
      { wrong: '@keyframes for opening and closing.', right: 'A transition. It turns round where it is at the moment.' },
      { wrong: '`will-change` on everything.', right: 'Only with a measured problem, and only for the time.' },
      { wrong: 'Only deleting after the fade-out.', right: 'Change the state first, let the movement follow.' },
      { wrong: 'Asking for `prefers-reduced-motion` only in CSS.', right: 'In JavaScript as well: `.animate()` does not know about it.' }
    ],
    say: [
      'First I ask what the movement explains. Then I change only transform and opacity, since with these the browser only puts finished layers together. With top or height it has to calculate the layout anew for each frame.',
      'For a list whose order changes I take FLIP: read the old places, rearrange once, read the new places, push back with transform and let it slide to zero. All reading first, then all writing.',
      'It has to be possible to interrupt it. Transitions can do this by themselves and shorten the way back. With FLIP I read the visible place and cancel the old movement before I rearrange.',
      'If whole areas change, I use View Transitions, and without support the page simply changes. With prefers-reduced-motion there is no sliding but at most a short fade, in CSS and in JavaScript. And the data never waits for the picture.'
    ],
    follow: [
      ['How do you animate the height of something that opens?', 'Honestly: height is layout, and there is no way around that. For a small area, `grid-template-rows` from `0fr` to `1fr` is good, with an inner element that has `overflow: hidden`. That works in all current browsers. Newer is `interpolate-size: allow-keywords`, with which `height: auto` becomes animatable, but there I would first check the support. In a long list with many entries below, I would rather let the area open immediately and only fade in the content. The things below are pushed away anyway, and with FLIP one can let them slide.'],
      ['FLIP with a change in size: what is different?', 'With `scale` the content is squashed too: the writing becomes flat and round corners become oval. For a short time it is hardly noticeable, with large cards it is. There are three ways out. Only move the box and fade the content. Or push the content back with the opposite scale, for each frame, as animation libraries do, and that is hard to do by yourself. Or View Transitions: they take pictures and fade between two sizes, that mostly looks right. I would begin with the first one.'],
      ['When would you take a library?', 'If there are gestures: something is thrown, springs back, follows the finger and goes on with the same speed. The speed at the moment of letting go is hard to do with CSS. Also with many movements that depend on each other. For menus, lists and changes of page the browser is enough today. Before I take one, I look at two things: how many kilobytes does it cost, and does it move things with `.animate()` or with a calculation for each frame? The second one stands still when the program has something to do.'],
      ['How do you test animations?', 'Not the movement but what is around it. Is the state right straight after the click, without waiting? Does everything end up in the right place when it changes twice in a row? Does nothing move with less movement switched on? In the tests with a browser I switch on exactly this setting, then they are quicker and do not wobble. For FLIP a small replica is enough for the calculation, as in this guide. Whether it is smooth, I look at on a cheap device, and in operation I see it in INP.'],
      ['Scrolling: may one couple a movement to it?', 'Yes, with `animation-timeline: scroll()` or `view()` it now works in CSS without JavaScript, and it runs beside the program. Support is not the same everywhere, so only as an extra, inside `@supports`. What I would avoid: changing how scrolling itself behaves, slowing it down or letting large areas move against each other. These are the movements with which people feel sick most often. If something has to be there, then only for those who have not asked for less.']
    ],
    quiz: [
      ['Why is transform cheap?', 'The browser only moves finished layers. No layout, mostly no painting.'],
      ['What do the four letters in FLIP stand for?', 'First, Last, Invert, Play.'],
      ['In which order do you do things if the list changes on the way?', 'Read the visible places, cancel old movements, rearrange, read, push back, let it slide.'],
      ['A menu is closed after 50 of 200 ms. What does a transition do?', 'It begins at the current place, and the way back takes only as long as the share of the way covered.'],
      ['Two elements have the same view-transition-name. What happens?', 'The movement is skipped, `ready` is rejected. The change itself takes place.'],
      ['What stays with prefers-reduced-motion?', 'The change, and at most a short fade. No sliding.'],
      ['Why should you not wait for transitionend?', 'It does not come if there is no movement. And the state should be right first anyway.']
    ],
    takeaways: [
      'What does the movement explain? Nothing? Leave it out.',
      'transform and opacity, everything else is dear.',
      'FLIP: work once, then slide.',
      'Read everything first, then write.',
      'Cancel before you rearrange.',
      'What opens and closes gets a transition.',
      'Less movement, in JavaScript too.',
      'The state first, the picture afterwards.'
    ],
    related: ['kanban-board', 'modern-css-production', 'custom-properties-tokens', 'event-loop', 'vitals'],
    staff: [
      'Three times and two curves with names, in one place.',
      'Never set times to 0 if somebody is waiting for transitionend.',
      'One movement for each action.',
      'Go through the product once with less movement before each release.'
    ],
    sources: [
      ['web.dev: How to create high-performance CSS animations', 'https://web.dev/articles/animations-guide'],
      ['W3C: CSS Transitions, faster reversing of interrupted transitions', 'https://www.w3.org/TR/css-transitions-1/'],
      ['MDN: View Transition API', 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API'],
      ['MDN: Web Animations API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API'],
      ['web.dev: Animating entry effects', 'https://web.dev/blog/baseline-entry-animations'],
      ['Web features: cross-document view transitions', 'https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions'],
      ['W3C: Understanding 2.3.3, Animation from interactions', 'https://w3c.github.io/wcag/understanding/animation-from-interactions.html']
    ],
    portal: {
      good: [
        'Animate only `transform` and `opacity`: finished layers are moved, no layout. For a changed order **FLIP**: read the old places, rearrange once, read the new ones, push back with `transform`, slide to `none`. First read everything, then write everything. Interrupted: read the **visible** place, then `cancel()`, then rearrange. Transitions turn round by themselves and shorten the way back, `@keyframes` begin again.',
        '**View Transitions** for whole areas: names only once, the change takes place even if the movement is skipped. Within a page in all browsers since October 2025, between pages since December 2026 (Firefox 162). `prefers-reduced-motion`: no sliding, at most a short fade, also ask in **JavaScript**. 150 to 250 ms, `ease-out`. State first, picture afterwards.'
      ],
      code: { lang: 'js', tags: ['css', 'animation', 'flip', 'waapi', 'view-transitions', 'a11y'], src: "const place = el => el.getBoundingClientRect();\nconst calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;\n\nexport function flip(list, change, time = 250) {\n  const first = new Map([...list.children].map(el => [el, place(el)]));  // visible place\n  for (const el of list.children) for (const a of el.getAnimations()) a.cancel();\n  change();                                      // rearrange, once\n  const rows = [...list.children], last = rows.map(place);   // read all, then write all\n  if (calm()) return;\n  rows.forEach((el, i) => {\n    const from = first.get(el);\n    if (!from) return el.animate({ opacity: [0, 1] }, time);\n    const dx = from.left - last[i].left, dy = from.top - last[i].top;\n    if (dx || dy) el.animate({ transform: [`translate(${dx}px, ${dy}px)`, 'none'] },\n      { duration: time, easing: 'ease-out' });\n  });\n}\n\n// The browser does it: the change always happens, the movement is an extra\nfunction view(update) {\n  if (calm() || !document.startViewTransition) return update();\n  const t = document.startViewTransition(update);\n  t.ready.catch(() => {});                       // e.g. a name twice: skipped\n  return t.updateCallbackDone;\n}" }
    }
  });
})();
