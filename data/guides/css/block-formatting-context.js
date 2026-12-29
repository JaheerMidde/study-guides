(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('block-formatting-context', {
    schema: 3,
    id: 'block-formatting-context',
    track: 'css',
    order: 18,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Block formatting context: margin collapse, floats and flow-root',
    concepts: ['css', 'layout', 'bfc', 'margin collapse', 'float'],
    goal: 'After this guide you can explain what a block formatting context is, repair three classic layout problems with one line, and say why the line helps.',
    ask: ['Why does the **margin** of a child stick out of its parent?', 'Why does a parent with only **floats** inside have no height?', 'What **creates** a block formatting context?', 'Why is `display: flow-root` better than `overflow: hidden`?'],
    plain: 'You give a heading a margin at the top, and instead of the heading the whole card moves down. Or a grey box suddenly has no height, although there is a picture in it. Both have the same cause. What is it?',
    start: {
      know: 'You know the box model, and what `display` does.',
      need: 'Think of a formatting context as a region with its own layout. Inside, elements influence each other. Across its border, they do not. All three problems in this guide are solved by drawing such a border.'
    },
    words: [
      ['Block formatting context', 'A region of the page in which blocks are laid out independently of the outside. Short: BFC.'], ['Margin collapse', 'Vertical margins that touch become one: the larger one wins, they are not added.'], ['Float', 'An element that is moved to the left or right edge, so that text flows around it.'], ['Clear', 'Makes an element begin below the floats.'], ['Clearfix', 'An old trick: an invisible element at the end that clears the floats.'], ['flow-root', 'The value of `display` that does nothing but create a new formatting context.'], ['Containing block', 'The box to which widths in percent and positions refer.'],
      ['Negative margin', 'A margin below zero. It pulls an element or its neighbours closer.']
    ],
    big: [
      { figure: 'border' },
      { word: ['Block formatting context', 'The page itself is the first one. Each element that creates a new one becomes a closed region for everything in it.'] },
      { ordered: ['**Margins** of children do not leave the region.', '**Floats** inside count for the height of the region.', 'The region does **not lie under** floats from outside, but beside them.'] }
    ],
    lesson: [
      {
        title: 'Margins that become one',
        body: [
        { word: ['Margin collapse', 'It exists so that paragraphs have even distances: between two paragraphs with 16px each there are 16px, not 32.'] },
        { play: { id: 'collapse', title: 'Try it: 20 and 30', task: 'How large is the distance between the two boxes? Then change `body` to `display: flex; flex-direction: column`.', html: '<style>\n  div { background: #dbeafe; padding: 6px; }\n  .a { margin-bottom: 20px; }\n  .b { margin-top: 30px; }\n</style>\n<div class="a">margin-bottom: 20px</div>\n<div class="b">margin-top: 30px</div>' } },
        { think: { q: 'Your answer?', a: '30px, the larger of the two. In a flex or grid container, margins never collapse, so there it would be 50px. That is one reason why `gap` is easier to understand than margins.' } }
        ]
      },
      {
        title: 'Calculate collapsed margins',
        body: [
          '"Vertical margins collapse." How large is the distance exactly? There are three rules, and you can write them as a small function:',
          { play: { id: 'margins', title: 'Try it: how large is the gap?', task: 'Try `[20, 30, -10, -25]`. Which two numbers count?', js: "function gap(margins) {                                   // all vertical margins that touch each other\n  const largest = Math.max(0, ...margins);                // the largest positive one\n  const smallest = Math.min(0, ...margins);               // the most negative one\n  return largest + smallest;\n}\nfor (const m of [[20, 30], [20, 20], [30, -10], [-10, -25], [0, 16], [20, 30, 40]]) console.log(JSON.stringify(m).padEnd(14), '->', gap(m), 'px');" } },
          { word: ['Negative margin', 'It is allowed, and it pulls things together. With 30 and -10, 20 is left. With two negative ones the larger pull wins.'] },
          'The last example shows that more than two margins can touch. An **empty** paragraph between two others is enough: its own top and bottom margins touch as well, and all of them become one.',
          'When do margins **not** collapse? Learn this list, it is asked often:',
          { table: { title: 'No collapse', head: ['Situation', 'Why'], rows: [
            ['left and right', 'the rule only applies to vertical margins'],
            ['children of flex or grid', 'another way of arranging things'],
            ['floats, `position: absolute`, `inline-block`', 'they are outside the normal flow, or have their own context'],
            ['padding, border or text in between', 'the margins do not touch'],
            ['the parent has `display: flow-root` or `overflow` other than `visible`', 'the border of a formatting context lies in between']
          ] } },
          'Why does this strange rule exist at all? For texts. If each paragraph has 16 pixels above and below, you want 16 between two of them, and not 32. For articles it is practical, for components it is a nuisance.',
          'So many teams do without margins on components. The **parent** sets the distance: `display: flex; flex-direction: column; gap: 16px`. A `gap` never collapses.',
          { think: { q: 'Two cards with `margin: 16px 0` stand in a normal list. You change the list to flex. What happens to the distance?', a: 'It becomes 32 pixels, because in flex nothing collapses. Remove the margins and use `gap: 16px`.' } }
        ]
      },
      {
        title: 'A margin that leaves its parent',
        body: [
        'Margins also collapse between a parent and its **first** or **last** child, if nothing separates them: no padding, no border, no text.',
        { play: { id: 'parent', title: 'Try it: the card moves, not the heading', task: 'Add `display: flow-root` to `.card`. Then remove it and add `padding-top: 1px`. Both help. Why?', html: '<style>\n  body { margin: 0; background: #fef9c3; }\n  .card { background: #bfdbfe; }\n  h2 { margin: 30px 0; font-size: 18px; }\n</style>\n<div class="card"><h2>I have a margin of 30px</h2></div>' } },
        { word: ['flow-root', 'It makes the card the root of a new flow. Margins from inside stay inside.'] },
        { think: { q: 'Why does the 1px padding help as well?', a: 'Then the margin of the heading does not touch the margin of the card any more. The padding lies between them. It works, but nobody understands the 1px later. `flow-root` says what is meant.' } }
        ]
      },
      {
        title: 'A parent without height',
        body: [
        { word: ['Float', 'It was made for pictures in a text. The float leaves the normal flow, so its parent does not count it for its height.'] },
        { stepper: 'float' },
        { word: ['Clear', '`clear: both` on an element behind the floats pushes it below them. The parent then reaches down to it.'] },
        { word: ['Clearfix', '`.box::after { content: ""; display: block; clear: both; }` puts such an element there with CSS.'] },
        { play: { id: 'float', title: 'Try it: the box collapses', task: 'Add `display: flow-root` to `.box`.', html: '<style>\n  .box { background: #e5e7eb; border: 2px solid #374151; }\n  .pic { float: left; width: 60px; height: 60px; background: #86efac; margin: 6px; }\n</style>\n<div class="box"><div class="pic"></div></div>\n<p>The next paragraph.</p>' } },
        { think: { q: 'Why does a new formatting context include the floats?', a: 'By definition, floats belong to the context in which they stand. If the box is a context of its own, the float is part of its content, so the height of the box must include it. If it is not, the float belongs to a context further outside.' } }
        ]
      },
      {
        title: 'Beside a float, not under it',
        body: [
        'Text flows around a float. The **box** of the paragraph, however, goes on behind it. You see this when you give the paragraph a background.',
        { play: { id: 'beside', title: 'Try it: a media object', task: 'Add `display: flow-root` to `.text`. How does the shape of the blue area change?', html: '<style>\n  .pic { float: left; width: 70px; height: 50px; background: #86efac; margin-right: 10px; }\n  .text { background: #bfdbfe; }\n</style>\n<div class="pic"></div>\n<div class="text">This text is long enough to flow around the picture and then to go on below it, over the whole width of the page, and a little bit further.</div>' } },
        { think: { q: 'Would you still build this today with a float?', a: 'No. `display: flex; gap: 10px` on the parent gives the same picture without tricks. Floats are right only for their first purpose: a picture in the middle of a text, around which the lines should flow.' } }
        ]
      },
      {
        title: 'Find the mistake with the developer tools',
        body: [
          '"There is a gap at the top, and I do not know where it comes from." Do not guess. This is the way to find it in one minute:',
          { ordered: ['**Hover** over the elements in the "Elements" panel. The browser colours margin orange, padding green and the content blue. The orange area shows you whose margin it is.', 'If the orange lies **outside** the card although it belongs to the heading inside, a margin has left its parent.', 'If a box has the **height 0** although there is something in it, all its children are floats or absolutely positioned.', 'If text begins further to the right than expected, look for a float **above** it that reaches down into this area.'] },
          { play: { id: 'find', title: 'Try it: three symptoms', task: 'Which rule repairs all three at once? Add it to `.card`.', html: "<style>\n  body { margin: 0; background: #ddd; }\n  .card { background: #8ecae6; margin-bottom: 8px; }\n  .card h3 { margin: 24px 0; }\n  .pic { float: left; width: 60px; height: 60px; background: seagreen; }\n</style>\n<div class=\"card\"><h3>1. The gap is above the card</h3></div>\n<div class=\"card\"><div class=\"pic\"></div></div>\n<div class=\"card\">2. The second card has no height, and its picture reaches into this one.</div>" } },
          'The answer is `display: flow-root`. It draws a border around the inside: margins stay in, floats are counted, and nothing reaches out.',
          'Try it as a **question** as well: if `flow-root` repairs a layout problem, it was one of these three. If it changes nothing, look elsewhere. In this way you find out quickly what kind of problem you have.',
          { think: { q: 'Old code often uses `padding-top: 1px` for this. Why not do the same?', a: 'It only helps with the margin at the top. It does nothing for floats, it shifts everything by a pixel, and nobody understands later why it is there.' } }
        ]
      },
      {
        title: 'What creates a context?',
        body: [
        { table: { title: 'The usual causes', head: ['Declaration', 'Side effect'], rows: [['`display: flow-root`', 'none. Made for this purpose'], ['`overflow: hidden`, `auto`, `scroll`', 'cuts off shadows, menus and focus rings, or shows scrollbars'], ['`display: inline-block`', 'the width shrinks to the content'], ['`position: absolute` or `fixed`', 'leaves the flow'], ['`float: left` or `right`', 'leaves the flow'], ['`contain: layout`, `content`, `strict`', 'more isolation than needed'], ['children of flex and grid containers', 'each child is one automatically']] } },
        { word: ['Containing block', 'Do not confuse the two. A new formatting context does not become the reference for `position: absolute`. For this you need `position: relative`.'] },
        { think: { q: 'For years, everybody wrote `overflow: hidden` for this. Why?', a: '`flow-root` reached all browsers only in 2020. `overflow: hidden` was the shortest way before. It works as long as nothing has to stick out of the box. A dropdown menu or a shadow is then cut off, and nobody finds the reason quickly.' } }
        ]
      }
    ],
    deeper: [
      { title: 'All rules for collapsing margins', body: [
        { list: ['Only vertical margins, only in normal flow between blocks.', 'Two positive ones: the larger wins.', 'One positive, one negative: they are added, for example 30 and -10 give 20.', 'Two negative ones: the more negative wins.', 'An empty block collapses its own upper and lower margin.'] }
      ] },
      { title: 'Other formatting contexts', body: [
        'A flex container creates a **flex** formatting context, a grid container a **grid** one. In them, there are no floats and no margin collapse at all. A line of text is an **inline** formatting context. The name always says which rules hold inside.'
      ] },
      { title: 'Not the same as a stacking context', body: [
        'A stacking context is about the order **on top of each other**: `z-index`. A block formatting context is about the arrangement **side by side and below each other**. `opacity: 0.9` creates the first one, `flow-root` the second one. Both are borders, for different things.'
      ] },
      { title: 'Isolation helps performance too', body: [
        '`contain: layout` creates a formatting context and also promises the browser that nothing inside changes the outside. So after a change in a widget, the browser needs to calculate only this widget again. For a page with many independent cards, this can be measured.'
      ] }
    ],
    walk: [
      'A comment with a picture, written so that all three problems are avoided:',
      { code: { label: 'comment.css', lang: 'css', src: '.comment {\n  display: flow-root;\n  background: var(--surface);\n}\n.comment img {\n  float: left;\n  width: 48px;\n  margin: 0 12px 8px 0;\n}\n.comment > :first-child { margin-top: 0; }\n.comment > :last-child { margin-bottom: 0; }', notes: ['**`flow-root`**: the height includes the picture, and no margin leaves the comment.', '**`float`** is right here, because long text should flow below the picture.', '**The two last rules** remove the outer margins. Otherwise they would be added to the inner distance, since they can no longer collapse.'] } },
      { play: { id: 'own', title: 'Repair it yourself', task: 'Three mistakes: the card moves down, the grey area has no height, and the footer slides next to the picture. Use one declaration.', html: '<style>\n  body { margin: 0; background: #fef9c3; }\n  .card { background: #e5e7eb; }\n  h3 { margin: 24px 0 8px; font-size: 16px; }\n  .pic { float: left; width: 70px; height: 70px; background: #86efac; }\n  .foot { background: #bfdbfe; }\n</style>\n<div class="card"><h3>Title</h3><div class="pic"></div></div>\n<div class="foot">Footer</div>', solution: '<style>\n  body { margin: 0; background: #fef9c3; }\n  .card { background: #e5e7eb; display: flow-root; }\n  h3 { margin: 24px 0 8px; font-size: 16px; }\n  .pic { float: left; width: 70px; height: 70px; background: #86efac; }\n  .foot { background: #bfdbfe; }\n</style>\n<div class="card"><h3>Title</h3><div class="pic"></div></div>\n<div class="foot">Footer</div>' } }
    ],
    mistakes: [
      { wrong: '"Margins are always added."', right: 'Vertical margins between blocks collapse to the larger one.' },
      { wrong: '`overflow: hidden` to include floats.', right: '`display: flow-root`, without cutting anything off.' },
      { wrong: 'Mixing up formatting context and stacking context.', right: 'One is about placing, the other one about `z-index`.' },
      { wrong: 'Floats for a page layout.', right: 'Flexbox and Grid.' },
      { wrong: 'Changing a list to flex and keeping the margins of the children.', right: 'In flex nothing collapses, so the distance doubles. Use `gap` and remove the margins.' }
    ],
    say: [
      'A block formatting context is a region with its own layout. Three things follow: margins of children do not collapse through its edge, it contains its floats, and it does not overlap floats outside.',
      'The clean way to create one is display flow-root. Overflow hidden does it too, but it also clips shadows and dropdowns.',
      'In practice I rarely think about it, because flex and grid items are formatting contexts already, and margins do not collapse there. I need it when a margin escapes its parent, or in older code with floats.'
    ],
    follow: [
      ['Do horizontal margins collapse?', 'No, never. Neither do margins in flex or grid containers, nor those of floats and absolutely positioned elements.'],
      ['How do you find a collapsed margin?', 'In the DevTools I hover over the elements: the orange area shows the margin. If it lies outside of the parent, it has collapsed through the edge.'],
      ['Should you prevent margin collapse in general?', 'Not in running text, there it is useful. For components I use `gap` or a rule such as `* + *` in a stack, so that a component has no outer margin of its own.'],
      ['Does `overflow: clip` create a formatting context?', 'No. It cuts off like `hidden`, but creates neither a scroll container nor a formatting context. With `flow-root` added, you get both.'],
      ['How large is the distance with margins of 30 and -10?', '20 pixels. The largest positive and the most negative one are added.'],
      ['How do you find out why there is a gap at the top?', 'In the developer tools: hovering shows the margins in orange. If it lies outside the parent although it belongs to a child, it has left its parent. `display: flow-root` on the parent proves it.']
    ],
    quiz: [
      ['Two paragraphs with `margin: 16px 0`. How large is the distance?', '16px.'],
      ['Why has a box with only floats inside no height?', 'Floats have left the flow and do not count, unless the box is a formatting context.'],
      ['Which declaration creates a formatting context without side effects?', '`display: flow-root`.'],
      ['Do margins collapse in a grid?', 'No.'],
      ['Which margins result from 30px and -10px?', '20px.'],
      ['Do the margins of flex children collapse?', 'No. Neither with each other nor with the container.']
    ],
    takeaways: [
      'A closed region for blocks.',
      'Margins stay in, floats count, foreign floats stay out.',
      '`flow-root` instead of `overflow: hidden`.',
      'Flex and grid items are contexts already.',
      'It has nothing to do with `z-index`.'
    ],
    figures: [
      { id: 'border', viewBox: '0 0 360 180', title: 'Without and with a border', desc: 'Left: the margin of the heading sticks out above the card. Right: with flow-root the margin stays inside the card.', caption: 'Yellow is the margin of the heading. On the left it moves the whole card.',
        svg: `${T(86, 16, 'without', 'd-bold d-mid')}${B(16, 26, 140, 34, 'f-yellow d-dash', 'margin')}${B(16, 62, 140, 60, 'f-blue')}${B(26, 70, 120, 36, 'f-green', 'heading')}${T(272, 16, 'with flow-root', 'd-bold d-mid')}${B(202, 26, 140, 130, 'f-blue')}${B(212, 34, 120, 34, 'f-yellow d-dash', 'margin')}${B(212, 74, 120, 36, 'f-green', 'heading')}${T(272, 142, 'card', 'd-dim d-small d-mid')}${T(86, 142, 'card', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'float', viewBox: '0 0 360 160', title: 'How the height gets lost', desc: 'Normal block gives the parent height. With float the parent collapses. With flow-root the height is back.',
        svg: frames([['f-green', 100, 'A normal block. The parent is as tall as its content.'], ['f-green', 14, 'float: left. The picture leaves the flow, and the parent has nothing left to measure.'], ['f-green', 100, 'display: flow-root on the parent. The float belongs to its content again.']].map(([c, h, t], n) => [t, `${B(30, 20, 300, h, 'f-grey')}${B(44, 30, 90, 76, c, 'picture')}${T(230, n === 1 ? 60 : 74, 'parent', 'd-text d-mid')}`])) }
    ],
    demos: [],
    prereqs: [['display-types', 'the values of `display`'], ['box-model', 'margins and the box'], ['flexbox-grid-centering', 'Flexbox and Grid']],
    related: ['box-model', 'display-types', 'z-index-stacking-contexts', 'flex-grid-overflow-debugging', 'gpu-layers-will-change-containment'],
    staff: ['Components without an outer margin: the parent decides the distances.', 'Replace old clearfix classes by `flow-root` when you touch the file.', 'Explain the reason in a comment, because `flow-root` is known to few.'],
    sources: [
      ['MDN: Block formatting context', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Block_formatting_context'],
      ['MDN: Mastering margin collapsing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing'],
      ['MDN: float', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/float']
    ],
    portal: { good: ['A block formatting context is an independent layout region: child margins do not collapse through its edge, it contains its floats, and it does not overlap outside floats.', 'Create it with `display: flow-root`. `overflow: hidden` does it too, but clips. Flex and grid items are formatting contexts already.'], code: { lang: 'css', tags: ['css', 'bfc'], src: '.card { display: flow-root; }          /* margins stay in, floats count */\n.card > :first-child { margin-top: 0; }\n.card > :last-child { margin-bottom: 0; }\n\n/* the old way, only to recognise it */\n.clearfix::after { content: ""; display: block; clear: both; }' } }
  });
})();
