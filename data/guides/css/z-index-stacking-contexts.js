(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('z-index-stacking-contexts', {
    schema: 3,
    id: 'z-index-stacking-contexts',
    track: 'css',
    order: 8,
    level: 'Medium',
    title: 'Debugging "z-index: 9999 does not work" (stacking contexts)',
    concepts: ['css', 'z-index', 'stacking context', 'layering', 'modals', 'top layer'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why a menu lies behind another element, find the element that is to blame, and repair it.',
    ask: ['Why does an element with **`z-index: 9999`** lie behind one with `z-index: 1`?', 'What is a **stacking context**, and what creates one?', 'How do you **find** the culprit?', 'Why do **`<dialog>`** and **popovers** not have this problem?'],
    plain: 'Your menu opens behind the next card. You write `z-index: 9999`. Nothing changes. What is going on?',
    start: {
      know: 'You know `position: relative` and `absolute`.',
      need: 'Almost everybody believes that the largest number is always on top. That is wrong. The numbers are only compared **within a group**. This group is called stacking context.'
    },
    words: [
      ['z-index', 'A number that decides what lies in front.'], ['Positioned', 'Has `position` other than `static`.'], ['Stacking context', 'A closed group. Numbers inside only count inside.'], ['Painting order', 'The order in which the browser draws. What comes last is on top.'], ['Isolation', '`isolation: isolate`: makes a group on purpose.'], ['Clipping', 'Cut off by `overflow: hidden`.'], ['Portal', 'React puts an element at another place in the HTML.'], ['Top layer', 'A layer above everything, for dialogs and popovers.']
    ],
    big: [
      { stepper: 'groups' },
      'Remember this one sentence: **A group is painted as one piece.** What is inside can never get out, however large its number is.'
    ],
    lesson: [
      {
        title: 'When does z-index work at all?',
        body: [
          { word: ['z-index', 'Larger numbers lie further in front. Without a number, whatever comes **later** in the HTML lies on top.'] },
          { word: ['Positioned', '`z-index` only works if the element has a `position` such as `relative`, `absolute`, `fixed` or `sticky`. Exception: children of flex and grid.'] },
          { play: { id: 'pos', title: 'Try it: the number without an effect', html: "<div class=\"a\">A</div>\n<div class=\"b\">B</div>\n\n<style>\n  div { width: 90px; height: 60px; padding: 8px; color: black; }\n  .a { background: gold; z-index: 5; }\n  .b { background: lightblue; margin: -40px 0 0 40px; }\n</style>", task: 'A has the larger number, but lies below. Add `position: relative` to `.a`.', solution: "<div class=\"a\">A</div>\n<div class=\"b\">B</div>\n\n<style>\n  div { width: 90px; height: 60px; padding: 8px; color: black; }\n  .a { background: gold; z-index: 5; position: relative; }\n  .b { background: lightblue; margin: -40px 0 0 40px; }\n</style>", height: 150 } },
          { think: { q: 'Two elements both have `z-index: 1`. Which one lies on top?', a: 'The one that comes later in the HTML.' } }
        ]
      },
      {
        title: 'The painting order',
        body: [
          { word: ['Painting order', 'The browser draws like a painter: first the back, then the front. Within one group the order is:'] },
          { ordered: ['The background of the group itself.', 'Children with a **negative** `z-index`.', 'Normal elements without `position`.', 'Positioned elements without a number or with 0.', 'Children with a **positive** `z-index`, the smallest first.'] },
          { figure: 'order' },
          'So a positioned element already lies above normal text, without any number.',
          { think: { q: 'An element has `z-index: -1` and disappears behind the page. Why?', a: 'It is drawn before all normal elements. If they have a background, it covers it.' } }
        ]
      },
      {
        title: 'What makes a group?',
        body: [
          { word: ['Stacking context', 'An element that forms a group. For the outside world, all its children lie on **its** level.'] },
          'The obvious case: `position` together with a `z-index`. But many other properties do it too, without anybody thinking of it:',
          { table: { title: 'These also create a group', head: ['Property', 'Typical place'], rows: [['`opacity` below 1', 'faded cards'], ['`transform`, `scale`, `rotate`', 'moving on hover'], ['`filter`, `backdrop-filter`', 'blurred header'], ['`position: fixed` or `sticky`', 'always, also without a number'], ['`will-change: transform`', 'well-meant for speed'], ['an animation of these properties', 'fade in while loading']] } },
          { demo: 0 },
          { think: { q: 'A card gets `transform: scale(1.02)` on hover. Why does its menu suddenly lie behind the next card?', a: 'The card becomes a group on level 0. The next card on level 0 comes later in the HTML, so it lies above, including the menu.' } }
        ]
      },
      {
        title: 'Find the culprit',
        body: [
          'Do not compare the two numbers. Compare the two **chains**. Go upwards from both elements, and write down every group.',
          { ordered: ['Menu → card 1 → page', 'Card 2 → page', 'What do they have in common? The page.', 'So compare the ones directly below it: card 1 with card 2.'] },
          'Card 1 has level 0, card 2 as well. Card 2 comes later, so it wins. The `9999` of the menu is not even looked at.',
          'This little script shows you the groups above an element. Select it in DevTools first, then `$0` is this element:',
          { lines: { title: 'in the console', lang: 'js', rows: [
            ['for (let el = $0; el; el = el.parentElement) {', '`$0` is the element that you selected in the Elements panel. The loop goes from there up to the top, one parent at a time.'],
            ['  const s = getComputedStyle(el);', 'The final values of all CSS properties of this element.'],
            ['  const why = [', 'A list of possible reasons. Each line gives a text, or `false` if it does not apply.'],
            ['    s.position !== \'static\' && s.zIndex !== \'auto\' && \'z-index \' + s.zIndex,', 'First reason: the element is positioned and has a `z-index`.'],
            ['    [\'fixed\', \'sticky\'].includes(s.position) && s.position,', '`fixed` and `sticky` always make a stacking context, even without a `z-index`.'],
            ['    s.opacity !== \'1\' && \'opacity\',', 'Any opacity below 1.'],
            ['    s.transform !== \'none\' && \'transform\',', 'Any `transform`, even one that moves nothing.'],
            ['    s.filter !== \'none\' && \'filter\',', 'Any `filter`, for example a blur.'],
            ['    s.isolation === \'isolate\' && \'isolation\',', '`isolation: isolate` makes a context on purpose.'],
            ['    s.willChange !== \'auto\' && \'will-change\',', '`will-change` can make one in advance.'],
            ['  ].filter(Boolean);', '`filter(Boolean)` throws away every `false`. Only the real reasons remain.'],
            ['  if (why.length) console.log(el, why.join(\', \'));', 'Print the element with its reasons. An element with an empty list is skipped.'],
            ['}', '']
          ] } },
          { think: { q: 'The script shows an element with `transform`. What do you do?', a: 'Ask whether it is needed. If it was an accident, remove it. Often the problem is solved with this.' } }
        ]
      },
      {
        title: 'Let a program compare the chains',
        body: [
          'The rule "compare the first ones that differ" can be written as code. Then it is clear why 9999 loses:',
          { play: { id: 'chains', title: 'Try it: who lies in front?', task: 'Give `card 1` the level 1. Then take the group away from card 1 (delete its entry).', js: "// each step: [name, level, place in the HTML]\nconst menu = [['page', 0, 0], ['card 1', 0, 1], ['menu', 9999, 2]];\nconst card2 = [['page', 0, 0], ['card 2', 0, 3]];\n\nfunction inFront(a, b) {\n  for (let i = 0; ; i++) {\n    if (!a[i]) return [b, 'lies inside the other one'];\n    if (!b[i]) return [a, 'lies inside the other one'];\n    const [nameA, levelA, placeA] = a[i], [nameB, levelB, placeB] = b[i];\n    if (nameA === nameB) continue;                                   // still the same group\n    if (levelA !== levelB) return [levelA > levelB ? a : b, 'level ' + levelA + ' against ' + levelB + ' (' + nameA + ', ' + nameB + ')'];\n    return [placeA > placeB ? a : b, 'same level, later in the HTML (' + nameA + ', ' + nameB + ')'];\n  }\n}\nconst [winner, why] = inFront(menu, card2);\nconsole.log(winner.at(-1)[0], 'is in front:', why);" } },
          'Read the output: the comparison ends at the second step, with `card 1` against `card 2`. The function never gets to the 9999. This is exactly what the browser does.',
          'In Chrome, the panel "Layers" shows the painted pieces. The extension "z-index context" names the reason for a group.',
          { think: { q: 'Card 1 now has `z-index: 1`. Is its menu above card 2?', a: 'Yes. At the second step it is 1 against 0. The whole of card 1 lies in front, with everything in it.' } }
        ]
      },
      {
        title: 'It looks similar, but it is something else',
        body: [
          { word: ['Clipping', 'If the menu is **cut off** at the edge of the card, `z-index` is not the reason. A parent has `overflow: hidden`.'] },
          { table: { title: 'Which problem is it?', head: ['What you see', 'Reason'], rows: [['The menu lies **behind** another element', 'stacking context'], ['The menu ends **exactly at an edge**', '`overflow: hidden` or `auto`'], ['The menu cannot be seen at all', 'perhaps `display`, or its size is 0']] } },
          { demo: 1 },
          { think: { q: 'How do you test quickly whether it is clipping?', a: 'Switch off `overflow` at the parents in DevTools, one after the other. If the menu appears, you have found it.' } }
        ]
      },
      {
        title: 'Repair it properly',
        body: [
          'In this order:',
          { ordered: ['**Remove** the accidental group (a `transform` or `opacity` that nobody needs).', '**Lift the card** as long as its menu is open: `.card:has(.menu:popover-open)` or a class, with `position: relative; z-index: 1`.', 'Use the **top layer** for menus and dialogs.'] },
          { word: ['Top layer', 'A layer above the whole page. An open `<dialog>` and every popover lie there. No `z-index` can get above it, and no `overflow` cuts it off.'] },
          { play: { id: 'pop', title: 'Try it: a menu in the top layer', html: "<div class=\"card\">\n  <button type=\"button\" popovertarget=\"menu\">Open menu</button>\n  <ul popover id=\"menu\"><li>Edit</li><li>Delete</li></ul>\n</div>\n<div class=\"card\">The next card, with z-index 5</div>\n\n<style>\n  .card { border: 2px solid; padding: 8px; margin-bottom: 4px; background: white; color: black; transform: scale(1); overflow: hidden; }\n  .card + .card { position: relative; z-index: 5; }\n</style>", task: 'The first card has `transform` **and** `overflow: hidden`. Open the menu all the same.', height: 190 } },
          { word: ['Isolation', 'For your own components, `isolation: isolate` is useful. The numbers inside then stay private, and cannot disturb anybody outside.'] },
          { word: ['Portal', 'Before popovers existed, React moved a menu to the end of `<body>` with `createPortal`. This also gets it out of all groups. It is still common.'] },
          { think: { q: 'Why is `z-index: 99999` not a repair?', a: 'If the number does not count, a larger one does not either. And if it does count by chance, the next person writes 999999.' } }
        ]
      },
      {
        title: 'Few levels, with names',
        body: [
          'The race of numbers arises because nobody knows which numbers exist already. So decide them once, in one place:',
          { code: { label: 'levels.css', lang: 'css', src: ":root {\n  --z-sticky: 10;      /* headers that stay at the top */\n  --z-drawer: 20;      /* side menu on the phone */\n  --z-toast: 30;       /* small messages */\n}\n.header { position: sticky; top: 0; z-index: var(--z-sticky); }\n.toast  { position: fixed; bottom: 16px; z-index: var(--z-toast); }", notes: ['There are steps of ten, so that something can come in between later.'] } },
          'Dialogs, menus and tooltips are missing in the list on purpose. They belong in the top layer (`<dialog>`, `popover`), where no number counts.',
          'And **inside** a component? There you may use 1 and 2, as long as the component is a group itself. Write `isolation: isolate` on its outer element. Then its 2 can never lie above your header.',
          { table: { title: 'Which way?', head: ['You want', 'Take'], rows: [
            ['a dialog, menu or tooltip', 'top layer'],
            ['a fixed part of the page', 'a named level'],
            ['something inside a component', 'small numbers and `isolation: isolate`']
          ] } },
          { think: { q: 'A toast message lies behind an open `<dialog>`. Which number helps?', a: 'None. The dialog is in the top layer. Make the toast a popover as well (`popover="manual"`) and show it after the dialog was opened.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Animations that never end', body: [
        'With `animation-fill-mode: both` or `forwards`, the last state is held on to. If it contains a `transform` or `opacity`, the element remains a group for ever, even if the computed value is `opacity: 1`.'
      ] },
      { title: 'Few numbers, with names', body: [
        'If you need levels, define them once: `--z-header: 10; --z-toast: 20;`. Then nobody has to guess, and there is no race of numbers.'
      ] },
      { title: 'transform and fixed', body: [
        'An element with `transform` also catches `position: fixed` inside it. The "fixed" element then sticks to this parent, not to the window.'
      ] },
      { title: 'Order in the top layer', body: [
        'There, no number counts either. Whatever was opened last lies on top.'
      ] }
    ],
    walk: [
      'The whole mistake in small. Card 1 has a menu, and an accidental `opacity`:',
      { play: { id: 'bug', title: 'Find and repair it', html: "<div class=\"card one\">\n  Card 1\n  <div class=\"menu\">Menu with z-index 9999</div>\n</div>\n<div class=\"card two\">Card 2</div>\n\n<style>\n  body { color: black; }\n  .card { position: relative; border: 2px solid black; padding: 12px; margin: 6px; background: white; }\n  .one { opacity: 0.99; }\n  .menu { position: absolute; top: 34px; left: 60px; background: gold; padding: 10px; z-index: 9999; }\n</style>", task: 'Remove one line, and the menu lies in front. Which one?', solution: "<div class=\"card one\">\n  Card 1\n  <div class=\"menu\">Menu with z-index 9999</div>\n</div>\n<div class=\"card two\">Card 2</div>\n\n<style>\n  body { color: black; }\n  .card { position: relative; border: 2px solid black; padding: 12px; margin: 6px; background: white; }\n  .menu { position: absolute; top: 34px; left: 60px; background: gold; padding: 10px; z-index: 9999; }\n</style>", height: 150 } },
      { lines: { title: 'What happens here?', lang: 'css', rows: [
        ['.one { opacity: 0.99 }', 'Card 1 becomes a group on level 0.'],
        ['.menu { z-index: 9999 }', 'Counts only inside card 1.'],
        ['.two', 'Positioned, level 0, later in the HTML: lies above the whole group.']
      ] } },
      'A test in a real browser that asks what really lies in front:',
      { code: { label: 'menu.spec.js', lang: 'js', src: "test('the menu lies in front', async ({ page }) => {\n  await page.goto('/cards');\n  await page.getByRole('button', { name: 'Open menu' }).click();\n  const inFront = await page.locator('.menu').evaluate(menu => {\n    const box = menu.getBoundingClientRect();\n    const top = document.elementFromPoint(box.left + box.width / 2, box.bottom - 4);\n    return menu.contains(top);\n  });\n  expect(inFront).toBe(true);\n});", notes: ['**`toBeVisible()` is not enough.** It does not notice that something lies above.', '**`elementFromPoint`** says which element a click would hit.'] } }
    ],
    mistakes: [
      { wrong: 'It lies behind, so the number is too small.', right: 'First ask in which group the number counts.' },
      { wrong: 'Only `z-index` creates a stacking context.', right: 'Also `opacity`, `transform`, `filter`, `fixed` and `sticky`.' },
      { wrong: 'The menu is cut off, so I need more `z-index`.', right: 'That is `overflow`. A number does not help there.' },
      { wrong: '`z-index` without `position`.', right: 'It has no effect, except in flex and grid.' },
      { wrong: 'Menus and dialogs with `z-index: 99999`.', right: 'Use popover and `<dialog>`: the top layer.' },
      { wrong: 'A larger number for a toast that lies behind a modal dialog.', right: 'Put the toast into the top layer too, for example with `popover="manual"`.' }
    ],
    say: [
      'A z-index is only compared within one stacking context. Such a group is painted as one piece. So a menu with 9999 in a card on level 0 lies behind the next card on level 0.',
      'Groups are not only created by z-index, but also by opacity, transform, filter, fixed and sticky. I compare the chains of both elements and look at the first pair below the common parent.',
      'First I remove an accidental stacking context. For menus and dialogs I use popover and dialog, because the top layer lies above everything and is not cut off. Within components I use isolation: isolate.'
    ],
    follow: [
      ['How do you see stacking contexts in DevTools?', 'Edge has a 3D view, and there are extensions. Chrome shows layers. The small script does it in most cases.'],
      ['Why did CSS not make one global number?', 'Then every component would have to know the numbers of all the others. Groups make it possible to combine foreign parts.'],
      ['When do you still need a portal?', 'For old browsers without popover, or if a library works like this.'],
      ['Does `isolation: isolate` cost speed?', 'No. It only forms a group and does nothing else.']
    ],
    quiz: [
      ['What does `z-index` need so that it works?', 'A `position` other than `static`, or a flex or grid parent.'],
      ['What is a stacking context?', 'A group whose numbers only count inside.'],
      ['Name three properties that create one by accident.', '`opacity`, `transform`, `filter`.'],
      ['Same level: who lies on top?', 'The element that comes later in the HTML.'],
      ['The menu ends exactly at the edge of the card. Reason?', '`overflow: hidden` on a parent.'],
      ['What lies above every `z-index`?', 'The top layer: `<dialog>` and popovers.'],
      ['What does `isolation: isolate` do?', 'It makes the element a group. The numbers inside can no longer disturb anybody outside.']
    ],
    takeaways: [
      'Numbers count only within their group.',
      'Compare chains, not numbers.',
      '`opacity` and `transform` create groups too.',
      'Behind: group. Cut off: `overflow`.',
      'Menus and dialogs belong in the top layer.'
    ],
    figures: [
      {
        id: 'order', viewBox: '0 0 360 190', title: 'From the back to the front',
        desc: 'Five layers from bottom to top: background, negative numbers, normal elements, positioned with 0, positive numbers.',
        caption: 'This order starts again within each group.',
        svg: `${[['positive z-index', 'f-green'], ['positioned, number 0', 'f-yellow'], ['normal elements', 'f-blue'], ['negative z-index', 'f-grey'], ['background of the group', 'f-grey']].map(([t, c], i) => `${B(70, 8 + i * 36, 220, 30, c, t)}`).join('')}${T(36, 28, 'front', 'd-dim d-small d-mid')}${T(36, 172, 'back', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'groups', viewBox: '0 0 360 200', title: 'Why 9999 loses against 1',
        desc: 'Two groups: A with level 1 and a menu 9999, B with level 2 and a button 1. First A is compared with B. B wins, so also its button lies above the menu.',
        svg: frames([
          ['Two groups. In A there is a menu with 9999, in B a button with 1.', `${B(8, 20, 164, 120, 'f-blue', '')}${T(20, 42, 'Group A: 1', 'd-bold')}${B(24, 60, 132, 60, 'f-green', 'menu', 'z-index 9999')}${B(188, 20, 164, 120, 'f-yellow', '')}${T(200, 42, 'Group B: 2', 'd-bold')}${B(204, 60, 132, 60, 'f-green', 'button', 'z-index 1')}`],
          ['The browser first compares the groups: 1 against 2. B lies in front.', `${B(8, 20, 164, 120, 'f-blue', '')}${T(20, 42, 'Group A: 1', 'd-bold')}${B(24, 60, 132, 60, 'f-grey', 'menu', '9999 does not count')}${B(188, 20, 164, 120, 'f-yellow', '')}${T(200, 42, 'Group B: 2', 'd-bold')}${B(204, 60, 132, 60, 'f-grey', 'button', '1 does not count')}${T(180, 170, '1 loses against 2', 'd-bold d-mid')}`],
          ['So the whole of B lies above the whole of A. Also above the menu.', `${B(30, 14, 200, 120, 'f-blue', '')}${T(42, 36, 'Group A: 1', 'd-bold')}${B(46, 50, 160, 60, 'f-green', 'menu', '9999')}${B(140, 84, 200, 100, 'f-yellow', 'Group B: 2', 'lies above everything')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Two groups',
        intro: 'The menu is in card A. Which of your numbers has an effect?',
        markup: `<div class="demo-controls"><label>Level of card A <input type="number" class="zg-a" value="0" min="0" max="9"></label><label>Menu in A <input type="number" class="zg-m" value="9999"></label><label>Level of card B <input type="number" class="zg-b" value="1" min="0" max="9"></label></div><div class="demo-stage zg-s"><div class="zg-ca">Card A<div class="zg-cm">Menu</div></div><div class="zg-cb">Card B</div></div><p class="demo-readout zg-r" aria-live="polite"></p>`,
        css: `.zg-s{position:relative;height:150px;isolation:isolate}.zg-ca,.zg-cb,.zg-cm{position:absolute;border:2px solid var(--line);border-radius:8px;padding:8px;background:var(--card)}.zg-ca{left:8px;top:8px;width:120px;height:70px}.zg-cm{left:40px;top:34px;width:110px;height:50px;background:var(--accent);color:var(--card)}.zg-cb{left:110px;top:60px;width:130px;height:60px;text-align:right}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = +$('.zg-a').value || 0, b = +$('.zg-b').value || 0; $('.zg-ca').style.zIndex = a; $('.zg-cb').style.zIndex = b; $('.zg-cm').style.zIndex = +$('.zg-m').value || 0; G.put($('.zg-r'), 'Compared are ' + a + ' and ' + b + '. ' + (a > b ? 'Card A lies in front, with its menu.' : a === b ? 'Equal: B comes later in the HTML and lies in front.' : 'Card B lies in front of everything in A, whatever number the menu has.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Change the number of the menu as much as you like. Only the levels of the cards count.'
      },
      {
        title: 'Behind or cut off?',
        intro: 'Read what is seen and choose the reason.',
        markup: `<div class="demo-stage"><b class="bc-q"></b></div><div class="demo-controls"><button type="button" data-a="s">Stacking context</button><button type="button" data-a="o">overflow</button><button type="button" class="bc-n">Next</button></div><p class="demo-readout bc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The menu ends exactly at the lower edge of the card', 'o', 'Cut off exactly at an edge: a parent has overflow hidden or auto.'], ['The menu lies behind the next card, which covers a part of it', 's', 'Something else is drawn above. Compare the chains.'], ['Since the card moves on hover, the menu lies behind', 's', 'transform has created a group.'], ['The list can be scrolled, and the menu appears only when you scroll inside it', 'o', 'The menu lies in a scroll container.']]; let at = 0;
          function draw() { G.put($('.bc-q'), Q[at][0]); G.put($('.bc-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.bc-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.bc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A popover solves both cases at once.'
      }
    ],
    prereqs: [['css-layout', '`position` and its values'], ['specificity', 'which rule applies'], ['custom-modal-overlay', 'what a dialog needs']],
    related: ['custom-modal-overlay', 'uselayouteffect-tooltip-flicker', 'keyboard-navigation-focus', 'gpu-layers-will-change-containment', 'accessible-modal-dialog-element'],
    staff: [
      'Isolate components, and keep only two or three named layers for the page.',
      'Lint raw numbers in `z-index`.',
      'Give code from others a container with a layer of its own.',
      'Test menus with `elementFromPoint`, because "visible" does not mean "in front".'
    ],
    sources: [
      ['W3C: CSS Positioned Layout Level 4, painting order and top layer', 'https://drafts.csswg.org/css-position-4/'],
      ['W3C: CSS 2, Appendix E, stacking contexts', 'https://www.w3.org/TR/CSS2/zindex.html'],
      ['W3C: Web Animations, fill modes and stacking contexts', 'https://drafts.csswg.org/web-animations-1/'],
      ['W3C: CSS Will Change Level 1', 'https://drafts.csswg.org/css-will-change-1/'],
      ['W3C: CSS Conditional Rules Level 5, container-type', 'https://drafts.csswg.org/css-conditional-5/#container-type'],
      ['W3C: CSS View Transitions Level 1', 'https://drafts.csswg.org/css-view-transitions-1/'],
      ['MDN: Stacking context', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context'],
      ['MDN: Document.elementFromPoint', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint'],
      ['Web platform status: anchor positioning', 'https://webstatus.dev/features/anchor-positioning'],
      ['Chrome for Developers: the top layer in DevTools', 'https://developer.chrome.com/blog/top-layer-devtools'],
      ['Microsoft Edge: the 3D View tool', 'https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/3d-view/']
    ],
    portal: {
      good: ['A `z-index` counts only inside its stacking context. Compare the chains of contexts of both elements; the first pair below the last shared context decides.', 'Remove accidental contexts (`transform`, `opacity`, `will-change`, animations with `both`), isolate components, and use `popover` or `<dialog>` for what must be on top.'],
      code: { lang: 'css', tags: ['css', 'z-index', 'stacking context'], src: "/* .card has opacity below 1: it is a group on level 0,\n   so the 9999 counts only inside the card */\n.card { opacity: 0.99; }\n.menu { position: absolute; z-index: 9999; }\n\n/* better: <ul popover> lies in the top layer, above everything */\n.menu:popover-open { margin: 0; }" }
    }
  });
})();
