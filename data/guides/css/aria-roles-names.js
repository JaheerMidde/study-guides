(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  registerGuide('aria-roles-names', {
    schema: 3,
    id: 'aria-roles-names',
    track: 'css',
    order: 20,
    level: 'Medium',
    title: 'ARIA: roles, accessible names and states, and when not to use them',
    concepts: ['accessibility', 'aria', 'html'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what a screen reader announces for an element, give every control a good accessible name, use the common ARIA states correctly, and say why native HTML comes first.',
    ask: ['What are the **role**, **name** and **state** of an element?', 'How does the browser work out an element\'s accessible name?', 'What do `aria-expanded`, `aria-describedby` and `aria-live` do?', 'Why is "no ARIA is better than bad ARIA" a common rule?'],
    plain: 'My icon button looks fine, but a screen reader only says "button". What decides what it says, and how do I fix it without making things worse?',
    start: {
      know: 'You know semantic HTML, labels and keyboard focus.',
      need: 'A screen reader does not see pixels. It reads a second tree that the browser builds, the **accessibility tree**. Each node has a role, a name and some states. ARIA lets you change those three things, and nothing else.'
    },
    words: [
      ['Accessibility tree', 'The tree of roles, names and states that the browser builds from the DOM for assistive technology.'],
      ['Role', 'What a thing is: button, link, checkbox, dialog, heading.'],
      ['Accessible name', 'The short text that a screen reader announces for an element, such as "Search" for a search button.'],
      ['State', 'Something about the element that can change, such as expanded, checked or disabled.'],
      ['Description', 'Extra text read after the name, such as a hint or an error message.'],
      ['Live region', 'An area whose changes are announced without moving focus there.']
    ],
    big: [
      { figure: 'tree' },
      'ARIA changes only what is **announced**. It adds no keyboard support, no focus and no click handling. That is why native elements are the first choice.'
    ],
    lesson: [
      {
        title: 'Role, name and state',
        body: [
          { word: ['Accessibility tree', 'You can see it in the browser\'s developer tools, in the Accessibility panel. It is the best place to check your work.'] },
          { word: ['Role', 'Native elements bring their role: `<button>` is a button, `<a href>` is a link, `<h2>` is a heading. A `<div>` has no useful role.'] },
          { word: ['State', 'A checkbox is checked or not. A menu button is expanded or not. Native elements report many states by themselves.'] },
          { table: { title: 'What a screen reader announces', head: ['HTML', 'Announced'], rows: [['`<button>Save</button>`', '"Save, button"'], ['`<a href="/cart">Cart</a>`', '"Cart, link"'], ['`<input type="checkbox" checked>` with label "News"', '"News, checkbox, checked"'], ['`<div onclick>Save</div>`', '"Save" only, and Tab skips it']] } },
          { think: { q: 'Why is a clickable `<div>` worse than a `<button>`, even if it looks the same?', a: 'It has no role, cannot be reached with Tab, and does not react to Enter or Space. A screen reader user may not know it is a control at all.' } }
        ]
      },
      {
        title: 'Where the accessible name comes from',
        body: [
          { word: ['Accessible name', 'The browser looks in a fixed order and takes the first source that gives text.'] },
          { figure: 'order' },
          { ordered: ['`aria-labelledby`: the text of the elements whose ids it lists.', '`aria-label`: the text in the attribute.', 'The native label: a `<label for>`, the `alt` of an image, the `<legend>` of a fieldset.', 'The content, for roles such as button and link: the text inside.', '`title` or `placeholder`, as a weak last resort.'] },
          { play: { id: 'name', title: 'Try it: work out the name', task: 'Remove `ariaLabel` from the second button. What is its name now? Then remove the text too.', js: "function accessibleName(el, byId = {}) {\n  if (el.labelledby) return el.labelledby.split(' ').map(id => byId[id]).join(' ');\n  if (el.ariaLabel) return el.ariaLabel;\n  if (el.nativeLabel) return el.nativeLabel;\n  if (el.text && el.text.trim()) return el.text.trim();\n  if (el.title) return el.title;\n  return '(no name)';\n}\n\nconst ids = { 'cart-h': 'Your cart' };\nconsole.log(accessibleName({ text: 'Save' }));\nconsole.log(accessibleName({ text: ' ', ariaLabel: 'Close' }));             // icon button\nconsole.log(accessibleName({ labelledby: 'cart-h', ariaLabel: 'ignored' }, ids));\nconsole.log(accessibleName({ text: '' }));" } },
          'Write names that say what happens: "Close", "Delete photo", "Search". Do not add the role to the name, so not "Close button", because the role is announced anyway.',
          { think: { q: 'A button shows the visible text "Buy" but has `aria-label="Purchase item"`. A voice control user says "click Buy". What happens?', a: 'It may not work, because the name is "Purchase item". The visible text should be part of the name. Usually just drop the `aria-label`.' } }
        ]
      },
      {
        title: 'Descriptions and errors',
        body: [
          { word: ['Description', '`aria-describedby` points at elements whose text is read after the name and role, often after a short pause. Use it for hints and error messages.'] },
          { code: { label: 'field with hint and error', lang: 'html', src: "<label for=\"pw\">Password</label>\n<input id=\"pw\" type=\"password\" aria-describedby=\"pw-hint pw-error\" aria-invalid=\"true\">\n<p id=\"pw-hint\">At least 12 characters.</p>\n<p id=\"pw-error\">This password is too short.</p>", notes: ['The name comes from the label. The two ids add the hint and the error as a description.', '**`aria-invalid="true"`** adds the state "invalid", so the user knows something is wrong.'] } },
          { think: { q: 'Why not put the hint into the label?', a: 'The label is read every time focus lands on the field, also in lists of form fields. A long label makes all of that slow. Hints belong in the description.' } }
        ]
      },
      {
        title: 'Common states for widgets',
        body: [
          'When you build a widget that HTML does not have, you must report its state yourself, and keep it true as it changes:',
          { table: { title: 'States you will use most', head: ['Attribute', 'Where', 'Says'], rows: [['`aria-expanded`', 'button that opens a menu or panel', 'open or closed'], ['`aria-controls`', 'the same button', 'which element it opens'], ['`aria-pressed`', 'toggle button, such as Bold', 'on or off'], ['`aria-selected`', 'a tab in a tab list', 'which tab is chosen'], ['`aria-current="page"`', 'the link to the page you are on', 'you are here'], ['`aria-busy`', 'an area that is loading', 'wait, it is changing']] } },
          { code: { label: 'disclosure button', lang: 'html', src: "<button aria-expanded=\"false\" aria-controls=\"faq-1\">Shipping costs</button>\n<div id=\"faq-1\" hidden>Shipping is free above 500 rupees.</div>", notes: ['When the panel opens, the script sets `aria-expanded="true"` and removes `hidden`. Both must change together.'] } },
          { play: { id: 'disclosure', run: true, height: 160, title: 'Try it: keep the state in step', task: 'Click the button a few times and read the log. Then delete the `setAttribute` line and click again. What would a screen reader now announce?', html: "<button id=\"b\" aria-expanded=\"false\" aria-controls=\"p\">Shipping costs</button>\n<div id=\"p\" hidden>Shipping is free above 500 rupees.</div>\n<script>\n  const b = document.getElementById('b'), p = document.getElementById('p');\n  b.addEventListener('click', () => {\n    const open = b.getAttribute('aria-expanded') !== 'true';\n    b.setAttribute('aria-expanded', String(open));\n    p.hidden = !open;\n    console.log('panel visible:', !p.hidden, '| aria-expanded:', b.getAttribute('aria-expanded'));\n  });\n</script>" } },
          { think: { q: 'The panel opens, but the script forgets to update `aria-expanded`. What does a screen reader user hear?', a: '"Collapsed", although the panel is open. A wrong state is worse than none, because the user trusts it.' } }
        ]
      },
      {
        title: 'Announce changes with live regions',
        body: [
          { word: ['Live region', 'An element with `role="status"` or `aria-live="polite"` is watched. When its text changes, the new text is read when the user pauses. `role="alert"` interrupts at once, so keep it for urgent problems.'] },
          { code: { label: 'cart message', lang: 'html', src: "<p role=\"status\" id=\"cart-msg\"></p>\n<script>\n  function added(name) {\n    document.getElementById('cart-msg').textContent = name + ' added to cart';\n  }\n</script>", notes: ['The region must be in the page **before** the text changes. A region inserted together with its text is often not announced.', 'Change only the text, and keep messages short.'] } },
          { think: { q: 'A search shows "12 results" after each key press. Polite or assertive?', a: 'Polite, with `role="status"`. An alert on every key would interrupt the user all the time.' } }
        ]
      },
      {
        title: 'Rules that keep ARIA from hurting',
        body: [
          { list: ['**Use native HTML first.** `<button>`, `<a href>`, `<dialog>`, `<details>` and form elements bring role, name, states and keyboard support.', '**Do not change native meaning.** `<h2 role="button">` loses its heading. Put a button inside the heading instead.', '**Every role needs its keyboard.** A `role="button"` must also be focusable and react to Enter and Space.', '**Never hide focusable things.** `aria-hidden="true"` on a part that contains a link makes the link reachable but silent.', '**Do not label what cannot be named.** `aria-label` on a plain `<div>` or `<span>` is ignored by many screen readers.'] },
          { think: { q: 'Studies of large numbers of home pages often find more errors on pages with ARIA than on pages without. Why?', a: 'ARIA is easy to add and easy to get wrong. Wrong roles and stale states mislead users, while plain HTML is right by default.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Landmarks', body: [
        '`<header>`, `<nav>`, `<main>`, `<aside>` and `<footer>` create landmarks that users can jump between. Give two `<nav>` elements different names, such as "Main" and "Footer", with `aria-label`.'
      ] },
      { title: 'The Patterns guide', body: [
        'The ARIA Authoring Practices Guide shows complete patterns, such as tabs, menus and comboboxes, with the roles, states and keys each one needs. Use it before you invent your own widget.'
      ] }
    ],
    walk: [
      'An icon-only button fixed three ways, from worst to best:',
      { code: { label: 'icon-button.html', lang: 'html', src: "<!-- 1. no name: announced as \"button\" -->\n<button><svg aria-hidden=\"true\">…</svg></button>\n\n<!-- 2. a name with aria-label -->\n<button aria-label=\"Delete photo\"><svg aria-hidden=\"true\">…</svg></button>\n\n<!-- 3. a name from hidden text that translation tools also see -->\n<button><svg aria-hidden=\"true\">…</svg><span class=\"visually-hidden\">Delete photo</span></button>", notes: ['**`aria-hidden="true"`** on the icon stops the drawing itself from being read.', 'Option 3 keeps the name as real text, which browser translation can translate.', '`.visually-hidden` hides text from the eye but keeps it for screen readers. It must not use `display: none`.'] } }
    ],
    mistakes: [
      { wrong: 'Adding `role="button"` to a div and stopping there.', right: 'Use `<button>`. A role alone gives no focus and no keyboard support.' },
      { wrong: 'Writing "button" or "link" into the name.', right: 'The role is announced anyway. Name only the action.' },
      { wrong: 'An `aria-label` that differs from the visible text.', right: 'Start the name with the visible text, or drop the label.' },
      { wrong: 'Setting `aria-expanded` once and never updating it.', right: 'Change the state every time the widget changes.' },
      { wrong: '`aria-hidden="true"` on a container with links or buttons inside.', right: 'Hide only content that cannot take focus, or use `inert`.' }
    ],
    say: [
      'A screen reader reads the accessibility tree, where every node has a role, a name and states. Native elements give all three plus keyboard support, so I use them first, and ARIA only changes what is announced.',
      'The name is taken in a fixed order: aria-labelledby, then aria-label, then the native label or alt, then the content, and title last. Hints and errors go in aria-describedby, and aria-invalid marks a wrong field.',
      'For custom widgets I keep states like aria-expanded or aria-selected in step with the UI, use role status for polite announcements and alert only for urgent ones, and never put aria-hidden on anything that can take focus. I check the result in the Accessibility panel and with a real screen reader.'
    ],
    follow: [
      ['What is the difference between `aria-label` and `aria-labelledby`?', '`aria-label` holds the text itself. `aria-labelledby` points to visible elements and uses their text, and wins if both are set.'],
      ['When would you use `inert` instead of `aria-hidden`?', 'When content behind a dialog must be unreachable by keyboard and silent. `inert` does both.'],
      ['How do you test ARIA?', 'Look at the accessibility tree in DevTools, run axe, and try the page with a screen reader such as NVDA or VoiceOver.'],
      ['Does `aria-disabled` stop clicks?', 'No. It only announces the state. Your code must ignore the clicks, or use the real `disabled` attribute.']
    ],
    quiz: [
      ['What three things does ARIA change?', 'Role, name and states, as announced.'],
      ['Which wins: `aria-labelledby` or `aria-label`?', '`aria-labelledby`.'],
      ['Where do hints and errors go?', 'In `aria-describedby`.'],
      ['Which role announces politely?', '`role="status"`.'],
      ['Does `role="button"` make a div focusable?', 'No. You need `tabindex` and key handling, or simply a `<button>`.'],
      ['What does `aria-current="page"` say?', 'This link points to the page you are on.']
    ],
    takeaways: [
      'Screen readers read roles, names and states from the accessibility tree.',
      'Native HTML first. ARIA changes announcements only.',
      'Names come from labelledby, label, native label, content, then title.',
      'Keep states like aria-expanded true as the widget changes.',
      'Never aria-hidden on focusable content. Check with DevTools and a screen reader.'
    ],
    figures: [
      {
        id: 'tree', viewBox: '0 0 360 170', title: 'From the DOM to what is announced',
        desc: 'A button element in the DOM becomes a node in the accessibility tree with role button, name Delete photo and no state. The screen reader announces the node.',
        caption: 'ARIA edits the middle box. The user only hears the right box.',
        svg: `${B(10, 40, 100, 70, 'f-grey', 'DOM', '&lt;button&gt;')}${A('M114 75 H130')}${B(134, 20, 120, 110, 'f-blue', 'a11y tree', 'role: button', 'name: Delete photo')}${A('M258 75 H274')}${B(278, 40, 72, 70, 'f-green', 'heard', '"Delete')}${T(314, 98, 'photo, button"', 'd-dim d-small d-mid')}${T(180, 160, 'aria-* changes only the middle box', 'd-dim d-small d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 360 150', title: 'Where the name comes from',
        desc: 'Five sources in order: aria-labelledby, aria-label, native label, content, title. The first one that gives text wins.',
        caption: 'The first source with text wins.',
        svg: `${B(10, 20, 64, 70, 'f-green', '1', 'labelledby')}${B(80, 20, 64, 70, 'f-green', '2', 'aria-label')}${B(150, 20, 64, 70, 'f-blue', '3', 'label, alt')}${B(220, 20, 64, 70, 'f-blue', '4', 'content')}${B(290, 20, 60, 70, 'f-grey', '5', 'title')}${T(180, 120, 'stronger on the left', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['accessibility-basics', 'why accessibility matters and the basics'], ['keyboard-navigation-focus', 'focus and keyboard use']],
    related: ['accessible-modal-dialog-element', 'tabs-compound-components', 'accessibility-testing-ci-axe', 'toast-notification-system'],
    staff: [
      'Ask for the accessibility tree, not only a screenshot, in reviews of new widgets.',
      'Keep one tested component per widget pattern in the design system.',
      'Add axe to CI and plan regular screen reader checks.'
    ],
    sources: [
      ['W3C: Using ARIA', 'https://www.w3.org/TR/using-aria/'],
      ['W3C: ARIA Authoring Practices Guide', 'https://www.w3.org/WAI/ARIA/apg/'],
      ['W3C APG: Providing accessible names and descriptions', 'https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/'],
      ['MDN: ARIA', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA'],
      ['WebAIM: The WebAIM Million', 'https://webaim.org/projects/million/'],
      ['MDN: ARIA live regions', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions']
    ],
    portal: {
      good: ['Screen readers read role, name and states from the accessibility tree; native HTML gives all three plus keyboard support, ARIA only changes announcements.', 'Name order: aria-labelledby, aria-label, native label or alt, content, title. Hints in aria-describedby, aria-invalid for errors, keep aria-expanded true, role=status for polite updates, never aria-hidden on focusable content.'],
      code: { lang: 'html', tags: ['accessibility', 'aria'], src: '<button aria-expanded="false" aria-controls="p1">Shipping</button>\n<input id="pw" aria-describedby="pw-error" aria-invalid="true">\n<p role="status"></p>' }
    }
  });
})();
