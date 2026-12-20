registerGuide("virtualized-list-dynamic-heights", {
  id: "virtualized-list-dynamic-heights",
  track: "machine",
  order: 26,
  level: "Hard",
  title: "Virtualized List with Dynamic Row Heights",
  concepts: ["react", "virtualization", "performance", "ResizeObserver", "algorithms", "machine coding"],
  build: {
    time: "75 min",
    needs: [
      "Only visible rows are in the page",
      "Rows may have any height",
      "No jumping when heights are measured",
      "Scroll to a row, and keyboard support"
    ]
  },
  goal: "You will be able to build a list that renders only the rows near the viewport even when every row has a different height: estimate heights first, measure real heights with ResizeObserver, keep cumulative offsets, find the first visible row with binary search, render a small overscan buffer, and keep the scroll position stable when measurements change.",
  expects: "This is a senior machine-coding challenge. Interviewers expect the core idea (spacer height plus absolutely positioned or translated rows), the dynamic-height twist (estimate, measure, correct offsets), efficient lookup (prefix sums and binary search), overscan, scroll anchoring, and awareness of accessibility and find-in-page trade-offs.",
  ask: [
    "Render 10,000 messages of different heights smoothly.",
    "How do you know which rows are visible if you do not know their heights?",
    "How do you find the first visible row quickly?",
    "What happens to the scroll position when a row above the viewport turns out taller than estimated?"
  ],
  words: [
    ["Virtualisation", "Rendering only the items currently visible (plus a buffer), instead of all of them."],
    ["Viewport", "The scrolling container's visible area."],
    ["Total height spacer", "An inner element as tall as all rows combined, so the scrollbar behaves as if everything were rendered."],
    ["Estimated height", "A guess (for example 80px) used before a row has been measured."],
    ["Measured height", "The real height read after rendering, typically with ResizeObserver."],
    ["Offsets (prefix sums)", "offset[i] = sum of heights of rows before i; row i starts at offset[i]."],
    ["Binary search", "Finding the first row whose bottom is below scrollTop in O(log n) using the sorted offsets."],
    ["Overscan", "Extra rows rendered above and below the viewport to avoid blank gaps during fast scrolling."],
    ["ResizeObserver", "A browser API that reports when an element's size changes, for example when an image inside loads."],
    ["Scroll anchoring", "Adjusting scrollTop when rows above the viewport change height, so the visible content does not jump."],
    ["translateY positioning", "Placing each rendered row at its offset with transform: translateY(offset)."],
    ["TanStack Virtual", "A popular headless library that implements measured, dynamic virtualisation."]
  ],
  like: [
    "Reading a very long scroll through a small window",
    "Imagine a scroll of paper kilometres long behind a small window. You only need to unroll the part behind the window (visible rows) plus a little either side (overscan). If you do not know how long each paragraph is, you guess, then measure as you go, and if a paragraph above turns out longer, you shift the paper so the words in the window do not jump.",
    [
      ["Spacer", "The full length of the scroll, so the scrollbar is right."],
      ["Visible range", "The part behind the window."],
      ["Estimate then measure", "Guessing paragraph length, then correcting."],
      ["Scroll anchoring", "Shifting the paper so the window's text stays still."]
    ]
  ],
  flow: [
    "Heights array starts with estimates; compute offsets (prefix sums) and total height",
    "On scroll: binary search the first row at scrollTop; walk until past scrollTop + viewport height",
    "Render that range plus overscan, each at translateY(offset)",
    "Measure rendered rows with ResizeObserver; update heights and offsets",
    "If a changed row is above the viewport, adjust scrollTop by the difference"
  ],
  who: ["spacer + range", "estimate then measure", "prefix sums", "binary search", "scroll anchoring"],
  read: "Keep a height per row (estimated until measured) and prefix-sum offsets; on scroll, binary-search the first visible row and render it plus overscan inside a spacer as tall as all rows, positioning rows with translateY. Measure rendered rows with ResizeObserver, update offsets, and when a row above the viewport changes height, shift scrollTop by the difference so nothing jumps.",
  explain: [
    "The basic idea of virtualisation is simple. Inside a scroll container, put a spacer element as tall as all rows combined, so the scrollbar looks right. On every scroll, work out which rows overlap the visible area and render only those, each positioned at its offset (with transform: translateY). With 10,000 rows you might render 20, so the DOM stays small and scrolling stays smooth. With fixed heights the maths is trivial: first index = floor(scrollTop / rowHeight).",
    "Different heights make it interesting, because you do not know a row's height until it is rendered (text wraps differently, images load). The standard approach is: start every row with an estimated height, compute offsets as prefix sums (offset[i] = offset[i−1] + height[i−1]) and the total height. Render the visible range using those estimates, then measure each rendered row with a ResizeObserver and store the real height. Recompute offsets from that row onwards. Over time the estimates are replaced by real values for rows the user has seen.",
    "Two details make it production quality. First, finding the first visible row should not loop through 10,000 offsets on every scroll; because offsets are sorted, binary search finds the row containing scrollTop in O(log n). Second, scroll anchoring: if a row above the viewport is measured taller than estimated, everything below moves down and the content the user is reading jumps. Fix it by adding the height difference to scrollTop when the changed row is above the current first visible row. Render a few rows of overscan in each direction to avoid gaps, and remember the trade-offs: content that is not rendered cannot be found with the browser's find-in-page, and screen readers only see rendered rows, so provide aria-rowcount or setsize information where possible. In production, TanStack Virtual implements all of this."
  ],
  steps: [
    [
      "Heights and offsets",
      "`heights = new Array(count).fill(estimate)`; `offsets[0] = 0; offsets[i] = offsets[i-1] + heights[i-1]`; `total = offsets[count-1] + heights[count-1]`.",
      "Prefix sums let you find any row's position instantly."
    ],
    [
      "Visible range with binary search",
      "Binary search the largest i with offsets[i] <= scrollTop → start. Then advance end while offsets[end] < scrollTop + viewportHeight. Add overscan: start − 3 and end + 3, clamped.",
      "O(log n) per scroll instead of O(n)."
    ],
    [
      "Render",
      "A spacer div with `height: total` and `position: relative`; each rendered row is an absolutely positioned div moved down with a translateY of its offset, and gets a ref so it can be measured.",
      "Only start..end rows exist in the DOM."
    ],
    [
      "Measure with ResizeObserver",
      "Observe each rendered row; when its height differs from heights[i], update heights[i] and recompute offsets from i onwards (or mark dirty and recompute lazily).",
      "Images loading later also trigger a correction."
    ],
    [
      "Scroll anchoring",
      "If the measured row i is before the current start index, add (newHeight − oldHeight) to container.scrollTop.",
      "Visible content stays still while estimates are corrected."
    ],
    [
      "Polish",
      "Throttle scroll handling to animation frames, use a sensible estimate (average measured height), support scrollToIndex, and add aria-setsize/aria-posinset on rows for assistive technology.",
      "Or use TanStack Virtual's measureElement for the same behaviour."
    ]
  ],
  detail: {
    stepper: {
      at: 5,
      title: "Scroll anchoring when a row above grows",
      boxes: {
        r0: ["Row 0: est 60 -> 180", 0, 0],
        r1: ["Row 1 (top of view)", 1, 0],
        st: ["scrollTop: 60 -> 180", 2, 0],
        d: ["delta = +120 px", 1, 1]
      },
      arrows: [["r0", "d"], ["d", "st"], ["st", "r1"]],
      frames: [
        {
          caption: "Before measuring, Row 0 was estimated at 60 px. `scrollTop` is 60 px, so the user is looking right at the top of Row 1.",
          on: ["r0", "r1", "st"],
          text: { r0: "Row 0: est 60 px", st: "scrollTop: 60 px" },
          hide: ["d"]
        },
        {
          caption: "Row 0 finishes rendering/loading an image. `ResizeObserver` reports its real height is 180 px.",
          on: ["r0", "d"],
          text: { r0: "Row 0: real 180 px", st: "scrollTop: 60 px" }
        },
        {
          caption: "Because Row 0 starts above the viewport (`offset < scrollTop`), Row 1 gets pushed down by `delta = +120 px`.",
          on: ["d", "r1"],
          text: { st: "scrollTop: 60 px" }
        },
        {
          caption: "Adding `delta` (`+120 px`) to `scrollTop` keeps Row 1 pinned to the exact same screen pixel.",
          on: ["st", "r1"],
          text: { st: "scrollTop: 180 px" }
        }
      ]
    },
    gives: "Smooth scrolling through huge lists with variable content, a small DOM, accurate scrollbars and no jumping content.",
    not: "Virtualisation removes off-screen rows from the DOM, so find-in-page, printing and some assistive technology behaviours change; consider pagination or content-visibility when those matter more."
  },
  tables: [
    {
      at: 2,
      title: "Fixed versus dynamic heights",
      head: ["", "Fixed height", "Dynamic height"],
      rows: [
        ["First visible row", "floor(scrollTop / h)", "Binary search on offsets"],
        ["Row position", "i × h", "offsets[i] (prefix sums)"],
        ["Total height", "count × h", "Sum of known + estimated heights"],
        ["Measurement", "Not needed", "ResizeObserver per rendered row"],
        ["Scroll jumps", "None", "Need anchoring corrections"]
      ],
      note: "Dynamic heights add measuring and anchoring on top of the same core idea."
    }
  ],
  more: {
    2: {
      how: "Prefix sums and binary search for the visible range:",
      lang: "js",
      code: "function offsetsOf(heights) {\n  const o = [0];\n  for (let i = 1; i < heights.length; i++) o[i] = o[i - 1] + heights[i - 1];\n  return o;\n}\nfunction findStart(offsets, scrollTop) {\n  let lo = 0, hi = offsets.length - 1;\n  while (lo < hi) {\n    const mid = Math.ceil((lo + hi) / 2);\n    if (offsets[mid] <= scrollTop) lo = mid; else hi = mid - 1;\n  }\n  return lo;\n}\nconst heights = [40, 120, 60, 200, 80, 50, 90];\nconst offsets = offsetsOf(heights);\nconst start = findStart(offsets, 230);\nlet end = start;\nwhile (end < heights.length && offsets[end] < 230 + 300) end++;\nconsole.log('offsets:', offsets.join(','), '| visible rows:', start + '-' + (end - 1));",
      out: "offsets: 0,40,160,220,420,500,550 | visible rows: 3-5",
      see: "Row 3 starts at 220 (just above scrollTop 230); rows up to 5 overlap the 300px viewport (row 6 starts at 550, below 230 + 300 = 530)."
    }
  },
  staff: [
    "Once you're comfortable with the algorithm, prefer a well-tested library (TanStack Virtual, react-window variants) in production and focus your effort on estimates, item keys and scroll restoration.",
    "Use a Fenwick tree (binary indexed tree) if heights change often in huge lists, giving O(log n) updates and prefix queries.",
    "Consider CSS content-visibility: auto with contain-intrinsic-size for moderately long lists; it keeps find-in-page and accessibility while skipping rendering work.",
    "Measure: DOM node count, scroll frame times and memory, before and after virtualising."
  ],
  deeper: {
    titles: [
      "Libraries versus hand-rolled virtualisation",
      "Fenwick trees for frequent height changes",
      "content-visibility as a lighter alternative",
      "Measuring the benefit"
    ],
    next: ["virtualisation", "catalog-5000-dom-gpu-heap", "infinite-scroll-feed"]
  },
  practice: {
    title: "Build it step by step",
    after: 3,
    points: [
      ["Fixed heights", "Spacer + floor(scrollTop / h)."],
      ["Dynamic", "Estimates, prefix sums, binary search, ResizeObserver."],
      ["Anchoring", "Adjust scrollTop for rows above the viewport."]
    ]
  },
  senior: {
    layers: {
      title: "Virtual list problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Content jumps while scrolling up", "Rows above measured taller than estimated", "Scroll anchoring correction"],
        ["Blank gaps on fast scroll", "No overscan, slow rendering", "Overscan rows, lighter row components"],
        ["Scroll handler slow with 100k rows", "Linear search for start", "Binary search on offsets"],
        ["Rows overlap after images load", "Heights not re-measured", "ResizeObserver on rendered rows"],
        ["Ctrl+F cannot find text", "Off-screen rows not in DOM", "Search feature in UI or content-visibility instead"]
      ],
      note: "Estimate, measure, correct, anchor."
    },
    groups: [
      [
        "Good estimates",
        [
          ["Start", "A typical row height."],
          ["Improve", "Use the running average of measured rows."]
        ]
      ]
    ],
    measure: [
      "DOM nodes rendered, frame time while scrolling, memory with 10k+ items."
    ],
    code: {
      lang: "js",
      src: "const count = 10000;\nconst viewport = 600;\nconst avg = 80;\nconst overscan = 6;\nconsole.log('rendered rows:', Math.ceil(viewport / avg) + overscan, 'of', count);",
      see: "`rendered rows: 14 of 10000`. The DOM stays tiny regardless of list length."
    },
    add: "A strong answer explains spacer plus rendered range, handles unknown heights with estimates, ResizeObserver measurement and prefix sums, finds the start with binary search, uses overscan, corrects scroll position for rows above the viewport, and weighs accessibility trade-offs and library use."
  },
  scenario: {
    title: "a chat view that jumps backwards every time you scroll up",
    text: [
      "Your app renders 10,000 chat messages of varying heights (one-liners, images, code blocks). You estimate 60 px per row so the DOM only mounts 20 nodes.",
      "Scrolling down feels smooth — until you scroll up into taller 180 px messages. As each row mounts and gets measured, the whole viewport lurches downward by 120 px and users lose their place."
    ],
    code: {
      lang: "js",
      src: "function onMeasure(index, realHeight) {\n  heights[index] = realHeight;     // updates offsets below it\n  // missing: if index is ABOVE scrollTop, adjust scrollTop by delta!\n}"
    },
    asks: [
      "Why do dynamic heights need a prefix-sum array + binary search instead of `Math.floor(scrollTop / rowHeight)`?",
      "When a measured row grows from 60 px to 180 px above the viewport, how much must `scrollTop` move?",
      "How do you avoid thrashing layout when 15 rows resize in the same frame?"
    ]
  },
  prereqs: ["virtualisation", "catalog-5000-dom-gpu-heap", "infinite-scroll-feed"],
  edge: [
    {
      q: "How fast is finding the first visible row with prefix sums and binary search?",
      a: "`O(log n)` per scroll event. For 100,000 rows that is at most 17 comparisons instead of scanning 100,000 entries."
    },
    {
      q: "Should you rebuild the full prefix-sum array on every single `ResizeObserver` callback?",
      a: "No! Only recompute offsets starting from the earliest resized index `minIndex`, and batch updates once per `ResizeObserver` delivery (which already fires with an array of all resized entries)."
    },
    {
      q: "What if a user scrolls fast with the scrollbar thumb?",
      a: "Add an overscan buffer (for example 3–5 extra rows above and below the viewport) so fast scrolling rarely flashes blank space before rows mount."
    },
    {
      q: "What happens to `position: absolute` rows if their content includes `<img>` without dimensions?",
      a: "Images report 0 px height until loaded, then jump when they finish decoding. Always reserve `width`/`height` or `aspect-ratio` so measurements settle quickly."
    },
    {
      q: "How does keyboard `Ctrl+F` (find in page) interact with virtualized lists?",
      a: "Browsers can only match mounted DOM nodes, so offscreen rows won't be found by native `Ctrl+F`. If in-page search matters, offer a dedicated search input that filters/scrolls to the matching index."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["TanStack Virtual: Dynamic sizes", "https://tanstack.com/virtual/latest/docs/framework/react/examples/dynamic"],
    ["MDN: ResizeObserver", "https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver"],
    ["web.dev: Virtualize large lists", "https://web.dev/articles/virtualize-long-lists-react-window"]
  ],
  code: `import { useLayoutEffect, useMemo, useRef, useState } from 'react';

function findStart(offsets, scrollTop) {
  let lo = 0, hi = offsets.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (offsets[mid] <= scrollTop) lo = mid; else hi = mid - 1;
  }
  return lo;
}

export function VirtualList({ items, estimate = 80, height = 600, overscan = 3, renderItem }) {
  const containerRef = useRef(null);
  const heights = useRef(new Map());        // index -> measured height
  const [scrollTop, setScrollTop] = useState(0);
  const [version, setVersion] = useState(0); // bump when measurements change

  const offsets = useMemo(() => {
    const o = new Array(items.length);
    let acc = 0;
    for (let i = 0; i < items.length; i++) { o[i] = acc; acc += heights.current.get(i) ?? estimate; }
    o.total = acc;
    return o;
  }, [items.length, estimate, version]);

  const first = items.length ? findStart(offsets, scrollTop) : 0;
  let last = first;
  while (last < items.length && offsets[last] < scrollTop + height) last++;
  const start = Math.max(0, first - overscan);
  const end = Math.min(items.length, last + overscan);

  // Measure rendered rows; correct scroll for rows above the viewport (anchoring)
  const observer = useMemo(() => new ResizeObserver((entries) => {
    let changed = false, shift = 0;
    for (const entry of entries) {
      const i = Number(entry.target.dataset.index);
      const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
      const old = heights.current.get(i) ?? estimate;
      if (Math.abs(h - old) > 0.5) {
        heights.current.set(i, h);
        changed = true;
        if (i < findStart(offsets, containerRef.current.scrollTop)) shift += h - old;
      }
    }
    if (shift) containerRef.current.scrollTop += shift;
    if (changed) setVersion((v) => v + 1);
  }), [offsets, estimate]);

  useLayoutEffect(() => () => observer.disconnect(), [observer]);

  return (
    <div ref={containerRef} style={{ height, overflowY: 'auto' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} role="list" aria-rowcount={items.length}>
      <div style={{ height: offsets.total, position: 'relative' }}>
        {items.slice(start, end).map((item, k) => {
          const i = start + k;
          return (
            <div key={item.id} role="listitem" aria-posinset={i + 1} aria-setsize={items.length}
              data-index={i}
              ref={(el) => el && observer.observe(el)}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: \`translateY(\${offsets[i]}px)\` }}>
              {renderItem(item)}
            </div>
          );
        })}
      </div>
    </div>
  );
}`,
  walk: [
    "Measured heights live in a Map; unmeasured rows use the estimate. Offsets are prefix sums recomputed when measurements change.",
    "On scroll, binary search finds the first visible row; the loop finds the last row overlapping the viewport; overscan adds a buffer.",
    "Only rows in the range render, each absolutely positioned with translateY at its offset inside a spacer as tall as the total.",
    "A ResizeObserver measures rendered rows; when a height changes it stores it and bumps a version to recompute offsets.",
    "If the changed row is above the first visible row, scrollTop is shifted by the difference, keeping visible content still.",
    "Rows expose aria-posinset and aria-setsize so assistive technology knows the full list size."
  ],
  blocks: {
    main: ["jsx", "Virtual list with estimates, measurement, binary search and scroll anchoring"],
    intro: "Prefix sums and binary search in isolation:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Find the visible rows",
        src: "function offsetsOf(heights) {\n  const o = [0];\n  for (let i = 1; i < heights.length; i++) o[i] = o[i - 1] + heights[i - 1];\n  return o;\n}\nfunction findStart(offsets, scrollTop) {\n  let lo = 0, hi = offsets.length - 1;\n  while (lo < hi) {\n    const mid = Math.ceil((lo + hi) / 2);\n    if (offsets[mid] <= scrollTop) lo = mid; else hi = mid - 1;\n  }\n  return lo;\n}\nconst heights = [40, 120, 60, 200, 80, 50, 90];\nconst offsets = offsetsOf(heights);\nconst start = findStart(offsets, 230);\nlet end = start;\nwhile (end < heights.length && offsets[end] < 230 + 300) end++;\nconsole.log('offsets:', offsets.join(','), '| visible rows:', start + '-' + (end - 1));",
        out: "offsets: 0,40,160,220,420,500,550 | visible rows: 3-5",
        notes: [
          "Binary search makes this fast even for hundreds of thousands of rows."
        ]
      },
      {
        lang: "js",
        title: "prefix sums + binary search + scroll anchor delta (runnable)",
        src: "function createOffsets(heights) {\n  const offsets = new Array(heights.length + 1);\n  offsets[0] = 0;\n  for (let i = 0; i < heights.length; i++) offsets[i + 1] = offsets[i] + heights[i];\n  return offsets;\n}\n\nfunction findStartIndex(offsets, scrollTop) {\n  let lo = 0, hi = offsets.length - 2;\n  while (lo < hi) {\n    const mid = (lo + hi + 1) >> 1;\n    if (offsets[mid] <= scrollTop) lo = mid;\n    else hi = mid - 1;\n  }\n  return lo;\n}\n\nfunction applyMeasurement(heights, offsets, scrollTop, index, realHeight) {\n  const delta = realHeight - heights[index];\n  if (delta === 0) return { offsets, scrollTop };\n  const nextHeights = heights.slice();\n  nextHeights[index] = realHeight;\n  const nextOffsets = createOffsets(nextHeights);\n  const nextScrollTop = offsets[index] < scrollTop ? scrollTop + delta : scrollTop;\n  return { heights: nextHeights, offsets: nextOffsets, scrollTop: nextScrollTop };\n}\n\nlet heights = [60, 60, 60, 60, 60];\nlet offsets = createOffsets(heights);\nlet scrollTop = 60; // looking at top of row 1\nconsole.log('start idx:', findStartIndex(offsets, scrollTop));\nconst res = applyMeasurement(heights, offsets, scrollTop, 0, 180);\nconsole.log('new scrollTop:', res.scrollTop, 'still at idx:', findStartIndex(res.offsets, res.scrollTop));",
        out: "start idx: 1\nnew scrollTop: 180 still at idx: 1",
        notes: [
          "The user stays locked on Row 1 even though Row 0 tripled in height above them.",
          "With `offsets.length = n + 1`, `offsets[n]` holds the total scroll spacer height automatically."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "estimate", label: "Estimated row height (px)", min: 40, max: 160, value: 80 },
      { id: "actual", label: "Actual height of a row above the viewport (px)", min: 40, max: 300, value: 200 },
      { id: "anchor", label: "Scroll anchoring (0/1)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const diff = v.actual - v.estimate;
      if (diff === 0) return 'Estimate was exact: nothing moves.';
      return v.anchor
        ? `<b style='color:#4ade80'>scrollTop adjusted by ${diff}px</b>: visible content stays still.`
        : `<b style='color:#f87171'>Visible content jumps ${Math.abs(diff)}px ${diff > 0 ? 'down' : 'up'}</b> when the row is measured.`;
    }
  },
  exercises: [
    [
      "Unknown heights",
      "How can you size the scrollbar before measuring every row?",
      "Guess first.",
      "Use estimated heights for unmeasured rows to compute total height, then replace estimates with measured heights as rows render."
    ],
    [
      "Faster lookup",
      "Finding the first visible row loops over 100,000 offsets on each scroll. Improve it.",
      "Offsets are sorted.",
      "Binary search on the prefix-sum offsets: O(log n)."
    ],
    [
      "Jumping content",
      "Scrolling up makes the content jump. Why, and what fixes it?",
      "Rows above get measured.",
      "Rows above the viewport are taller than estimated, pushing content down. Add the height difference to scrollTop when correcting rows above the first visible row."
    ]
  ],
  myths: [
    ["Virtualisation needs fixed heights.", "Dynamic heights work with estimates, measurement and corrections."],
    ["Linear search is fine.", "For large lists, binary search keeps scrolling smooth."],
    ["Measuring once is enough.", "Images and fonts can change heights later; observe resizes."],
    ["Virtualised lists behave like normal lists for users.", "Find-in-page and some assistive technology behaviours change."],
    ["Always hand-roll it.", "Use a library in production unless you have special needs."]
  ],
  mistakes: [
    "No overscan.",
    "Not re-measuring after content changes.",
    "No scroll anchoring.",
    "Index keys instead of stable ids.",
    "Ignoring find-in-page and accessibility trade-offs."
  ],
  say: "Virtualisation renders only rows near the viewport inside a spacer as tall as the whole list, positioning each with translateY. With variable heights I keep a height per row, estimated until measured, and prefix-sum offsets, so the total height and each row's position are known. On scroll I binary-search the offsets for the first row at scrollTop, walk forward until past the viewport, and add a few rows of overscan. Rendered rows are observed with a ResizeObserver; when a real height differs from the estimate, I store it and recompute offsets from that row. If the changed row is above the first visible row, I add the difference to scrollTop so the content the user is reading doesn't jump. Keys are stable ids, rows expose aria-posinset and setsize, and I'd mention that find-in-page can't see unrendered rows, so content-visibility or pagination may suit some cases, and in production I'd use TanStack Virtual.",
  follow: [
    "Close with: estimate, measure, binary search, anchor.",
    ["How do you implement scrollToIndex?", "Set scrollTop to offsets[index] (optionally aligning center or end), then correct once the row is measured."],
    ["What about horizontal or grid virtualisation?", "Same idea per axis; grids virtualise both rows and columns."],
    ["How do you choose the estimate?", "Start with a typical value and update it to the average of measured rows."],
    ["What is a Fenwick tree for here?", "Updating a height and querying prefix sums in O(log n) instead of recomputing offsets."]
  ],
  check: [
    ["What does the spacer do?", "Gives the scroll container the full list height so the scrollbar is accurate."],
    ["Why use binary search?", "Offsets are sorted, so the first visible row is found in O(log n)."]
  ],
  quiz: [
    ["What measures real row heights?", "ResizeObserver on rendered rows."],
    ["What is overscan?", "Extra rows rendered beyond the viewport to avoid blank gaps."],
    ["How do you stop jumps when rows above change height?", "Adjust scrollTop by the height difference (scroll anchoring)."],
    ["Name a library for dynamic virtualisation.", "TanStack Virtual."]
  ],
  keys: [
    "Spacer + render visible range with translateY.",
    "Estimate, then measure with ResizeObserver.",
    "Prefix-sum offsets and binary search.",
    "Overscan and scroll anchoring."
  ],
  moreKeys: [
    "Stable keys; aria-setsize/posinset.",
    "Weigh find-in-page and accessibility trade-offs."
  ],
  rule: "Guess, measure, correct, and keep the reader's line still.",
  portal: {
    good: [
      "Spacer as tall as all rows; render only visible range + overscan positioned with translateY; heights estimated then measured with ResizeObserver.",
      "Prefix-sum offsets + binary search for start (O(log n)); adjust scrollTop when rows above change (anchoring); stable keys; TanStack Virtual in prod."
    ],
    code: {
      lang: "js",
      tags: ["react", "virtualization", "machine coding"],
      src: "const start = findStart(offsets, scrollTop); // binary search on prefix sums"
    }
  }
});
