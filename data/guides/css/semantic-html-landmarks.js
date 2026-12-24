(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: Elsie's focus on the slot list. at = index of the focused thing (-1 none).
  const fr = (keys, at, kind, note, k = 'd-text') => {
    const items = [['Skip link', 30], ['Find an item', 180], ['10:00 full', 330], ['10:20', 480], ['10:40', 612]];
    return `${T(360, 22, keys, 'd-dim d-mid')}${items.map(([n, x], i) => {
      const slot = i > 1, fill = i === at ? 'f-yellow' : slot && kind === 'div' ? 'f-red' : i === 2 ? 'f-none d-dash' : slot ? 'f-green' : 'f-grey';
      return B(x, 46, i === 4 ? 96 : 120, 48, fill, [n, 'd-small']) + (i === at ? T(x + (i === 4 ? 48 : 60), 116, 'focus', 'd-warn d-mid d-small') : '');
    }).join('')}${T(360, 154, note, k + ' d-mid')}${T(360, 182, kind === 'div' ? 'slots made of div' : 'slots made of button', S + ' d-mid')}`;
  };

  registerGuide('semantic-html-landmarks', {
    schema: 2,
    id: 'semantic-html-landmarks', track: 'css', order: 1, level: 'Easy',
    title: 'Semantic HTML5 landmarks, and button vs clickable div',
    concepts: ['html', 'semantics', 'accessibility', 'landmarks', 'buttons'],
    verified: '2026-12-24',
    goal: 'A town recycling centre has a page for its visitors: what goes where, when it is open, and a form to book a slot. It looks tidy. A visitor who uses only the keyboard cannot book, and one who uses a screen reader cannot find the opening times without listening to the whole page. By the end of this guide you will know which elements create **landmarks** and on what conditions, why a `<div>` with a click is not a button, and how to check both in your own browser.',
    question: ['Semantic HTML5 landmarks, and button vs clickable div.'],
    ask: [
      'What does **semantic** HTML mean, and which elements create which **landmarks**?',
      'When is a `<header>`, `<section>` or `<form>` **not** a landmark?',
      'What does a `<button>` give you that a `<div>` with a click does **not**?',
      'How do you **check** what a screen reader will be told?'
    ],
    plain: 'A page is not only a picture. The browser also builds a list of what every part is. Some people use that list instead of their eyes. How do you write HTML so that the list is right, and why is a real button better than a box that looks like one?',
    expects: [
      'That you name the **landmark roles** and the elements that give them.',
      'That you know the **conditions**: header, footer, aside, section and form change with their place or their name.',
      'That you can say how screen reader users **move** through a page, by headings and by landmarks.',
      'That you list what a **native button** does, including the timing of Enter and Space.',
      'That you **test** the result and do not only trust the tag names.'
    ],
    words: [
      ['Semantic HTML', 'Choosing the element by what the content is, not by how it looks.'],
      ['Element', 'One part of the HTML, such as a `<nav>` or a `<button>`.'],
      ['Role', 'What a part of the page is for, as the browser tells it to other programs: button, link, heading, navigation.'],
      ['Landmark', 'A role that marks a large region of the page, so that people can jump to it.'],
      ['Accessible name', 'The words that belong to a part: the text of a button, the label of a field, the `aria-label` of a menu.'],
      ['Accessibility tree', 'The list of roles and names that the browser builds from your page.'],
      ['Screen reader', 'A program that reads the page aloud or shows it in Braille.'],
      ['Focus', 'The one part of the page that the keyboard is working with at this moment.'],
      ['Tab order', 'The order in which the Tab key moves the focus.'],
      ['Skip link', 'The first link of a page. It jumps over the menu to the main content.'],
      ['Sectioning content', 'The four elements `<article>`, `<aside>`, `<nav>` and `<section>`.'],
      ['ARIA', 'Attributes such as `role` and `aria-label` that change what the accessibility tree says.'],
      ['Submit button', 'The button that sends a form. A `<button>` is one unless you say otherwise.'],
      ['Forced colours', 'A mode of the operating system that replaces the colours of a page with a few chosen ones, for high contrast.']
    ],
    prereqs: [
      ['html-basics', 'how elements, headings and links work'],
      ['accessibility-basics', 'why names, the keyboard and testing matter'],
      ['css-basics', 'how a class changes the look of an element']
    ],
    analogy: {
      title: 'the signs at the recycling centre',
      paras: [
        'At the real recycling centre there is a big sign at the gate, a board that says which container takes what, a notice with the opening times, and a counter where you book. You look up and walk to the one you need. You do not read every word on the site first.',
        'Now imagine that all signs are painted over in one colour and only the words remain. A person who sees can still guess. A person who must have the signs read to them has to hear everything from the gate to the exit. **Landmarks** are those signs. And a `<div>` that looks like a button is a painting of a door handle: it looks right, and some visitors can never open the door.'
      ]
    },
    figures: [
      {
        id: 'page', viewBox: '0 0 720 392', title: 'The visitor page and its nine landmarks',
        desc: 'A drawing of the page. At the top a header, which is the banner, holds the navigation named Main. The main area holds a search, the region Opening times, the form Book a slot and the complementary area Before you come. At the bottom the footer, which is contentinfo, holds the navigation named Footer.',
        caption: 'Nine landmarks. A person can jump from one to the next instead of hearing the page from top to bottom.',
        svg: `<rect class="f-none d-dash" x="10" y="8" width="700" height="376" rx="10"/>
          ${B(24, 20, 672, 58, 'f-blue')}${T(36, 42, 'header: banner', 'd-bold')}${B(420, 30, 262, 38, 'f-cyan', ['nav "Main": navigation', 'd-small'])}
          ${B(24, 88, 672, 224, 'f-grey')}${T(36, 110, 'main: main', 'd-bold')}
          ${B(36, 122, 318, 74, 'f-green', ['search: search', 'd-bold'], ['inside "What goes where"', S])}${B(366, 122, 318, 74, 'f-purple', ['section: region', 'd-bold'], ['"Opening times"', S])}
          ${B(36, 208, 318, 92, 'f-yellow', ['form: form', 'd-bold'], ['"Book a slot"', S])}${B(366, 208, 318, 92, 'f-orange', ['aside: complementary', 'd-bold'], ['"Before you come"', S])}
          ${B(24, 322, 672, 50, 'f-pink')}${T(36, 352, 'footer: contentinfo', 'd-bold')}${B(420, 328, 262, 38, 'f-cyan', ['nav "Footer": navigation', 'd-small'])}`
      },
      {
        id: 'place', viewBox: '0 0 720 228', title: 'The same header in three places',
        desc: 'Three boxes. A header directly in the body is the banner landmark. A header inside a div in the body is still the banner. A header inside an article about batteries is only a section header and not a landmark.',
        caption: 'A `<div>` changes nothing. An `<article>`, `<aside>`, `<nav>`, `<section>` or `<main>` around it does.',
        svg: `${[['body', 'header', 'banner', 'a landmark', 'f-green', 'd-good'], ['body &gt; div', 'header', 'banner', 'still a landmark', 'f-green', 'd-good'], ['article', 'header', 'sectionheader', 'not a landmark', 'f-grey', 'd-warn']].map(([w, el, role, say, k, c], i) => { const x = 14 + i * 236; return `${B(x, 20, 220, 108, 'f-none d-dash')}${T(x + 110, 44, w, M + ' d-mid')}${B(x + 40, 60, 140, 46, 'f-blue', ['&lt;' + el + '&gt;', M])}${A(`M${x + 110} 128 V150`)}${B(x + 20, 156, 180, 40, k, [role, M])}${T(x + 110, 216, say, c + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'tree', viewBox: '0 0 720 244', title: 'What the accessibility tree is told',
        desc: 'Two rows. A button element with the text 10:20 appears in the tree with the role button, the name 10:20 and is focusable. A div with the same look and a click handler appears as generic text: no button role and not focusable.',
        caption: 'Both look the same on the screen. Only one of them is a button in the tree.',
        svg: `${T(120, 26, 'you write', 'd-title d-mid')}${T(520, 26, 'the tree says', 'd-title d-mid')}
          ${B(14, 46, 230, 66, 'f-blue', ['&lt;button&gt;10:20&lt;/button&gt;', M])}${A('M244 79 H296', '-good')}${B(304, 46, 400, 66, 'f-green', ['role: button, name: 10:20', 'd-bold'], ['can take the focus', S])}
          ${B(14, 146, 230, 66, 'f-blue', ['&lt;div&gt;10:20&lt;/div&gt;', M], ['with a click handler', S])}${A('M244 179 H296', '-bad')}${B(304, 146, 400, 66, 'f-red', ['role: generic, only the text 10:20', 'd-bold'], ['cannot take the focus', S])}${T(360, 236, 'a click handler does not change the role', 'd-dim d-mid')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 226', title: 'When a button acts: Enter and Space',
        desc: 'Two time lines. For Enter the click happens at the moment the key goes down, and holding the key repeats it. For Space nothing happens when the key goes down and the click happens when the key comes up.',
        caption: 'Time runs to the right. **Enter** acts on the way down, **Space** on the way up.',
        svg: `${T(12, 60, 'Enter', 'd-bold')}${T(12, 156, 'Space', 'd-bold')}
          ${A('M90 56 H700')}${A('M90 152 H700')}
          ${B(130, 30, 170, 52, 'f-green', ['key goes down', 'd-small'], ['click', 'd-bold'])}${B(470, 30, 170, 52, 'f-grey', ['key comes up', 'd-small'], ['nothing', S])}
          ${B(130, 126, 170, 52, 'f-grey', ['key goes down', 'd-small'], ['nothing', S])}${B(470, 126, 170, 52, 'f-green', ['key comes up', 'd-small'], ['click', 'd-bold'])}
          ${T(385, 204, 'Press Space, Tab away, let go: no click. You can still change your mind.', 'd-dim d-mid')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 236', title: 'Link, button, or neither?',
        desc: 'A decision drawing. The question is: what happens when somebody activates it? If the address changes, or a place or file opens, use a link with href. If something happens here, such as booking or opening a list, use a button. If nothing happens, use plain text.',
        caption: 'Choose by what **happens**, and then make it look as you like with CSS.',
        svg: `${B(180, 12, 360, 46, 'f-grey', ['What happens when you use it?', 'd-bold'])}
          ${A('M270 58 L130 100')}${A('M360 58 V100')}${A('M450 58 L590 100')}
          ${T(130, 126, 'you go somewhere', 'd-mid d-small')}${T(360, 126, 'something happens here', 'd-mid d-small')}${T(590, 126, 'nothing', 'd-mid d-small')}
          ${B(30, 142, 200, 50, 'f-blue', ['&lt;a href&gt;', M])}${B(260, 142, 200, 50, 'f-green', ['&lt;button&gt;', M])}${B(490, 142, 200, 50, 'f-grey', ['text, div or span', 'd-small'])}
          ${T(130, 216, 'See the map', S + ' d-mid')}${T(360, 216, 'book 10:20', S + ' d-mid')}${T(590, 216, 'the address line', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'elsie', viewBox: '0 0 720 198', title: 'Elsie tries to book 10:20 with the keyboard',
      desc: 'Seven frames. Elsie presses Tab and reaches the skip link. She presses Enter and lands in the main content. In the first version the slots are div elements: the Tab key passes them all and there is no way to book. In the repaired version they are buttons: Tab skips the disabled 10:00 and stops at 10:20. Enter books it.',
      svg: `<g class="step-frame" data-caption="Step 1: Elsie cannot use a mouse well, so she uses the keyboard. Her first Tab lands on the skip link at the top of the page.">${fr('press Tab', 0, 'div', 'focus on the skip link')}</g>
        <g class="step-frame" data-caption="Step 2: she presses Enter and the focus moves into the main content. Her next Tab reaches the search field, Find an item, just before the booking area.">${fr('press Enter, then Tab', 1, 'div', 'on the search field, before the slots')}</g>
        <g class="step-frame" data-caption="Step 3: the slots are div elements with a click handler. Tab does not stop on them. The focus passes to whatever can take it after them.">${fr('press Tab again', -1, 'div', 'the focus passes all three slots', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: Enter and Space have nothing to press. Elsie can see 10:20 and she cannot book it.">${fr('press Enter or Space', -1, 'div', 'nothing happens: she cannot book', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the slots are now real buttons. The full slot 10:00 is disabled, so Tab skips it and stops on 10:20.">${fr('repaired page: Tab', 3, 'button', 'focus on 10:20. The full slot is skipped', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: she presses Enter. A button acts as soon as the key goes down, and the form is sent with the value 10:20.">${fr('press Enter', 3, 'button', 'click, then the form is sent: slot=10:20', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: she moves on with Tab to 10:40 and tries Space. It works too, but the click comes when she lets go of the key. Nothing was added to make this work.">${fr('Tab, then press Space and let go', 4, 'button', '10:40 is pressed the same way, on release', 'd-good')}</g>`
    }],
    bigPicture: [
      'The browser turns your HTML into two things. One is the picture on the screen, which CSS controls. The other is the **accessibility tree**, a list of roles and names that screen readers and other tools use. CSS can make a `<div>` look like anything. It cannot give the tree a button.',
      { figure: 'page' },
      'The visitor page is used by two more people than the designer had in mind. **Elsie** has a tremor and uses the keyboard. **Rashid** is blind and uses a screen reader. **Mina** builds the page. The guides `web/html-basics` and `web/accessibility-basics` show how to start. This one looks closely at landmarks and at buttons.',
      'One word of warning about the tools. Semantic elements are the easy part of accessibility and only a part of it. Contrast, labels and messages that change are covered in `web/accessibility-basics`.'
    ],
    stepsIntro: ['Read the page first as a list of regions, and then as a set of controls. All the roles in this guide were read from the accessibility tree of Chrome.'],
    steps: [
      {
        title: 'choose the element by what it is',
        body: [
          'Mina first built everything with `<div>`: a `<div class="header">`, a `<div class="nav">`, a `<div class="btn">`. The page looked right. But a class name is a private note. The browser does not read `class="nav"` as "navigation".',
          'A **semantic** element says what its content is. `<nav>` says: this is a menu. `<button>` says: this can be pressed. `<h2>` says: a part of the page starts here. The browser turns these into roles, and tools can use them. You pay nothing extra for this, because you have to write some element anyway.',
          'A `<div>` is still correct when you need a box **only for design**, for example a wrapper that puts two columns side by side. Its role is `generic`, which means "no meaning".',
          { figure: 'tree' },
          'The rule for the whole page: use an element for its meaning, then change the look with CSS. Never choose a heading level for its size or a `<div>` because a button is hard to style.'
        ]
      },
      {
        title: 'give the large areas landmarks',
        body: [
          'A **landmark** is a region that people can jump to. A screen reader offers a list of them, or a key for the next one (in NVDA the D key). The roles and the usual elements are these.',
          { table: { title: 'Elements and their landmark roles', head: ['Element', 'Role', 'Condition'], rows: [['`<header>`', 'banner', 'not inside article, aside, main, nav or section'], ['`<nav>`', 'navigation', 'always'], ['`<main>`', 'main', 'always; use one that is shown'], ['`<aside>`', 'complementary', 'inside article, aside, nav or section: only with a name'], ['`<footer>`', 'contentinfo', 'not inside article, aside, main, nav or section'], ['`<section>`', 'region', 'only with a name'], ['`<form>`', 'form', 'a landmark only with a name'], ['`<search>`', 'search', 'always']], note: 'A name comes from `aria-labelledby`, `aria-label`, or (less good) `title`. The text inside a region is not its name.' } },
          'The page of the recycling centre ends up with **nine**: banner, navigation "Main", main, search, region "Opening times", form "Book a slot", complementary "Before you come", contentinfo and navigation "Footer". The "What goes where" section has a heading but no name, so it is not one of them. That is fine. Not every part must be a landmark, and a list with forty entries helps nobody.',
          'The `<search>` element is new compared with the others. All major browsers have had it since October 2023. Before that, people wrote `role="search"` on a `<form>` or a `<div>`.'
        ]
      },
      {
        title: 'know when a header or a form does not count',
        body: [
          'The same element can have different roles in different places. A `<header>` at the top of the page is the banner of the site. A `<header>` inside an `<article>` is only the top of that article, and there may be many of them.',
          { figure: 'place' },
          'The same is true for `<footer>`. In Chrome the inner ones appear as `sectionheader` and `sectionfooter`, which are not landmarks. A `<div>` around them changes nothing, because a `<div>` has no meaning.',
          '`<aside>` works differently. Directly in the page or in `<main>` it is complementary. Inside an `<article>`, `<aside>`, `<nav>` or `<section>` it counts only when it has a name; without one it is `generic`.',
          'For `<section>` and `<form>`, the name decides. A `<section>` with a heading but no `aria-labelledby` is `generic`. Put the heading\'s `id` in `aria-labelledby`, and it becomes a **region** with the heading as its name. For a form, the standard says not to treat it as a landmark without a name. Chrome still shows an unnamed form with the role `form` in its tree, so look at the name too.',
          'Several menus need different names. Mina writes `<nav aria-label="Main">` and `<nav aria-label="Footer">`. Then Rashid can tell them apart. Do not write "navigation" in the label, because the screen reader says the role already: `aria-label="Main navigation"` is read as "Main navigation, navigation".'
        ]
      },
      {
        title: 'tell article, section and div apart',
        body: [
          'These three are easy to mix up. Ask what the content is.',
          { table: { title: 'Which container?', head: ['Element', 'Use it when', 'On the page'], rows: [['`<article>`', 'the content makes sense on its own, away from this page', 'the card about batteries'], ['`<section>`', 'it is one part of a whole, with a heading', 'What goes where, Opening times'], ['`<div>`', 'you only need a box for styling', 'a row that holds two cards']], note: 'A simple test for article: could it be copied into another page or a newsletter and still be understood?' } },
          'An `<article>` is **not** a landmark. Some screen readers let people jump from article to article, which helps in a list of news or products.',
          'One thing surprises many people: these elements do not create an outline by themselves. An `<h1>` inside a `<section>` is still a level 1 heading. The level comes only from the number in the tag, so choose `<h2>` and `<h3>` yourself.'
        ]
      },
      {
        title: 'see how somebody moves through the page',
        body: [
          'Rashid does not listen from the top. A screen reader has keys for jumps: in NVDA, H goes to the next heading and D to the next landmark. In a large survey of screen reader users by WebAIM (2024), most said that on a long page they look for information by the **headings** first (71.6%), and only a few (3.7%) by landmarks. So headings matter most, and landmarks add a second way.',
          'For Rashid to find the opening times, the text "Opening times" must be a real `<h2>`, not a `<div>` with big bold letters. Keep one `<h1>` for the subject of the page and do not skip levels.',
          'Elsie has no such keys. She moves with Tab, one control after the other. The menu comes first on every page, so Mina adds a **skip link** as the very first thing: `<a class="skip" href="#main">Skip to main content</a>`. The link may be hidden until it has the focus, but it must not be `display: none`, because then it cannot take the focus at all.',
          'The target has `id="main"` and `tabindex="-1"`. With `tabindex="-1"` the focus really moves to `<main>`. It was tried in Chrome without it too: the focus stayed on the page as a whole, though the next Tab still went to the first control inside main. Older browsers were less helpful, so keep the attribute.',
          { callout: { kind: 'warn', paras: ['A landmark is not a replacement for a skip link. Most browsers give sighted keyboard users no key for landmarks.'] } }
        ]
      },
      {
        title: 'pick a link or a button, and say which type',
        body: [
          'The rule is one sentence: **a link goes somewhere, a button does something**. "See the map" opens another place, so it is `<a href="/map">`. "10:20" books a slot, so it is a `<button>`.',
          { figure: 'choose' },
          'The difference is not only about roles. A link can be opened in a new tab, copied and bookmarked. Enter opens it, and Space does **not** open it: Space scrolls the page, as it does elsewhere. A link written as `<a href="#">` with a script that books a slot looks like a link to the tree and behaves like neither. An `<a>` without `href` is not even a link: it cannot take the focus.',
          'A button has a `type`. The default is `submit`, which sends the surrounding form. That is right for the slot buttons. For a button that only opens a help text, write `type="button"`, or one click sends the form by surprise. A wrong word, such as `type="buton"`, also means submit. There is also `type="reset"`, which empties the form; it is rarely a good idea.',
          'A form also has a hidden feature: pressing Enter in a text field presses its **first** submit button. If that button is disabled, nothing is sent. So put the main button first.'
        ]
      },
      {
        title: 'get everything from a real button, and check it',
        body: [
          'Now look at what Mina gets when she writes `<button>` and what she would have to build for a `<div>`.',
          { stepper: 'elsie' },
          { figure: 'keys' },
          { table: { title: 'A real button against a div with a click', head: ['What', '`<button>`', '`<div>` with a click'], rows: [['Tab stops on it', 'yes', 'no'], ['Role in the tree', 'button', 'generic'], ['Enter', 'click when the key goes down', 'nothing'], ['Space', 'click when the key comes up', 'nothing'], ['`disabled`', 'no focus, no click', 'the attribute has no effect'], ['Sends a form', 'yes, by default', 'no'], ['Forced colours', 'gets the button colours of the system', 'gets the colours of plain text']], note: 'Tried in Chrome. A mouse click works on both, which is why the mistake often stays hidden.' } },
          'You can rebuild this. It needs `role="button"`, `tabindex="0"`, a handler for Enter on keydown and one for Space on keyup, `preventDefault` so that Space does not scroll, a check for a disabled state, and for a form a call that sends it. The code in the examples below does most of it, and it is still **not** the same: the form, the disabled state and the system colours are not there for free. ARIA changes only what the tree says. It never adds behaviour.',
          { callout: { kind: 'warn', paras: ['In forced colours mode the browser removes `box-shadow`. A focus ring drawn with a shadow disappears, and a button with `border: 0` and only a background colour loses its shape. Use `outline` for focus and `border: 2px solid transparent`: the border is invisible normally and shows in this mode.'] } },
          'To check: open the developer tools, select the element, and open the **Accessibility** tab next to Styles. It shows the role and name of that element. The tab also has a switch, "Show accessibility tree", that replaces the HTML view with the whole tree. Then put the mouse away and Tab through the page.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Questions to ask about any page' },
      { ordered: ['Is there one `<main>`, and a `<header>` and `<footer>` for the site?', 'Do headings read like a table of contents?', 'Do two menus have different names?', 'Can every thing that reacts to a click also be reached with Tab and pressed with Enter or Space?', 'Does the accessibility tree show the role you expect?'] }
    ],
    staffIntro: 'A staff-level answer goes beyond the list of elements: how a team keeps this right over time, what a custom component costs, and where the standard and the browser differ.',
    staffPoints: [
      { title: 'Fix it in the shared components', body: [
        'A team writes one `Button` and one `Link` on the native elements and forbids the rest. Then no screen can ship a div button, and a fix reaches every page at once. A lint rule that rejects a click handler on a `<div>` stops the old habit coming back.',
        { callout: { kind: 'staff', paras: ['Review the component API too. If `Button` takes a `href`, make it render an `<a>`, so that the element always follows what happens.'] } }
      ] },
      { title: 'Count the cost of a custom control', body: [
        'A rebuilt button is a small promise that somebody must keep for years: keys, disabled state, forms, forced colours. A `<select>` or a date field rebuilt by hand is far more expensive. When a design wants something that HTML has no element for, take a tested library or follow the W3C ARIA patterns, and test it with real users.'
      ] },
      { title: 'Know what you cannot see from the code', body: [
        'The tag name is only a promise. An `aria-hidden` on a parent, or a later script, can change what reaches the tree, and Chrome shows an unnamed form as `form` although it is no landmark. So the accessibility tree, and then a real screen reader, decide.'
      ] },
      { title: 'Treat landmarks as a design decision', body: [
        'Decide the regions and the heading outline together with the designer, before the code. If a page has six navigation menus, naming them is a patch; asking why there are six is the real work.'
      ] }
    ],
    walks: [
      { label: 'visit.html: the page with its landmarks', lang: 'html',
        code: `<!doctype html>
<!-- visit.html: the visitor page of Mill Road Recycling Centre -->
<html lang="en">
<title>Visit | Mill Road Recycling Centre</title>
<body>
  <a class="skip" href="#main">Skip to main content</a>
  <header>
    <p>Mill Road Recycling Centre</p>
    <nav aria-label="Main">
      <a href="#items">What goes where</a>
      <a href="#times">Opening times</a>
      <a href="#book">Book a slot</a>
    </nav>
  </header>

  <main id="main" tabindex="-1">
    <h1>Visit the recycling centre</h1>

    <section id="items">
      <h2>What goes where</h2>
      <search>
        <label for="item">Find an item</label>
        <input id="item" type="search">
      </search>
      <article>
        <header><h3>Batteries</h3></header>
        <p>Red box by the gate. Never in the general waste.</p>
      </article>
    </section>

    <section id="times" aria-labelledby="times-h">
      <h2 id="times-h">Opening times</h2>
      <p>Tuesday to Saturday, 08:00 to 17:00.</p>
    </section>

    <form id="book" aria-labelledby="book-h">
      <h2 id="book-h">Book a slot</h2>
      <button name="slot" value="10:00" disabled>10:00 full</button>
      <button name="slot" value="10:20">10:20</button>
      <button name="slot" value="10:40">10:40</button>
    </form>

    <aside aria-labelledby="before-h">
      <h2 id="before-h">Before you come</h2>
      <p>Bring proof of your address.</p>
    </aside>
  </main>

  <footer>
    <nav aria-label="Footer">
      <a href="/contact">Contact</a>
      <a href="/privacy">Privacy</a>
    </nav>
  </footer>
</body>
</html>`,
        notes: [
          'The skip link is the first element of the page. `tabindex="-1"` lets the focus move into `<main>`.',
          'The site `<header>` and `<footer>` are direct children of the body, so they are banner and contentinfo. The `<header>` inside the `<article>` is only the article\'s top.',
          '`aria-labelledby` points at a heading. It turns the opening times into a region and the form into a form landmark.',
          'The full slot has `disabled`. The other two are submit buttons and send `slot` with their value.'
        ] },
      { label: 'what the accessibility tree of Chrome showed for it', lang: 'text',
        code: `banner
  navigation "Main"
main
  heading "Visit the recycling centre" (level 1)
  heading "What goes where" (level 2)
  search
  article
    sectionheader
      heading "Batteries" (level 3)
  region "Opening times"
  form "Book a slot"
    button "10:00 full" (disabled)
    button "10:20"
    button "10:40"
  complementary "Before you come"
contentinfo
  navigation "Footer"`,
        notes: [
          'This is shortened: paragraphs, links and some headings are left out.',
          'Nine landmarks are in the list. `article` and `sectionheader` are shown but are not landmarks.',
          'The disabled slot is still listed, so a screen reader user can learn that 10:00 is full.'
        ] },
      { label: 'fake-button.js: what it takes to rebuild one', lang: 'js',
        code: `// fake-button.js: what a <div> needs before it behaves like a button.
// Markup: <div class="book" role="button" tabindex="0">10:20</div>
function makeButton(el, action) {
  const off = () => el.getAttribute('aria-disabled') === 'true';

  el.addEventListener('click', () => {
    if (!off()) action();
  });
  el.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      el.click();               // Enter acts when the key goes down
    }
    if (event.key === ' ') {
      event.preventDefault();   // or the page scrolls
    }
  });
  el.addEventListener('keyup', event => {
    if (event.key === ' ') {
      event.preventDefault();
      el.click();               // Space acts when the key comes up
    }
  });
}`,
        notes: [
          'It was run in Chrome: Enter calls the action on key down, Space on key up, and `aria-disabled="true"` stops it.',
          'The CSS must still style focus, and `aria-disabled` only announces "disabled". It blocks nothing unless your code checks it.',
          'It does not send a form, does not become a system button in forced colours, and everyone must remember to call it. `<button>` needs none of this code.'
        ] },
      { label: 'check.js: a quick look from the console', lang: 'js',
        code: `// check.js: paste into the console of your page
const all = s => [...document.querySelectorAll(s)];

console.log('Headings:');
all('h1, h2, h3, h4, h5, h6').forEach(h =>
  console.log('  ' + h.tagName + ' ' + h.textContent.trim()));

console.log('Menus:', all('nav').map(n => n.getAttribute('aria-label')));

const real = 'a[href], button, input, select, textarea, summary, label';
const suspects = all('body *').filter(el =>
  getComputedStyle(el).cursor === 'pointer' && !el.closest(real));
console.log('Looks clickable, is not a control:', suspects);`,
        notes: [
          'It prints the headings and the names of the menus, so that you see at once whether two have no name.',
          'The last line lists elements that show a pointer cursor but are not real controls. A plain `<div>` with `cursor: pointer` was listed, and so was the `<span>` inside it, because the cursor is inherited.',
          'It is only a hint. A click handler without a pointer cursor is missed, so the Tab test and the tree remain the proof.'
        ] }
    ],
    demos: [
      {
        title: 'What role does it get?',
        intro: 'Choose an element, what it sits in, and whether it has a name. The answer follows the HTML mapping rules of the standard, and it was compared with the tree of Chrome.',
        markup: `<div class="demo-controls"><label>Element <select class="sm-el"><option>header</option><option>footer</option><option>aside</option><option>section</option><option>form</option><option>nav</option><option>article</option><option>div</option></select></label><label>Inside <select class="sm-in"><option>body</option><option>div</option><option>article</option><option>section</option><option>main</option><option>nav</option><option>aside</option></select></label><label>Name <select class="sm-name"><option value="no">no name</option><option value="yes">has a name</option></select></label></div>
          <div class="demo-stage"><p><code class="sm-code"></code></p><p>Role: <strong class="sm-role"></strong></p></div><p class="demo-readout sm-read" aria-live="polite"></p>`,
        css: '.sm-code{white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), inner = ['article', 'section', 'main', 'nav', 'aside'];
          function role(el, where, named) {
            const scoped = inner.indexOf(where) >= 0;
            if (el === 'header') return scoped ? ['sectionheader', false] : ['banner', true];
            if (el === 'footer') return scoped ? ['sectionfooter', false] : ['contentinfo', true];
            if (el === 'aside') return where !== 'main' && scoped && !named ? ['generic', false] : ['complementary', true];
            if (el === 'section') return named ? ['region', true] : ['generic', false];
            if (el === 'form') return ['form', named];
            if (el === 'nav') return ['navigation', true];
            if (el === 'article') return ['article', false];
            return ['generic', false];
          }
          function show() {
            const el = $('.sm-el').value, where = $('.sm-in').value, named = $('.sm-name').value === 'yes';
            const [r, mark] = role(el, where, named), tag = '<' + el + (named ? ' aria-label="…"' : '') + '>';
            G.put($('.sm-code'), where === 'body' ? tag : '<' + where + '> … ' + tag);
            G.put($('.sm-role'), r);
            let why = mark ? 'A landmark: people can jump to it.' : 'Not a landmark.';
            if (el === 'div' && named) why += ' A name on a div gives it no role, so avoid it.';
            if (el === 'form' && !named) why += ' Give it a name to make it a landmark.';
            G.put($('.sm-read'), why);
          }
          ['.sm-el', '.sm-in', '.sm-name'].forEach(s => $(s).addEventListener('change', show));
          show();
        },
        read: 'Try `header` in `body`, then in `div`, then in `article`: only the last one stops being a banner. Then try `section` with and without a name, and `form`, which keeps the role `form` but is a landmark only when it has a name.'
      },
      {
        title: 'Press the keys yourself',
        intro: 'Pick a way to build the 10:20 slot. Click the button "before", then press Tab, Enter and Space. The list shows which events reach the slot and whether it was booked.',
        markup: `<div class="demo-controls"><label>Built as <select class="sk-kind"><option value="button">a button</option><option value="div">a div with a click</option><option value="role">a div with role and tabindex</option><option value="full">a div rebuilt by hand</option></select></label><label>Full <select class="sk-full"><option value="no">no</option><option value="yes">yes (disabled)</option></select></label><button type="button" class="sk-clear">Clear</button></div>
          <div class="demo-stage"><p><button type="button" class="sk-before">before</button> <span class="sk-slot"></span> <button type="button" class="sk-after">after</button></p><ol class="sk-log"></ol></div><p class="demo-readout sk-read" aria-live="polite"></p>`,
        css: '.sk-slot .sk-box{display:inline-block;padding:6px 14px;border:2px solid currentColor;border-radius:6px;cursor:pointer}.sk-slot .sk-off{opacity:.5}.sk-log{margin:8px 0 0;padding-left:1.4em;max-height:12em;overflow:auto}',
        js(root, G) {
          const $ = s => root.querySelector(s); let booked = 0;
          function note(t) { $('.sk-log').append(G.el('li', {}, t)); }
          function book() { booked += 1; say(); }
          function say() { G.put($('.sk-read'), 'Booked ' + booked + (booked === 1 ? ' time.' : ' times.')); }
          function build() {
            const kind = $('.sk-kind').value, full = $('.sk-full').value === 'yes';
            let el;
            if (kind === 'button') { el = G.el('button', { type: 'button', class: 'sk-target' }, '10:20'); el.disabled = full; }
            else {
              el = G.el('div', { class: 'sk-target sk-box' + (full ? ' sk-off' : '') }, '10:20');
              if (kind !== 'div') { el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); }
              if (full) el.setAttribute('aria-disabled', 'true');
            }
            const off = () => el.getAttribute('aria-disabled') === 'true';
            ['keydown', 'keyup', 'click'].forEach(t => el.addEventListener(t, e => note(t + (e.key ? ' ' + (e.key === ' ' ? 'Space' : e.key) : ''))));
            el.addEventListener('click', () => { if (!(kind === 'full' && off())) book(); });
            if (kind === 'full') {
              el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.click(); } if (e.key === ' ') e.preventDefault(); });
              el.addEventListener('keyup', e => { if (e.key === ' ') { e.preventDefault(); el.click(); } });
            }
            G.put($('.sk-slot'), el);
          }
          function reset() { booked = 0; G.put($('.sk-log')); build(); say(); }
          ['.sk-kind', '.sk-full'].forEach(s => $(s).addEventListener('change', reset));
          $('.sk-clear').addEventListener('click', reset);
          reset();
        },
        read: 'With a button, Enter logs `click` right after `keydown`, and Space logs it after `keyup`. The plain div is never reached with Tab. The div with role and tabindex gets the keys but no click. Set **Full** to yes and click with the mouse: only the plain div and the one with role and tabindex still book.'
      }
    ],
    mistakes: [
      { wrong: 'My `<div>` has `role="button"`, so it is a button now.', right: 'ARIA changes only what is announced. You still need focus, Enter, Space and the disabled state. Use `<button>`.' },
      { wrong: 'Every `<section>` becomes a region landmark.', right: 'Only a section with a name. Without a name it is `generic`.' },
      { wrong: 'Every `<header>` is the banner of the page.', right: 'Only when it is not inside article, aside, main, nav or section. Others are just headers of their part.' },
      { wrong: 'I write `aria-label="Main navigation"` on the menu.', right: 'The role is already announced. Write `aria-label="Main"`.' },
      { wrong: 'The full slot gets a grey colour and no click handler.', right: 'Use `disabled` on the button, so that it cannot be pressed and tools know it.' },
      { wrong: 'A link styled as a button may be left as `<a href="#">` with a script.', right: 'If it books a slot, it is a button. A link must lead somewhere.' },
      { wrong: 'The page looks the same, so it is done.', right: 'Press Tab through it and read the accessibility tree. Looks tell nothing about roles.' }
    ],
    say: [
      'Semantic HTML means choosing elements for what the content is. The browser builds an accessibility tree with roles and names from them, and screen readers use it. A div has no role, so a page of divs is one flat text.',
      'The landmarks are banner, navigation, main, complementary, contentinfo, region, form and search. header and footer only count when they are not inside article, aside, main, nav or section, and section and form only when they have a name. With two navs I label them.',
      'A button gives focus, Enter on key down, Space on key up, the button role, disabled, form submission and system colours in forced colours mode. To copy it on a div you need role, tabindex, key handlers and more, so I use the native element. A link goes somewhere and a button does something, and in a form a button submits unless I write type="button".',
      'I check with the keyboard, then in the accessibility tree of the browser tools, and then with a screen reader for the important tasks.'
    ],
    follow: [
      ['Is one big `<section aria-label="Content">` a good idea?', 'No. A region should be something a person would want to jump to. A region that holds the whole page adds an entry to the list and no help. `<main>` already marks the content, and several named sections for real topics are more useful.'],
      ['Can a page have more than one `<main>`?', 'Only one that is shown. A single-page app may keep hidden ones with the `hidden` attribute, but the visible page has one. Two visible ones make "skip to main" unclear.'],
      ['Why not style an `<a>` as a button for every control?', 'The look is free, but the behaviour is not. A link promises a new place: it can be opened in a new tab, and Space does not activate it. Somebody who hears "link" expects to leave. Choose by what happens.'],
      ['What if a design needs a card that is clickable as a whole?', 'Put a real link on the title and stretch its click area over the card with CSS, or make the card a plain box with one clear button inside. Avoid a click handler on the outer `<div>`, and avoid a button that holds other controls.'],
      ['How do you know the change has helped?', 'I run an automated checker for the easy mistakes, then do the task with only the keyboard, then read the accessibility tree. The last proof is that somebody who uses a screen reader can book a slot without help.']
    ],
    quiz: [
      ['`<header>` sits inside `<main>`. Is it the banner landmark?', 'No. Inside main it is only a section header.'],
      ['A `<section>` has an `<h2>` but no `aria-labelledby`. What is its role?', 'generic. A heading inside is not a name.'],
      ['When does a click happen for Space on a button?', 'When the key is released. For Enter it happens when the key goes down.'],
      ['A button sits in a form without a `type`. What does it do?', 'It submits the form, because the default type is submit.'],
      ['Which element is "See the map", and which is "10:20"?', 'The map is a link, `<a href>`, because it goes somewhere. The slot is a `<button>`, because it does something.'],
      ['Rashid wants to find the opening times quickly. What helps most?', 'A real `<h2>` with the text "Opening times", and a named region. Headings are the usual way to search a long page.'],
      ['Your focus ring is a `box-shadow`. What happens in forced colours mode?', 'The shadow is removed, so the focus ring disappears. Use `outline`.']
    ],
    takeaways: [
      'Choose the element by what the content is, and change the look with CSS.',
      'Landmarks: banner, navigation, main, complementary, contentinfo, region, form, search.',
      'Header and footer count only at the top level; section and form only with a name.',
      'Name several menus, without the word "navigation".',
      'Headings are the main way to search a long page; landmarks come second.',
      'Add a skip link and give its target `tabindex="-1"`.',
      'A link goes somewhere, a button does something; inside forms set the `type`.',
      'ARIA changes what is announced and never adds behaviour.'
    ],
    related: ['accessibility-basics', 'keyboard-navigation-focus', 'accessible-modal-dialog-element', 'html-basics', 'dom-events'],
    staff: [
      'Build the team\'s Button and Link on the native elements and lint clickable divs.',
      'Count keys, disabled state, forms and forced colours before you rebuild a control.',
      'Check the accessibility tree, not only the tags.',
      'Decide the landmarks and the heading outline at design time.'
    ],
    sources: [
      ['W3C: HTML Accessibility API Mappings', 'https://www.w3.org/TR/html-aam-1.0/'],
      ['W3C: WAI-ARIA 1.2', 'https://www.w3.org/TR/wai-aria-1.2/'],
      ['W3C ARIA Authoring Practices: Landmark Regions', 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/'],
      ['W3C ARIA Authoring Practices: Button Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['HTML Standard: implicit submission', 'https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission'],
      ['MDN: The Button element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: the forced-colours media query', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors'],
      ['Chrome DevTools: accessibility features', 'https://developer.chrome.com/docs/devtools/accessibility/reference'],
      ['WebAIM: Screen Reader User Survey 10', 'https://webaim.org/projects/screenreadersurvey10/'],
      ['NVDA User Guide', 'https://download.nvaccess.org/documentation/userGuide.html']
    ],
    portal: {
      good: [
        'Landmarks: header, nav, main, aside, footer, search, plus section and form with a name. Header and footer count only outside article, aside, main, nav and section.',
        'A button gives focus, Enter (key down), Space (key up), role, disabled and form submit. A div with a click gives only the click.'
      ],
      code: { lang: 'html', tags: ['html', 'accessibility', 'semantics'], src: "<nav aria-label=\"Main\">…</nav>\n<button type=\"button\">Show help</button>\n<a href=\"/map\">See the map</a>" }
    }
  });
})();
