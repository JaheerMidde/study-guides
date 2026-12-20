registerGuide("data-table", {
  id: "data-table",
  track: "machine",
  order: 27,
  level: "Hard",
  title: "Data Table (sort, filter, paginate, select with indeterminate)",
  concepts: ["react", "tables", "derived state", "accessibility", "performance", "machine coding"],
  build: {
    time: "75 min",
    needs: [
      "Sort, filter and pages in the right order",
      "Selection survives paging",
      "Header checkbox with a partial state",
      "Loading, empty and error rows"
    ]
  },
  goal: "You will be able to build a data table with clickable column sorting, a search filter, pagination and row selection with a 'select all' checkbox that shows an indeterminate state, deriving every view from the raw data and a few pieces of UI state, with accessible table markup and a clear plan for server-side data.",
  expects: "Interviewers look for a clean pipeline (filter → sort → paginate) computed from minimal state, stable row ids for selection, correct select-all semantics (page or all rows), aria-sort on headers, resetting the page when filters change, memoisation, and knowing when to move work to the server.",
  ask: [
    "Build a table of orders with sorting, search, pagination and checkboxes.",
    "In which order do you filter, sort and paginate, and why?",
    "What does 'select all' select, and how does the header checkbox show partial selection?",
    "What changes when there are a million rows on the server?"
  ],
  words: [
    ["Raw data", "The full list of rows as received, never mutated by the table."],
    ["View pipeline", "filter → sort → paginate: each step takes the previous result."],
    ["Sort state", "{ key: 'total', direction: 'asc' | 'desc' } or none."],
    ["aria-sort", "On the sorted column header: 'ascending' or 'descending' (only on one column at a time)."],
    ["Filter / search", "Keeping rows that match a query, often case-insensitive across several columns."],
    ["Pagination", "Showing one page of the filtered, sorted rows at a time."],
    ["Selection set", "A Set of selected row ids (never indexes, which change with sorting)."],
    ["Select all", "The header checkbox; decide whether it selects the visible page or all filtered rows."],
    ["Indeterminate", "Header checkbox state when some but not all target rows are selected; set via ref."],
    ["useMemo", "Caching the derived rows so filtering and sorting do not rerun on unrelated renders."],
    ["Stable sort", "Equal values keep their original order; JavaScript's Array.prototype.sort is stable."],
    ["Server-side table", "Sending sort, filter and page parameters to the API and rendering what it returns, for large datasets."]
  ],
  like: [
    "Working with a spreadsheet",
    "You type in the filter box to hide rows, click a column header to sort, and look at one screen of rows at a time. Ticking rows marks them for an action, and the box at the top shows a dash when only some are ticked. The original sheet never changes; you are only changing how you look at it.",
    [
      ["Raw data", "The original sheet."],
      ["Filter → sort → paginate", "Hide rows, order them, then look at one screen."],
      ["Selection by id", "Ticks that stay with the right rows when you re-sort."],
      ["Indeterminate header", "The dash when some rows are ticked."]
    ]
  ],
  flow: [
    "State: query, sort, page, pageSize, selected ids",
    "Derive: filtered → sorted → page rows (useMemo)",
    "Header buttons toggle sort; aria-sort shows direction",
    "Selection Set by id; header checkbox checked/indeterminate",
    "Reset page on filter or sort change; move to server for big data"
  ],
  who: ["minimal state", "filter → sort → paginate", "aria-sort", "select by id", "server when big"],
  read: "Keep only query, sort, page and selected ids in state, derive filtered, sorted and paged rows with useMemo, make column headers buttons that toggle sort and set aria-sort, select rows by id with a header checkbox that is checked, unchecked or indeterminate, reset to page 1 when filters change, and move sorting, filtering and paging to the server for large datasets.",
  explain: [
    "A data table is mostly about deriving views from data. Keep the raw rows untouched and a few pieces of UI state: the search query, the sort (column and direction), the current page and page size, and the set of selected ids. Then compute the view in a fixed order: first filter (fewer rows to sort), then sort, then slice the page. Wrap these in useMemo so they only rerun when their inputs change. Store none of these derived arrays in state; derived data in state goes stale.",
    "Sorting: column headers contain buttons; clicking cycles ascending, descending and (optionally) none. Set `aria-sort` on the active header's `<th>` so screen readers announce 'Total, sorted ascending'. Compare values by type (numbers numerically, strings with localeCompare, dates by time). Filtering: a search input with a debounced query that matches against chosen columns case-insensitively. Whenever the query or sort changes, reset to page 1, or users may be stranded on an empty page.",
    "Selection uses ids, never indexes, because indexes change when sorting or filtering. Row checkboxes toggle ids in a Set. The header checkbox's meaning must be decided: usually it selects all rows on the current page, with an optional 'Select all 1,240 orders' link for the full filtered set. Its state is derived: all target rows selected → checked; some → indeterminate (set via ref, since there is no attribute); none → unchecked. For big datasets, move filter, sort and pagination to the server: send them as query parameters, keep them in the URL, show a loading state, and remember that 'select all' then means a query, not a list of ids."
  ],
  steps: [
    [
      "State",
      "`const [query, setQuery] = useState(''); const [sort, setSort] = useState({ key: 'date', dir: 'desc' }); const [page, setPage] = useState(1); const [selected, setSelected] = useState(new Set());`",
      "Everything else is derived."
    ],
    [
      "Derive the pipeline",
      "`const filtered = useMemo(() => rows.filter(r => matches(r, query)), [rows, query]); const sorted = useMemo(() => [...filtered].sort(compare(sort)), [filtered, sort]); const pageRows = sorted.slice((page - 1) * size, page * size);`",
      "Copy before sorting; never sort the original array in place."
    ],
    [
      "Sortable headers",
      "`<th aria-sort={sort.key === col.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}><button onClick={() => toggleSort(col.key)}>{col.label}</button></th>`",
      "Buttons are keyboard accessible; aria-sort announces direction."
    ],
    [
      "Selection",
      "Row: a checkbox with `checked={selected.has(r.id)}`, an onChange that toggles the id, and an aria-label like 'Select order o1'. Header: compute `allOn` (every page row selected) and `someOn` (any selected), then set `ref.current.indeterminate = someOn && !allOn`.",
      "Ids keep selections attached to the right rows after sorting."
    ],
    [
      "Reset and states",
      "Reset page to 1 when query or sort changes; clamp page when the number of pages shrinks; show 'No orders match' for empty results and a caption describing the table.",
      "Avoid empty pages and confusing blank tables."
    ],
    [
      "Scale up",
      "For large data: debounce the search, send `?q=&sort=&page=` to the server, keep it in the URL, show loading rows, virtualise long pages, and treat 'select all matching' as a server-side query.",
      "The browser should not sort a million rows."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "The data-table derivation pipeline",
      boxes: {
        raw: ["Raw rows (480)", 0, 1],
        filt: ["1. Filter (120)", 1, 1],
        sort: ["2. Sort (copy!)", 2, 1],
        page: ["3. Slice page (20)", 3, 1],
        sel: ["Header checkbox state", 3, 2]
      },
      arrows: [["raw", "filt"], ["filt", "sort"], ["sort", "page"], ["page", "sel"]],
      frames: [
        {
          caption: "Never mutate or discard raw rows. Store only UI state: `query`, `sort`, `page`, `pageSize` and `selectedIds`.",
          on: ["raw"],
          hide: ["filt", "sort", "page", "sel"]
        },
        {
          caption: "Filter first. It cuts work for sorting and ensures the page count matches the search results.",
          on: ["raw", "filt"],
          hide: ["sort", "page", "sel"]
        },
        {
          caption: "Sort a shallow copy (`[...filtered].sort(...)`) across ALL matching rows so page 1 truly shows the global top 20.",
          on: ["filt", "sort"],
          hide: ["page", "sel"]
        },
        {
          caption: "Paginate last with `slice(start, end)`. When `query` or `sort` changes, reset `page` back to `1` so users don't land on an empty page.",
          on: ["sort", "page"],
          hide: ["sel"]
        },
        {
          caption: "Compute header checkbox state from the visible page rows: `none` unchecked, `some` indeterminate, `all` checked. Show a clear banner if offering 'Select all 120 matching'.",
          on: ["page", "sel"]
        }
      ]
    },
    gives: "A responsive, accessible table where sorting, filtering, paging and selection always agree, and a clear path to server-side data.",
    not: "Client-side processing does not scale indefinitely; past a few thousand rows, move the work to the server or a worker."
  },
  tables: [
    {
      at: 2,
      title: "Why filter → sort → paginate",
      head: ["Order", "Result"],
      rows: [
        ["Filter, then sort, then paginate", "Correct, and sorting runs on fewer rows"],
        ["Paginate, then sort", "Wrong: only the current page is sorted"],
        ["Paginate, then filter", "Wrong: pages show fewer rows and miss matches"],
        ["Sort, then filter", "Correct but slower (sorting more rows)"]
      ],
      note: "Pagination is always last."
    },
    {
      at: 4,
      title: "Header checkbox state",
      head: ["Rows selected (on page)", "Header checkbox", "Clicking it"],
      rows: [
        ["None", "Unchecked", "Selects all on page"],
        ["Some", "Indeterminate", "Selects all on page"],
        ["All", "Checked", "Clears page selection"]
      ],
      note: "Offer 'Select all N matching' separately when needed."
    }
  ],
  more: {
    2: {
      how: "The pipeline and header state, without React:",
      lang: "js",
      code: "const rows = [\n  { id: 'o1', customer: 'Ana', total: 120 }, { id: 'o2', customer: 'Bo', total: 40 },\n  { id: 'o3', customer: 'Ana', total: 75 }, { id: 'o4', customer: 'Cy', total: 300 },\n];\nconst query = 'ana', sort = { key: 'total', dir: 'desc' }, page = 1, size = 1;\nconst filtered = rows.filter((r) => r.customer.toLowerCase().includes(query));\nconst sorted = [...filtered].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * (a[sort.key] - b[sort.key]));\nconst pageRows = sorted.slice((page - 1) * size, page * size);\nconst selected = new Set(['o1']);\nconst all = pageRows.every((r) => selected.has(r.id)), some = pageRows.some((r) => selected.has(r.id));\nconsole.log('page:', pageRows.map((r) => r.id).join(','), '| pages:', Math.ceil(sorted.length / size), '| header:', all ? 'checked' : some ? 'mixed' : 'unchecked');",
      out: "page: o1 | pages: 2 | header: checked",
      see: "Filtered to Ana's orders, sorted by total descending, page 1 of 2 shows o1, which is selected."
    }
  },
  staff: [
    "Once you're comfortable with the table, consider a headless library (TanStack Table) for column definitions, sorting, filtering and selection logic, keeping full control of markup.",
    "Put table state in the URL (query, sort, page) so views are shareable and Back works.",
    "Design server APIs with cursor or keyset pagination for large tables, and return total counts only when affordable.",
    "Plan responsive behaviour: horizontal scroll with a sticky first column, or a card layout on small screens, keeping table semantics where possible."
  ],
  deeper: {
    titles: [
      "Headless table libraries",
      "Table state in the URL",
      "Server pagination for big tables",
      "Responsive tables"
    ],
    next: ["pagination-ellipsis", "nested-checkbox-tree", "virtualized-list-dynamic-heights"]
  },
  practice: {
    title: "Table checklist",
    after: 2,
    points: [
      ["Pipeline", "filter → sort → paginate, memoised."],
      ["Sort", "Header buttons, aria-sort, typed comparisons."],
      ["Select", "Ids in a Set; header indeterminate via ref."]
    ]
  },
  senior: {
    layers: {
      title: "Data table bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Wrong rows selected after sorting", "Selection by index", "Select by id"],
        ["Sorting only reorders the current page", "Paginated before sorting", "filter → sort → paginate"],
        ["Original data reordered", "sort() on the source array", "Copy before sorting"],
        ["Empty page after searching", "Page not reset", "Reset/clamp page on query change"],
        ["Screen reader cannot tell sort direction", "No aria-sort", "aria-sort on the sorted th"]
      ],
      note: "Derive views, select by id, reset page."
    },
    groups: [
      [
        "Comparing values",
        [
          ["Numbers and dates", "a − b (dates via getTime)."],
          ["Strings", "a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })."]
        ]
      ]
    ],
    measure: [
      "Time to filter/sort on the largest client dataset; switch to server when it exceeds ~50 ms."
    ],
    code: {
      lang: "js",
      src: "const names = ['item10', 'Item2', 'item1'];\nconsole.log([...names].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })).join(', '));",
      see: "`item1, Item2, item10`. Natural, case-insensitive sorting for strings."
    },
    add: "A strong answer keeps minimal UI state, derives filter → sort → paginate with useMemo, uses typed comparisons and aria-sort, selects by id with a derived indeterminate header, resets pages on filter changes, and moves work to the server and URL for large data."
  },
  scenario: {
    title: "sorting only the current page and breaking select-all",
    text: [
      "Your orders table shows 20 rows per page out of 480 orders. A support agent searches for `'pending'`, sorts by Amount descending, and notices the highest order is on page 3 instead of page 1 — because the code sliced the page before sorting.",
      "Then they click 'Select all' on page 1 and hit Delete, expecting to delete 20 visible orders, and the confirmation modal says 'Delete 480 orders?'."
    ],
    code: {
      lang: "js",
      src: "const pageRows = rows.slice(page * 20, (page + 1) * 20);  // WRONG ORDER\nconst sorted = pageRows.sort((a, b) => b.amount - a.amount); // mutates AND misses other pages"
    },
    asks: [
      "In what exact order must filter, sort and paginate run — and why?",
      "How do you make a sortable column header accessible to screen readers?",
      "How do you compute the tri-state (`checked` vs `indeterminate`) header checkbox?"
    ]
  },
  prereqs: ["pagination-ellipsis", "nested-checkbox-tree", "virtualized-list-dynamic-heights"],
  edge: [
    {
      q: "How do you set the `indeterminate` dash state on a React checkbox?",
      a: "`indeterminate` is a DOM property, not an HTML attribute. Attach a `ref` and set `el.indeterminate = someSelected && !allSelected` inside an effect."
    },
    {
      q: "Why should sorting use a `<button>` inside `<th>` and `aria-sort` on the `<th>`?",
      a: "Putting `onClick` directly on `<th>` breaks keyboard focus and activation. A real `<button>` handles Enter/Space natively, while `aria-sort=\"ascending\"` or `\"descending\"` on the `<th>` announces the sort direction to screen readers."
    },
    {
      q: "Why does `a.name < b.name` sort `'apple'` after `'Zebra'`?",
      a: "Code-point order puts all uppercase letters before lowercase letters. Use `a.name.localeCompare(b.name)` (or a reused `Intl.Collator` for large arrays) for human-friendly string sorting."
    },
    {
      q: "A row is deleted while selected, or filtered out. What should happen to `selectedIds`?",
      a: "Prune deleted IDs immediately. For filtered-out rows, either clear selection on filter change or explicitly show 'N selected (M hidden by filter)' so bulk actions never surprise the user."
    },
    {
      q: "At what row count should you move filter/sort/paginate to the server?",
      a: "Once downloading the full dataset hurts load time or memory (typically >5,000–10,000 rows, or any sensitive multi-tenant table). Keep the same UI state shape, sync it to URL search params, and send it to the API with cursor or offset pagination."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: aria-sort", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-sort"],
    ["W3C WAI: Sortable Table Example", "https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/"],
    ["TanStack Table documentation", "https://tanstack.com/table/latest"]
  ],
  code: `import { useEffect, useMemo, useRef, useState } from 'react';

const COLUMNS = [
  { key: 'id', label: 'Order', type: 'string' },
  { key: 'customer', label: 'Customer', type: 'string' },
  { key: 'total', label: 'Total', type: 'number' },
  { key: 'date', label: 'Date', type: 'date' },
];

function compare({ key, dir }) {
  const col = COLUMNS.find((c) => c.key === key);
  const sign = dir === 'asc' ? 1 : -1;
  return (a, b) => {
    if (col.type === 'number') return sign * (a[key] - b[key]);
    if (col.type === 'date') return sign * (new Date(a[key]) - new Date(b[key]));
    return sign * String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true, sensitivity: 'base' });
  };
}

export function OrdersTable({ rows, pageSize = 20 }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(() => new Set());
  const headerRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.customer.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)) : rows;
  }, [rows, query]);
  const sorted = useMemo(() => [...filtered].sort(compare(sort)), [filtered, sort]);   // copy, then sort
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const pageRows = sorted.slice((current - 1) * pageSize, current * pageSize);

  useEffect(() => { setPage(1); }, [query, sort]);                          // reset on change

  const allOn = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  const someOn = pageRows.some((r) => selected.has(r.id));
  useEffect(() => { if (headerRef.current) headerRef.current.indeterminate = someOn && !allOn; }, [someOn, allOn]);

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  const toggleRow = (id) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const togglePage = () => setSelected((prev) => {
    const n = new Set(prev);
    pageRows.forEach((r) => (allOn ? n.delete(r.id) : n.add(r.id)));
    return n;
  });

  return (
    <div>
      <label>Search orders <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <table>
        <caption>Orders ({sorted.length}), page {current} of {pages}</caption>
        <thead>
          <tr>
            <th scope="col"><input ref={headerRef} type="checkbox" checked={allOn} onChange={togglePage} aria-label="Select all orders on this page" /></th>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                <button type="button" onClick={() => toggleSort(c.key)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.length === 0 && <tr><td colSpan={COLUMNS.length + 1}>No orders match “{query}”.</td></tr>}
          {pageRows.map((r) => (
            <tr key={r.id} aria-selected={selected.has(r.id)}>
              <td><input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleRow(r.id)} aria-label={\`Select order \${r.id}\`} /></td>
              <td>{r.id}</td><td>{r.customer}</td><td>{r.total}</td><td>{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
      <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
      <p>{selected.size} selected</p>
    </div>
  );
}`,
  walk: [
    "Only query, sort, page and selected ids are state; filtered, sorted and page rows are derived with useMemo in the order filter → sort → paginate.",
    "Sorting copies the array first and compares by column type, with natural, case-insensitive string comparison.",
    "Headers are buttons inside th elements with aria-sort on the active column.",
    "The page resets to 1 when the query or sort changes and is clamped if pages shrink.",
    "Selection is a Set of ids; the header checkbox selects or clears the current page and shows indeterminate via a ref.",
    "A caption describes the table, empty results show a message, and labelled checkboxes identify each order."
  ],
  blocks: {
    main: ["jsx", "Sortable, filterable, paginated table with id-based selection"],
    intro: "The pipeline and header state in plain JavaScript:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "filter → sort → paginate → header state",
        src: "const rows = [\n  { id: 'o1', customer: 'Ana', total: 120 }, { id: 'o2', customer: 'Bo', total: 40 },\n  { id: 'o3', customer: 'Ana', total: 75 }, { id: 'o4', customer: 'Cy', total: 300 },\n];\nconst query = 'ana', sort = { key: 'total', dir: 'desc' }, page = 1, size = 1;\nconst filtered = rows.filter((r) => r.customer.toLowerCase().includes(query));\nconst sorted = [...filtered].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * (a[sort.key] - b[sort.key]));\nconst pageRows = sorted.slice((page - 1) * size, page * size);\nconst selected = new Set(['o1']);\nconst all = pageRows.every((r) => selected.has(r.id)), some = pageRows.some((r) => selected.has(r.id));\nconsole.log('page:', pageRows.map((r) => r.id).join(','), '| pages:', Math.ceil(sorted.length / size), '| header:', all ? 'checked' : some ? 'mixed' : 'unchecked');",
        out: "page: o1 | pages: 2 | header: checked",
        notes: [
          "Pagination is always the last step."
        ]
      },
      {
        lang: "js",
        title: "pure filter -> sort -> paginate + tri-state header checkbox (runnable)",
        src: "function deriveTable(rows, { query = '', sort = { key: 'id', dir: 'asc' }, page = 1, pageSize = 2, selected = new Set() }) {\n  const q = query.trim().toLowerCase();\n  const filtered = q ? rows.filter((r) => r.customer.toLowerCase().includes(q)) : rows;\n  const mul = sort.dir === 'desc' ? -1 : 1;\n  const sorted = [...filtered].sort((a, b) => {\n    const va = a[sort.key], vb = b[sort.key];\n    return typeof va === 'number' ? (va - vb) * mul : String(va).localeCompare(String(vb)) * mul;\n  });\n  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));\n  const safePage = Math.min(Math.max(1, page), totalPages);\n  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);\n  const selectedOnPage = pageRows.filter((r) => selected.has(r.id)).length;\n  return {\n    pageRows,\n    totalMatching: filtered.length,\n    safePage,\n    checked: pageRows.length > 0 && selectedOnPage === pageRows.length,\n    indeterminate: selectedOnPage > 0 && selectedOnPage < pageRows.length,\n  };\n}\n\nconst orders = [\n  { id: 1, customer: 'Maya', amount: 40 },\n  { id: 2, customer: 'Arjun', amount: 180 },\n  { id: 3, customer: 'maya Lin', amount: 95 },\n];\nconst view = deriveTable(orders, {\n  query: 'maya',\n  sort: { key: 'amount', dir: 'desc' },\n  selected: new Set([3]),\n});\nconsole.log(view.pageRows.map((r) => r.id + ':' + r.amount), 'checked:', view.checked, 'indeterminate:', view.indeterminate);",
        out: "[ '3:95', '1:40' ] checked: false indeterminate: true",
        notes: [
          "Notice `safePage` clamps out-of-range page numbers so deleting the last item on page 5 never strands the user on an empty view.",
          "Cloning with `[...filtered]` keeps the original `orders` array untouched, which React memoization relies on."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pageRows", label: "Rows on page", min: 1, max: 20, value: 10 },
      { id: "selected", label: "Of which selected", min: 0, max: 20, value: 4 }
    ],
    run: v => {
      const sel = Math.min(v.selected, v.pageRows);
      const state = sel === 0 ? 'unchecked' : sel === v.pageRows ? 'checked' : 'indeterminate (dash)';
      return `Header checkbox: <b>${state}</b>. Clicking it will ${sel === v.pageRows ? 'clear' : 'select'} all ${v.pageRows} rows on this page.`;
    }
  },
  exercises: [
    [
      "Pipeline order",
      "A teammate paginates first and then sorts the page. What goes wrong?",
      "Which rows are sorted?",
      "Only the current page is sorted, so page 1 does not contain the overall top rows. Filter, then sort, then paginate."
    ],
    [
      "Selection bug",
      "After sorting, checked rows change. Why?",
      "What identifies a row?",
      "Selection is stored by index. Store row ids in a Set."
    ],
    [
      "Big data",
      "The table must handle 2 million orders. What changes?",
      "Where does the work happen?",
      "Send query, sort and page to the server (in the URL), show loading states, debounce search, and make 'select all matching' a server-side operation."
    ]
  ],
  myths: [
    ["Store the filtered list in state.", "Derive it with useMemo to avoid stale data."],
    ["Sorting the original array is fine.", "Copy first; sort mutates."],
    ["Select all always means every row.", "Decide: current page or all matching, and make it clear."],
    ["The header checkbox can be two-state.", "Partial selection needs the indeterminate property."],
    ["Client-side tables scale forever.", "Large datasets belong on the server."]
  ],
  mistakes: [
    "Selecting by index.",
    "Wrong pipeline order.",
    "Mutating source data while sorting.",
    "Not resetting page on filter change.",
    "Missing aria-sort and labels."
  ],
  say: "I keep only UI state, the search query, the sort column and direction, the page, and a Set of selected ids, and derive the view in a fixed pipeline with useMemo: filter first, then sort a copy with type-aware comparisons, then slice the page. Headers are buttons inside th elements that toggle sort, and the active one has aria-sort ascending or descending. The page resets to 1 when the query or sort changes and is clamped when pages shrink. Selection uses ids so sorting doesn't move ticks; the header checkbox selects or clears the current page and its checked or indeterminate state is derived, with indeterminate set through a ref. I add a caption, empty state and labelled checkboxes. For large data I move filter, sort and paging to the server via URL parameters, debounce search, and treat select-all-matching as a server query; a headless library like TanStack Table can handle the logic.",
  follow: [
    "Close with: minimal state, derived pipeline, id-based selection, server when big.",
    ["How do you sort by multiple columns?", "Keep an ordered list of sort keys and compare by each until one differs."],
    ["How do you make column widths stable?", "Set table-layout: fixed with column widths, or explicit widths per column."],
    ["Should rows be clickable?", "Provide an explicit link or button per row; clickable rows alone are hard for keyboard users."],
    ["Where should filter state live?", "In the URL for shareable views, synced with the table."]
  ],
  check: [
    ["What is the correct order of operations?", "Filter, then sort, then paginate."],
    ["Why select by id?", "Indexes change when sorting or filtering; ids stay with the row."]
  ],
  quiz: [
    ["Which attribute announces sort direction?", "aria-sort on the header cell."],
    ["How do you avoid mutating data when sorting?", "Sort a copy: [...rows].sort(...)."],
    ["When is the header checkbox indeterminate?", "When some but not all target rows are selected."],
    ["What should happen to the page after a new search?", "Reset to page 1."]
  ],
  keys: [
    "Minimal UI state; derive filter → sort → paginate.",
    "Header buttons with aria-sort; typed comparisons on a copy.",
    "Selection Set by id; derived indeterminate header.",
    "Reset pages; server-side for large data."
  ],
  moreKeys: [
    "Caption and empty state.",
    "URL state for shareable views."
  ],
  rule: "Filter, sort, then page; select by id; let the server do the heavy lifting.",
  portal: {
    good: [
      "State: query, sort, page, selected ids; derive filtered → sorted (copy, typed compare) → page with useMemo; reset page on change.",
      "th with button + aria-sort; selection Set by id; header checkbox checked/indeterminate via ref; server-side params for big data."
    ],
    code: {
      lang: "js",
      tags: ["react", "tables", "machine coding"],
      src: "const pageRows = [...rows.filter(match)].sort(cmp).slice((page - 1) * size, page * size);"
    }
  }
});
