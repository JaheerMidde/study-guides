(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');
  const row = (items, y = 40) => {
    let x = 14, s = '';
    items.forEach(([label, cls], i) => {
      const w = label.length * 7 + 18;
      s += B(x, y, w, 34, cls, label);
      x += w + (i < items.length - 1 ? 14 : 0);
      if (i < items.length - 1) s += T(x - 7, y + 22, '/', 'd-dim d-mid');
    });
    return s;
  };

  registerGuide('breadcrumbs', {
    schema: 3,
    id: 'breadcrumbs',
    track: 'machine',
    order: 41,
    level: 'Easy',
    title: 'Breadcrumbs',
    concepts: ['react', 'routing', 'accessibility', 'responsive', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '25 min', needs: ['Build the trail from the current URL path', 'Readable labels, not raw slugs', 'The last item is the current page and is not a link', 'Long trails collapse in the middle on small screens'], hints: ['Split the path, then build each crumb\'s href from the parts before it.', 'Use a label map, with a fallback that turns a slug into words.', 'Use nav with aria-label, an ordered list, and aria-current="page" on the last item.'] },
    goal: 'After this guide you can build an accessible breadcrumb trail from the URL, give each crumb a readable label, and collapse a long trail without losing the first and last items.',
    ask: ['Build a **breadcrumb** component from the current path, such as `/shop/kitchen/mugs/blue-mug`.', 'Which item is a **link**, and which is not?', 'How do you show a **long trail** on a phone?'],
    plain: 'I want the "Home / Shop / Kitchen / Mugs" line at the top of the page. How do I build it from the URL, and what makes it accessible?',
    start: {
      know: 'You know lists, links and how to read the current path, for example with `location.pathname` or a router hook.',
      need: 'Breadcrumbs look tiny, but interviewers check three things: the **href of each crumb**, the **markup for screen readers**, and **collapsing** a long trail.'
    },
    words: [
      ['Crumb', 'One step of the trail: a label and the path it links to.'],
      ['Segment', 'One part of the URL path between slashes, such as `kitchen`.'],
      ['Slug', 'A URL-friendly name, such as `blue-mug`. It needs a nicer label for people.'],
      ['aria-current', 'An attribute that marks the item for the page you are on. Screen readers say "current page".'],
      ['Collapse', 'Hiding middle crumbs behind a "..." button when there is not enough room.']
    ],
    big: [
      { figure: 'trail' },
      { word: ['Crumb', 'Each crumb links to the path made of all segments up to it. Only the last crumb has no link, because you are already there.'] }
    ],
    lesson: [
      {
        title: 'From path to crumbs',
        body: [
          { word: ['Segment', 'Split the path on `/` and drop empty parts. `/shop/kitchen/` gives `[\'shop\', \'kitchen\']`.'] },
          { play: { id: 'build', title: 'Try it: build the trail', task: 'Add a label for "mugs". Then try the path "/shop/kitchen/".', js: "const LABELS = { shop: 'Shop', kitchen: 'Kitchen and dining' };\nconst toWords = slug => decodeURIComponent(slug).replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());\n\nfunction crumbs(pathname) {\n  const parts = pathname.split('/').filter(Boolean);\n  return [{ label: 'Home', href: '/' }, ...parts.map((p, i) => ({\n    label: LABELS[p] ?? toWords(p),\n    href: '/' + parts.slice(0, i + 1).join('/'),\n  }))];\n}\n\nfor (const c of crumbs('/shop/kitchen/mugs/blue-mug')) console.log(c.href.padEnd(28), c.label);" } },
          { word: ['Slug', 'A fallback turns `blue-mug` into "Blue mug". For product pages, the real name usually comes from the data you already loaded for the page.'] },
          { think: { q: 'Why build each href from `parts.slice(0, i + 1)` instead of the label?', a: 'Labels are for people and can contain any text. The href must be the real path that the router knows.' } }
        ]
      },
      {
        title: 'The right markup',
        body: [
          { code: { label: 'Breadcrumbs.jsx', lang: 'jsx', src: "export function Breadcrumbs({ items }) {\n  return (\n    <nav aria-label=\"Breadcrumb\">\n      <ol className=\"crumbs\">\n        {items.map((c, i) => {\n          const last = i === items.length - 1;\n          return (\n            <li key={c.href}>\n              {last\n                ? <span aria-current=\"page\">{c.label}</span>\n                : <a href={c.href}>{c.label}</a>}\n            </li>\n          );\n        })}\n      </ol>\n    </nav>\n  );\n}", notes: ['**`nav` with a label** makes it a landmark that screen reader users can jump to.', '**`ol`** says the order matters, and screen readers say "list, 5 items".', '**Separators** come from CSS, with empty alt text, so they are not read out.'] } },
          { word: ['aria-current', 'Put `aria-current="page"` on the last item. Many designs keep it as text, not a link, because a link to the same page does nothing.'] },
          { code: { label: 'crumbs.css', lang: 'css', src: ".crumbs { display: flex; flex-wrap: wrap; gap: .25rem; list-style: none; padding: 0; }\n.crumbs li + li::before {\n  content: \"/\" / \"\";   /* the part after the second slash is empty alt text */\n  margin-inline-end: .25rem;\n  color: GrayText;\n}\n.crumbs [aria-current] { font-weight: 600; }", notes: ['**`li + li::before`** adds a separator before every item but the first.', 'Some screen readers read CSS `content`. The `/ ""` part gives it empty alt text. The ARIA pattern example draws the separator with a border instead.', '**`margin-inline-end`** keeps the gap correct in right-to-left languages too.'] } },
          { think: { q: 'Why not type the "/" into the markup between links?', a: 'A screen reader would read "slash" between every crumb. A CSS separator with empty alt text, or one drawn with a border, is only decoration and keeps the list items clean.' } }
        ]
      },
      {
        title: 'Collapse a long trail',
        body: [
          { word: ['Collapse', 'Keep the first crumb and the last one or two. Put the middle ones behind a button that shows them.'] },
          { stepper: 'collapse' },
          { play: { id: 'collapse', run: true, height: 220, title: 'Try it: collapse and expand', task: 'Change `KEEP_END` to 1. Then make the button show the hidden crumbs in a menu instead of inline.', html: "<style>\n  ol { display: flex; flex-wrap: wrap; gap: 4px; list-style: none; padding: 0; }\n  li + li::before { content: '/' / ''; margin-right: 4px; color: #888; }\n  button { font: inherit; padding: 0 6px; }\n</style>\n<nav aria-label=\"Breadcrumb\"><ol id=\"c\"></ol></nav>\n<script>\n  const items = ['Home', 'Shop', 'Kitchen', 'Mugs', 'Stoneware', 'Blue mug'];\n  const KEEP_END = 2;\n  let open = false;\n  const ol = document.getElementById('c');\n\n  function li(content) { const el = document.createElement('li'); el.append(content); ol.append(el); }\n  function link(t) { const a = document.createElement('a'); a.href = '#'; a.textContent = t; return a; }\n\n  function draw() {\n    ol.textContent = '';\n    const hide = !open && items.length > KEEP_END + 2;\n    items.forEach((t, i) => {\n      const last = i === items.length - 1;\n      if (hide && i > 0 && i < items.length - KEEP_END) {\n        if (i === 1) {\n          const b = document.createElement('button');\n          b.textContent = '...';\n          b.setAttribute('aria-label', 'Show ' + (items.length - 1 - KEEP_END) + ' more');\n          b.onclick = () => { open = true; draw(); ol.querySelectorAll('a')[1].focus(); };\n          li(b);\n        }\n        return;\n      }\n      if (last) { const s = document.createElement('span'); s.textContent = t; s.setAttribute('aria-current', 'page'); li(s); }\n      else li(link(t));\n    });\n  }\n  draw();\n</script>" } },
          { think: { q: 'After the user clicks "...", where should keyboard focus go?', a: 'To the first crumb that was hidden. If the button just disappears, focus falls back to the body and the user is lost.' } }
        ]
      },
      {
        title: 'With a router',
        body: [
          'With a router, read the path from it, and use its link component so navigation stays on the client.',
          { code: { label: 'AppBreadcrumbs.jsx', lang: 'jsx', src: "import { useLocation, Link } from 'react-router';\n\nexport function AppBreadcrumbs({ labels }) {\n  const { pathname } = useLocation();\n  const items = crumbs(pathname, labels);   // the function from the first part\n  return (\n    <nav aria-label=\"Breadcrumb\">\n      <ol className=\"crumbs\">\n        {items.map((c, i) => (\n          <li key={c.href}>\n            {i === items.length - 1\n              ? <span aria-current=\"page\">{c.label}</span>\n              : <Link to={c.href}>{c.label}</Link>}\n          </li>\n        ))}\n      </ol>\n    </nav>\n  );\n}", notes: ['Some apps define crumbs on the **routes** instead, for example a `handle.crumb` on each route, so a page can give a real product name.', 'Not every path segment is a page. If `/shop/kitchen` has no page, skip it or link to the nearest one that exists.'] } },
          { think: { q: 'The URL has an id, such as `/orders/8f3a2c`. What should the crumb say?', a: 'Something readable, such as "Order 1042", taken from the data the page loaded. A raw id helps nobody.' } }
        ]
      },
      {
        title: 'Breadcrumbs and search engines',
        body: [
          'Search engines can show your trail in results. Add BreadcrumbList structured data in JSON-LD with the same names and URLs as the visible trail.',
          { think: { q: 'Should the structured data list crumbs that the page itself does not show?', a: 'No. It should match what users see on the page.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Location trail or history trail', body: [
        'Breadcrumbs show where a page sits in the site, not the pages a user visited. For "go back to the search results", use a separate back link that keeps the query.'
      ] },
      { title: 'Measuring before collapsing', body: [
        'Instead of a fixed number, a ResizeObserver can measure whether the trail fits on one line and collapse only when it does not.'
      ] }
    ],
    walk: [
      'The whole idea in one view:',
      { lines: { title: 'Breadcrumbs, step by step', lang: 'js', rows: [
        ["parts = pathname.split('/').filter(Boolean)", 'Get the segments.'],
        ["href = '/' + parts.slice(0, i + 1).join('/')", 'Each crumb links to the path up to it.'],
        ['label = LABELS[p] ?? toWords(p)', 'A readable name, with a fallback.'],
        ['<nav aria-label="Breadcrumb"><ol>…</ol></nav>', 'A labelled landmark with an ordered list.'],
        ['<span aria-current="page">', 'The last item, not a link.'],
        ['first, "...", last two', 'Collapse long trails, and move focus when expanded.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Raw slugs or ids as labels.', right: 'Use a label map or the page data, with a readable fallback.' },
      { wrong: 'The current page as a link.', right: 'Plain text with aria-current="page".' },
      { wrong: 'Separators typed into the markup.', right: 'Add them with CSS, with empty alt text, so they are not read out.' },
      { wrong: 'A div of links with no list.', right: 'nav with aria-label and an ordered list.' },
      { wrong: 'Collapsing that hides the first and current page.', right: 'Keep first and last, hide only the middle, and manage focus.' }
    ],
    say: [
      'I split the pathname into segments and build each crumb\'s href from the segments up to it, with a label map or page data for readable names and a fallback that turns a slug into words.',
      'The markup is a nav with aria-label Breadcrumb, an ordered list, links for every step and plain text with aria-current page for the last one. Separators come from CSS with empty alt text so they are not read out.',
      'On small screens I keep the first and the last crumbs and put the middle behind a labelled button, moving focus to the first revealed crumb, and I can add BreadcrumbList structured data that matches the visible trail.'
    ],
    follow: [
      ['How do you handle a segment that has no page?', 'Skip it, or link it to the nearest real page.'],
      ['Should Home be text or an icon?', 'An icon is fine if it has an accessible name such as "Home".'],
      ['How do you test it?', 'Unit test the crumbs function with several paths, and check the last item has aria-current in a render test.'],
      ['What about right-to-left languages?', 'Use logical CSS properties and a separator that suits the direction.']
    ],
    quiz: [
      ['Which element wraps the trail?', '`<nav aria-label="Breadcrumb">`.'],
      ['Which list element do you use?', 'An ordered list, `<ol>`.'],
      ['What marks the current page?', '`aria-current="page"`.'],
      ['Where do separators come from?', 'CSS generated content.'],
      ['What is the href of the third crumb in /a/b/c/d?', '`/a/b`, counting Home as the first.'],
      ['Which crumbs stay when collapsing?', 'The first and the last one or two.']
    ],
    takeaways: [
      'Each crumb links to the path up to it.',
      'Readable labels, never raw slugs or ids.',
      'nav, ol, and aria-current on the last item.',
      'Separators in CSS.',
      'Collapse the middle and move focus on expand.'
    ],
    figures: [
      {
        id: 'trail', viewBox: '0 0 360 120', title: 'Path to trail',
        desc: 'The path /shop/kitchen/mugs becomes four crumbs: Home, Shop, Kitchen and Mugs. The first three are links, the last is the current page.',
        caption: 'Links up to the last item, then plain text.',
        svg: `${row([['Home', 'f-blue'], ['Shop', 'f-blue'], ['Kitchen', 'f-blue'], ['Mugs', 'f-green']], 30)}${T(180, 100, 'path: /shop/kitchen/mugs', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'collapse', viewBox: '0 0 360 120', title: 'Collapsing a long trail',
        desc: 'Six crumbs do not fit. The middle three are hidden behind a button. Clicking it shows them again.',
        svg: frames([
          ['A long trail is too wide for a phone.', row([['Home', 'f-blue'], ['Shop', 'f-blue'], ['Kitchen', 'f-blue'], ['Mugs', 'f-blue'], ['Blue', 'f-green']])],
          ['Keep Home and the last two. The middle becomes a button labelled "Show 3 more".', row([['Home', 'f-blue'], ['...', 'f-yellow'], ['Stoneware', 'f-blue'], ['Blue mug', 'f-green']])],
          ['After a click, the hidden crumbs show again, and focus moves to Shop, the first one that was hidden.', row([['Home', 'f-blue'], ['Shop', 'f-yellow'], ['Kitchen', 'f-blue'], ['Mugs', 'f-blue'], ['Blue', 'f-green']])]
        ])
      }
    ],
    demos: [],
    prereqs: [['html-basics', 'lists and links'], ['history-api-router', 'paths and routes']],
    related: ['tabs-widget', 'dropdown-menu-button', 'aria-roles-names', 'pagination-ellipsis'],
    staff: [
      'Let routes declare their own crumb, so labels stay next to the page that owns them.',
      'Keep one breadcrumb component in the design system with the markup fixed.',
      'Agree with SEO on whether structured data is generated from the same source.'
    ],
    sources: [
      ['W3C ARIA Authoring Practices: Breadcrumb pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/'],
      ['MDN: aria-current', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current'],
      ['Google Search Central: Breadcrumb structured data', 'https://developers.google.com/search/docs/appearance/structured-data/breadcrumb']
    ],
    portal: {
      good: ['Split pathname into segments; each crumb href is "/" + parts.slice(0, i + 1).join("/"); labels from a map or page data with a slug fallback.', 'nav aria-label="Breadcrumb" with an ol, links up to the last item, which is text with aria-current="page"; separators from CSS; collapse the middle behind a labelled button and move focus.'],
      code: { lang: 'js', tags: ['react', 'machine coding'], src: "const parts = pathname.split('/').filter(Boolean);\nconst items = parts.map((p, i) => ({ label: LABELS[p] ?? toWords(p), href: '/' + parts.slice(0, i + 1).join('/') }));" }
    }
  });
})();
