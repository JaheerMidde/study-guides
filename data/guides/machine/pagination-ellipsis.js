registerGuide("pagination-ellipsis", {
  id: "pagination-ellipsis",
  track: "machine",
  order: 14,
  level: "Medium",
  title: "Pagination with Ellipsis",
  concepts: ["react", "algorithms", "accessibility", "navigation", "machine coding"],
  build: {
    time: "30 min",
    needs: [
      "First, last and neighbouring pages",
      "Dots only where pages are missing",
      "Works for very few and very many pages",
      "Current page is announced"
    ]
  },
  goal: "You will be able to build pagination like '‹ 1 … 4 5 6 … 20 ›': write the function that decides which page numbers and ellipses to show for any current page and total, render it accessibly with aria-current, handle first and last pages, and sync the page with the URL.",
  expects: "The core of this question is the page-range algorithm and its edge cases (start, end, small totals, the 'single gap' rule). Interviewers also check semantics (nav with a label, links or buttons, aria-current) and practical concerns like URL state and resetting to page 1 when filters change.",
  ask: [
    "Build pagination that shows the first, last, current and neighbouring pages with ellipses.",
    "What should it show on page 1, page 20 and when there are only 5 pages?",
    "Links or buttons for page numbers?",
    "Where should the current page live?"
  ],
  words: [
    ["Pagination", "Splitting a long list into pages with controls to move between them."],
    ["Siblings", "How many pages to show on each side of the current page (often 1)."],
    ["Boundaries", "How many pages to always show at the start and end (often 1: the first and last page)."],
    ["Ellipsis", "'…' standing in for a hidden range of pages."],
    ["Single-gap rule", "Do not show '…' for just one hidden page; show that page instead (1 2 3 rather than 1 … 3)."],
    ["aria-current=\"page\"", "Marks the current page link so screen readers announce 'current page'."],
    ["nav landmark", "Wrapping pagination in `<nav aria-label=\"Pagination\">` lets assistive technology find it."],
    ["URL state", "Storing the page in the address bar (`?page=4`) so it survives reload and can be shared."],
    ["Offset / limit", "Server-side paging parameters: skip (offset) items and take (limit)."],
    ["Cursor pagination", "Paging with a pointer to the last item instead of page numbers; good for infinite feeds but no page jumps."],
    ["Clamp", "Keeping the current page between 1 and total pages."],
    ["Stable item count", "Keeping the pagination the same width so it does not jump as pages change."]
  ],
  like: [
    "Chapter markers in a long book",
    "You always see the first and last chapter, the one you are reading and the ones next to it. The rest are summarised with '…'. If only one chapter is hidden, it is clearer to just show it than to write '…'.",
    [
      ["Boundaries", "First and last chapter always visible."],
      ["Siblings", "Chapters next to the one you are reading."],
      ["Ellipsis", "'…' for chapters skipped over."],
      ["Single-gap rule", "Showing a lone chapter instead of '…'."]
    ]
  ],
  flow: [
    "Clamp current page to 1..total",
    "Build the set: boundaries + current ± siblings",
    "Sort and insert '…' where gaps are larger than one page",
    "Render nav, prev/next, links with aria-current",
    "Sync page with the URL; reset to 1 when filters change"
  ],
  who: ["range algorithm", "single-gap rule", "aria-current", "links in nav", "URL state"],
  read: "Compute the visible pages as the first and last page plus the current page and its neighbours, insert an ellipsis only where more than one page is hidden, and render them inside a labelled nav with previous and next controls, aria-current on the current page, and the page stored in the URL.",
  explain: [
    "The algorithm is the interview's centre. Decide on boundaries (pages always shown at each end, usually 1) and siblings (pages on each side of the current page, usually 1). Collect page numbers into a set: 1 to boundaries, total−boundaries+1 to total, and current−siblings to current+siblings, all clamped to 1..total. Sort them. Then walk through: whenever the next number is more than one greater than the previous, insert an ellipsis, except when exactly one page is missing, where you insert that page instead (showing '1 2 3' is clearer than '1 … 3'). When the total is small (7 or fewer with these settings), simply show every page.",
    "Check edge cases out loud: on page 1 of 20 you get '1 2 … 20'; on page 10, '1 … 9 10 11 … 20'; on page 20, '1 … 19 20'; with 5 pages, '1 2 3 4 5'. Some designs keep a constant number of items so the control does not change width; you can expand the sibling window near the ends to achieve that.",
    "For markup, wrap everything in `<nav aria-label=\"Pagination\">` with a list. If pages change the URL (search results, product lists), use links (`<a href=\"?page=4\">`) so users can open pages in new tabs and search engines can crawl them; if paging is purely in-app state, buttons are fine. Mark the current page with `aria-current=\"page\"`. Previous and next should be disabled (or not rendered as links) at the ends. Keep the page in the URL, clamp invalid values, and reset to page 1 when filters or sorting change, otherwise users land on an empty page 12."
  ],
  steps: [
    [
      "Write the range function",
      "`getPages(current, total, siblings = 1, boundaries = 1)` returns an array like `[1, '…', 9, 10, 11, '…', 20]`.",
      "Pure function: easy to test with many inputs."
    ],
    [
      "Handle small totals and the single-gap rule",
      "If the number of slots needed is at least the total, return all pages. When a gap hides exactly one page, show it instead of an ellipsis.",
      "These edge cases are what interviewers probe."
    ],
    [
      "Render semantics",
      "`<nav aria-label=\"Pagination\"><ul>…</ul></nav>`; each page is a link (or button); the current one has `aria-current=\"page\"`; ellipses are plain text marked aria-hidden or announced as 'more pages'.",
      "Give previous/next accessible names like 'Previous page'."
    ],
    [
      "Previous and next",
      "Disable or render as non-links at page 1 and the last page.",
      "Do not let users go to page 0 or past the end."
    ],
    [
      "URL state",
      "Read `page` from search params, clamp it, and update with `setSearchParams` or router navigation; links naturally do this.",
      "Shareable, reload-safe and Back works."
    ],
    [
      "Reset on filter change and scroll",
      "When filters or sort change, go to page 1. After changing page, scroll to the top of the results or move focus to the results heading.",
      "Users should not land on an empty page or stay scrolled at the bottom."
    ]
  ],
  detail: {
    gives: "Pagination that is correct on every page, compact for large totals, accessible and shareable via the URL.",
    not: "Page numbers are not always the right UX; for endless feeds, cursor-based 'load more' or infinite scroll may suit better."
  },
  tables: [
    {
      at: 2,
      title: "Expected output (siblings 1, boundaries 1)",
      head: ["Current / total", "Pages shown"],
      rows: [
        ["1 / 20", "1 2 … 20"],
        ["4 / 20", "1 2 3 4 5 … 20 (single gap: 2 is shown)"],
        ["3 / 20", "1 2 3 4 … 20 (single-gap rule shows 2)"],
        ["10 / 20", "1 … 9 10 11 … 20"],
        ["20 / 20", "1 … 19 20"],
        ["3 / 5", "1 2 3 4 5"]
      ],
      note: "Write these as unit tests before coding the component."
    }
  ],
  more: {
    2: {
      how: "The range function:",
      lang: "js",
      code: "function getPages(current, total, siblings = 1, boundaries = 1) {\n  current = Math.min(Math.max(current, 1), total);\n  const set = new Set();\n  for (let i = 1; i <= Math.min(boundaries, total); i++) set.add(i);\n  for (let i = Math.max(total - boundaries + 1, 1); i <= total; i++) set.add(i);\n  for (let i = current - siblings; i <= current + siblings; i++) if (i >= 1 && i <= total) set.add(i);\n  const pages = [...set].sort((a, b) => a - b);\n  const out = [];\n  pages.forEach((p, idx) => {\n    const prev = pages[idx - 1];\n    if (prev !== undefined) {\n      if (p - prev === 2) out.push(prev + 1);        // single gap: show the page\n      else if (p - prev > 2) out.push('…');\n    }\n    out.push(p);\n  });\n  return out;\n}\nfor (const [c, t] of [[1, 20], [3, 20], [10, 20], [20, 20], [3, 5]]) console.log(c + '/' + t + ':', getPages(c, t).join(' '));",
      out: "1/20: 1 2 … 20\n3/20: 1 2 3 4 … 20\n10/20: 1 … 9 10 11 … 20\n20/20: 1 … 19 20\n3/5: 1 2 3 4 5",
      see: "Every edge case from the table, produced by one small pure function."
    }
  },
  staff: [
    "Once you're comfortable with the component, keep the range function shared and unit-tested; it is reused for tables, search and admin screens.",
    "For very large or changing datasets, consider cursor pagination on the API (stable under inserts) and show 'Next' rather than exact page counts.",
    "Use links for crawlable listing pages and add rel=\"prev\"/\"next\" style clarity with canonical URLs per page for SEO.",
    "Prefetch the next page's data on hover or when idle to make paging feel instant."
  ],
  deeper: {
    titles: [
      "A shared, tested range function",
      "Cursor pagination for changing data",
      "Crawlable pagination links",
      "Prefetching the next page"
    ],
    next: ["todo-list", "instant-back-forward", "tabs-widget"]
  },
  practice: {
    title: "Edge cases first",
    after: 2,
    points: [
      ["Ends", "1/20 and 20/20."],
      ["Single gap", "3/20 shows 2, not '…'."],
      ["Small totals", "3/5 shows all pages."]
    ]
  },
  senior: {
    layers: {
      title: "Pagination bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["'1 … 3' shown", "No single-gap rule", "Show the lone page"],
        ["Page 0 or 21 reachable", "No clamping, prev/next not disabled", "Clamp and disable at ends"],
        ["Empty page after filtering", "Page not reset", "Reset to 1 on filter change"],
        ["Cannot share page 4", "Page only in component state", "Store in the URL"],
        ["Screen reader cannot find current page", "No aria-current", "aria-current=\"page\""]
      ],
      note: "Test the pure function, then the markup."
    },
    groups: [
      [
        "Links or buttons",
        [
          ["Links", "Page changes the URL (shareable, crawlable)."],
          ["Buttons", "Paging is local UI state only."]
        ]
      ]
    ],
    measure: [
      "Unit tests for getPages; keyboard and screen reader check of the nav."
    ],
    code: {
      lang: "js",
      src: "const total = 20;\nconst clamp = (p) => Math.min(Math.max(Number(p) || 1, 1), total);\nconsole.log([clamp('4'), clamp('99'), clamp('-3'), clamp('abc')].join(', '));",
      see: "`4, 20, 1, 1`. Clamp page numbers read from the URL."
    },
    add: "A strong answer writes and tests a pure range function with boundaries, siblings, ellipses and the single-gap rule, renders a labelled nav with links and aria-current, disables prev and next at the ends, and keeps the page in the URL, resetting on filter change."
  },
  sources: [
    ["MDN: <nav> element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav"],
    ["MDN: aria-current", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current"],
    ["MDN: URLSearchParams", "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"]
  ],
  code: `function getPages(current, total, siblings = 1, boundaries = 1) {
  current = Math.min(Math.max(current, 1), total);
  const set = new Set();
  for (let i = 1; i <= Math.min(boundaries, total); i++) set.add(i);
  for (let i = Math.max(total - boundaries + 1, 1); i <= total; i++) set.add(i);
  for (let i = current - siblings; i <= current + siblings; i++) if (i >= 1 && i <= total) set.add(i);
  const pages = [...set].sort((a, b) => a - b);
  const out = [];
  pages.forEach((p, idx) => {
    const prev = pages[idx - 1];
    if (prev !== undefined) {
      if (p - prev === 2) out.push(prev + 1);   // one hidden page: show it
      else if (p - prev > 2) out.push('…');
    }
    out.push(p);
  });
  return out;
}

export function Pagination({ page, total, hrefFor }) {
  const items = getPages(page, total);
  return (
    <nav aria-label="Pagination">
      <ul className="pagination">
        <li>
          {page > 1
            ? <a href={hrefFor(page - 1)} aria-label="Previous page">‹</a>
            : <span aria-disabled="true" aria-label="Previous page">‹</span>}
        </li>
        {items.map((item, i) =>
          item === '…'
            ? <li key={\`gap-\${i}\`} aria-hidden="true">…</li>
            : (
              <li key={item}>
                <a href={hrefFor(item)} aria-current={item === page ? 'page' : undefined}
                   aria-label={\`Page \${item}\`}>
                  {item}
                </a>
              </li>
            )
        )}
        <li>
          {page < total
            ? <a href={hrefFor(page + 1)} aria-label="Next page">›</a>
            : <span aria-disabled="true" aria-label="Next page">›</span>}
        </li>
      </ul>
    </nav>
  );
}

// Usage with URL state:
// const page = clamp(Number(searchParams.get('page')) || 1);
// <Pagination page={page} total={20} hrefFor={(p) => \`?page=\${p}\`} />`,
  walk: [
    "`getPages` clamps the current page, collects boundary and sibling pages, sorts them, and inserts ellipses only where more than one page is hidden.",
    "The component renders a labelled nav with a list of links built by `hrefFor`, so pages live in the URL.",
    "The current page has aria-current=\"page\" and every link has a clear label.",
    "Previous and next become non-link, aria-disabled elements at the ends.",
    "Ellipses are hidden from screen readers because the page numbers around them give enough context."
  ],
  blocks: {
    main: ["jsx", "Page-range algorithm and accessible pagination links"],
    intro: "Run the algorithm on the tricky cases:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "getPages edge cases",
        src: "function getPages(current, total, siblings = 1, boundaries = 1) {\n  current = Math.min(Math.max(current, 1), total);\n  const set = new Set();\n  for (let i = 1; i <= Math.min(boundaries, total); i++) set.add(i);\n  for (let i = Math.max(total - boundaries + 1, 1); i <= total; i++) set.add(i);\n  for (let i = current - siblings; i <= current + siblings; i++) if (i >= 1 && i <= total) set.add(i);\n  const pages = [...set].sort((a, b) => a - b);\n  const out = [];\n  pages.forEach((p, idx) => {\n    const prev = pages[idx - 1];\n    if (prev !== undefined) {\n      if (p - prev === 2) out.push(prev + 1);        // single gap: show the page\n      else if (p - prev > 2) out.push('…');\n    }\n    out.push(p);\n  });\n  return out;\n}\nfor (const [c, t] of [[1, 20], [3, 20], [10, 20], [20, 20], [3, 5]]) console.log(c + '/' + t + ':', getPages(c, t).join(' '));",
        out: "1/20: 1 2 … 20\n3/20: 1 2 3 4 … 20\n10/20: 1 … 9 10 11 … 20\n20/20: 1 … 19 20\n3/5: 1 2 3 4 5",
        notes: [
          "Turn each line into a unit test."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "page", label: "Current page", min: 1, max: 30, value: 10 },
      { id: "total", label: "Total pages", min: 1, max: 30, value: 20 }
    ],
    run: v => {
      const total = v.total, current = Math.min(v.page, total);
      const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
      const pages = [...set].sort((a, b) => a - b);
      const out = [];
      pages.forEach((p, i) => { const prev = pages[i - 1]; if (prev !== undefined) { if (p - prev === 2) out.push(prev + 1); else if (p - prev > 2) out.push('…'); } out.push(p === current ? `<b>[${p}]</b>` : p); });
      return `‹ ${out.join(' ')} ›`;
    }
  },
  exercises: [
    [
      "Predict",
      "What should page 4 of 20 show with siblings 1 and boundaries 1?",
      "First, last, 3–5.",
      "1 2 3 4 5 … 20. The pages 1, 3, 4, 5 and 20 are collected; the gap between 1 and 3 hides only page 2, so 2 is shown instead of an ellipsis."
    ],
    [
      "Links or buttons?",
      "Search results pages that users share. Links or buttons?",
      "Should the URL change?",
      "Links with ?page=N so pages are shareable, open in new tabs and crawlable."
    ],
    [
      "Empty page",
      "A user on page 12 applies a filter leaving 3 pages and sees nothing. Fix?",
      "What should happen to the page on filter change?",
      "Reset to page 1 whenever filters or sorting change, and clamp the page to the new total."
    ]
  ],
  myths: [
    ["Always show '…' for hidden pages.", "For a single hidden page, show the page."],
    ["Pagination is just a loop of buttons.", "The range algorithm and edge cases are the real work."],
    ["Buttons are always right.", "Use links when the page should be in the URL."],
    ["The current page is obvious visually.", "aria-current tells screen reader users."],
    ["Page state can stay in the component.", "Put it in the URL for sharing and Back support."]
  ],
  mistakes: [
    "No single-gap rule.",
    "No clamping or disabled prev/next.",
    "Missing nav label and aria-current.",
    "Page not reset on filter change.",
    "Page kept only in component state."
  ],
  say: "The heart is a pure getPages function: clamp the current page, collect the boundary pages at each end and the current page plus its siblings, sort them, and walk through inserting an ellipsis where the gap is more than one page, but when exactly one page is hidden I show that page instead, so page 3 of 20 gives 1 2 3 4 … 20. Small totals just show everything. I test the edge cases first: page 1, the last page, the middle and tiny totals. I render a nav with aria-label=\"Pagination\", using links with ?page=N when the URL should change and buttons otherwise, aria-current=\"page\" on the current page, labelled previous and next controls disabled at the ends, and ellipses hidden from screen readers. The page lives in the URL, is clamped when read, and resets to 1 when filters or sorting change, and after paging I scroll or focus to the results.",
  follow: [
    "Close with: test the range function, then wrap it in a labelled nav with URL state.",
    ["How do you keep the control width constant?", "Expand the sibling window near the ends so the number of items stays the same."],
    ["Offset or cursor pagination on the API?", "Offset for page jumps on stable data; cursor for large or changing data and infinite feeds."],
    ["Should ellipses be clickable?", "Optionally they can jump by several pages, but plain text is simpler and common."],
    ["How do you handle focus after paging?", "Move focus to the results heading or the top of the list so keyboard users start reading the new page."]
  ],
  check: [
    ["What is the single-gap rule?", "If only one page is hidden between two shown pages, show it instead of '…'."],
    ["Which attribute marks the current page?", "aria-current=\"page\"."]
  ],
  quiz: [
    ["What does page 10 of 20 show (siblings 1)?", "1 … 9 10 11 … 20."],
    ["What landmark wraps pagination?", "nav with aria-label=\"Pagination\"."],
    ["When should page numbers be links?", "When the page should be reflected in the URL."],
    ["What happens to the page when filters change?", "Reset to page 1."]
  ],
  keys: [
    "Pure range function: boundaries, siblings, ellipses, single-gap rule.",
    "Test edge cases: first, last, middle, small totals.",
    "nav label, links or buttons, aria-current, disabled ends.",
    "Page in the URL, clamped, reset on filter change."
  ],
  moreKeys: [
    "Scroll or focus to results after paging.",
    "Consider cursor pagination for changing data."
  ],
  rule: "Get the range right, mark the current page, keep it in the URL.",
  portal: {
    good: [
      "getPages(current, total, siblings, boundaries): set of first/last + current±siblings, sorted, '…' for gaps > 1, lone page for gap of 1.",
      "nav aria-label=Pagination, links with ?page=N (aria-current=page), disabled prev/next at ends, clamp, reset to 1 on filter change."
    ],
    code: {
      lang: "js",
      tags: ["react", "algorithms", "machine coding"],
      src: "getPages(10, 20) // [1, '…', 9, 10, 11, '…', 20]"
    }
  }
});
