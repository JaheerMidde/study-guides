registerGuide("uselayouteffect-tooltip-flicker", {
  id: "uselayouteffect-tooltip-flicker",
  track: "react",
  order: 18,
  level: "Medium",
  title: "useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position",
  concepts: ["react", "hooks", "rendering", "browser"],
  goal: "You will know the **exact frame-timing difference** between **`useEffect`** (runs *after* browser paint) and **`useLayoutEffect`** (runs *synchronously before* browser paint), **fix a flickering tooltip that briefly jumps from `(0, 0)`**, handle **SSR warnings**, and know the **performance cost** of blocking paint!",
  expects: "Classic Medium React rendering-pipeline interview. Interviewers want the **exact timeline**: `render → DOM commit → useLayoutEffect → browser paint → useEffect`, why tooltips jump visually with `useEffect`, **why `useLayoutEffect` blocks painting (so use sparingly!)**, and **the SSR hydration warning** in Next.js!",
  ask: [
    "Why does a tooltip positioned with `useEffect` flicker at `(0, 0)` before jumping into place?",
    "Draw the exact browser timeline for **`useLayoutEffect`** vs **`useEffect`**.",
    "Why shouldn't you replace every `useEffect` with `useLayoutEffect`?",
    "What happens when you use `useLayoutEffect` during Server-Side Rendering (Next.js)?"
  ],
  words: [
    ["`useEffect` (passive)", "Runs **asynchronously AFTER** the browser has already painted the updated DOM to the screen — never blocks first paint."],
    ["`useLayoutEffect` (synchronous)", "Runs **synchronously AFTER DOM mutation, BEFORE the browser paints** — lets you measure & reposition before the user ever sees frame 1!"],
    ["Browser paint", "The frame step where pixels actually appear on the user's screen (occurs **between** `useLayoutEffect` and `useEffect`)."],
    ["Tooltip flicker (flash)", "Render 1 paints tooltip at default `(0, 0)`. Then `useEffect` calls `getBoundingClientRect()` and updates `(x, y)` → user visibly sees the jump!"],
    ["`getBoundingClientRect()`", "DOM method returning an element's exact rendered `{ top, left, width, height }` in viewport pixels (only known **after** DOM commit!)."],
    ["Forced synchronous layout", "Reading layout (`getBoundingClientRect()`) right after writing styles causes the browser to synchronously compute layout — fine for 1 tooltip, **slow in loops**!"],
    ["Blocking paint cost", "Heavy JS inside `useLayoutEffect` **delays the frame** (hurting **INP** / responsiveness!)."],
    ["Viewport edge flipping", "Measuring tooltip height + trigger rect: if `spaceAbove < tooltipHeight`, flip the tooltip **below** the button before painting!"],
    ["SSR warning", "`useLayoutEffect does nothing on the server` — because Node has no DOM or screen to paint! Guard client-only components or use `useEffect` when unmeasured."],
    ["CSS Anchor Positioning", "Modern emerging CSS feature positioning tooltips/popovers declaratively with **zero JS measuring**!"],
    ["`ResizeObserver`", "Watches window/content size changes cleanly so the tooltip re-clamps if the viewport resizes while open."],
    ["Floating UI / Radix", "Battle-tested libraries handling scroll containers, flipping, collision detection, and `useLayoutEffect` positioning automatically."]
  ],
  like: [
    "Hanging a picture frame before vs after letting guests into the room",
    "One picture locks the timeline in your brain forever!",
    [
      ["`useEffect` (after paint)", "You invite guests into the room, **they watch the crooked frame sitting at `(0, 0)`**, then you rush in and slide it above the button!"],
      ["`useLayoutEffect` (before paint)", "You lock the door for 0.2 ms, measure the exact nail height, slide the frame into place, **then open the door** — guests see **only the perfect final position!**"]
    ]
  ],
  flow: [
    "1. React **renders** component (virtual tree)",
    "2. React **commits** DOM mutations (`tooltip` exists in DOM at `(0, 0)`)",
    "3. **`useLayoutEffect`** runs **synchronously** (measure rect, reposition!)",
    "4. **Browser paints** frame (user sees **exact final position, 0 flicker!**)",
    "5. **`useEffect`** runs asynchronously (analytics, fetches, listeners)"
  ],
  who: ["before vs after paint", "0 flicker", "blocks paint!", "SSR warning", "Floating UI / CSS"],
  read: "Use **`useLayoutEffect` only when you must measure DOM and adjust layout before the user sees a single frame** — keep **`useEffect`** for 99% of effects!",
  explain: [
    "To position a tooltip **above** a button (or flip it **below** if near the top edge of the screen!), you need **the tooltip's actual pixel height** via `getBoundingClientRect()`. That height does not exist until React commits the tooltip into the DOM. If you measure inside **`useEffect`**, React lets the **browser paint frame 1 first** — briefly flashing the tooltip at `(0, 0)` — then runs `useEffect`, updates `style`/`state`, and paints frame 2 at the real coordinates! On busy phones, that visible jump is jarring.",
    "**`useLayoutEffect`** solves the flicker cleanly because React fires it **synchronously after DOM mutation, BEFORE the browser paints**. Inside `useLayoutEffect`, you read `trigger.getBoundingClientRect()` and `tooltip.getBoundingClientRect()`, flip if overflowing, and update position — React immediately re-renders and commits **before a single pixel hits the screen!**",
    "Keep **`useEffect`** as your default for 99% of code (fetches, timers, subscriptions, logging) because **`useLayoutEffect` blocks browser paint**, directly harming responsiveness (**INP**)! And in **Next.js / SSR**, remember `useLayoutEffect` logs a warning on the server (no DOM/paint exists!) — render tooltips only after client interaction (`if (!open) return null;`) or use a client-only guard."
  ],
  steps: [
    [
      "Draw the exact 5-step React + browser timeline",
      "1. Render → 2. DOM Commit → **3. `useLayoutEffect` (sync!)** → **4. Browser Paint** → **5. `useEffect` (async)**.",
      "Knowing that **Paint sits right between them** explains literally everything!"
    ],
    [
      "Reproduce why `useEffect` flickers",
      "Frame 1 commits `<Tooltip>` at default `top: 0, left: 0` → browser **paints** it in the corner → `useEffect` measures height & calls `setPos(...)` → Frame 2 jumps tooltip next to the button!",
      "Worst on slower devices or throttled CPUs."
    ],
    [
      "Switch *only* the measure-and-position hook to `useLayoutEffect`",
      "Measure `triggerRect` and `tooltipRect` via `getBoundingClientRect()`. If `triggerRect.top < tooltipRect.height + 8`, flip below the button (`triggerRect.bottom + 8`), and clamp horizontally inside `window.innerWidth`.",
      "Even better: write directly to `tooltipEl.style.transform` OR call `setPos` (React synchronously flushes `useLayoutEffect` state updates **before** paint!)."
    ],
    [
      "Keep heavy work OUT of `useLayoutEffect`",
      "Never fetch APIs, parse huge arrays, or run non-visual subscriptions inside `useLayoutEffect` — it **blocks the browser from painting**, making clicks feel sluggish (**hurts INP!**).",
      "Always default to `useEffect`; upgrade to `useLayoutEffect` *only* when visual flicker occurs."
    ],
    [
      "Handle SSR / Next.js cleanly",
      "In SSR, `useLayoutEffect` logs: *'useLayoutEffect does nothing on the server'*. For hover tooltips (`open` starts `false` on SSR), rendering `<TooltipPopup />` only when `open === true` means it **never runs during SSR**!",
      "Otherwise guard with a small `useIsomorphicLayoutEffect` (or defer via state/effect — avoid hydration mismatches!)."
    ],
    [
      "Mention modern zero-hack alternatives",
      "In real production apps, reach for **Floating UI** (formerly Popper.js) / **Radix Tooltip** — or modern **CSS Anchor Positioning** + Popover API as browser support widens.",
      "Screen edges, scrolling and nested layers are hard to get right, and these tools have solved them."
    ]
  ],
  detail: {
    gives: "Silky-smooth, zero-flicker tooltips, popovers, dropdown flip calculations, and scroll-position restorations before frame 1 paints.",
    not: "Replacing every `useEffect` with `useLayoutEffect` does **not** make an app faster — it **blocks visual frames** and degrades responsiveness!"
  },
  tables: [
    {
      at: 1,
      title: "`useLayoutEffect` vs `useEffect`",
      head: ["Trait", "`useLayoutEffect`", "`useEffect`"],
      rows: [
        ["Timing vs browser paint", "**Synchronously BEFORE paint**", "**Asynchronously AFTER paint**"],
        ["Blocks visual painting?", "**Yes** (hurts INP if slow!)", "**No**"],
        ["Best for", "Measure DOM & fix layout/flicker (tooltips, flips)", "**99% of effects**: fetch, timers, listeners, logs"],
        ["SSR (Node) behavior", "Logs warning (no DOM/paint)", "Ignored safely (client only)"]
      ],
      note: "State updates called *inside* `useLayoutEffect` are **flushed synchronously before the browser paints**!"
    }
  ],
  more: {
    3: {
      how: "Verify the exact tooltip flip + viewport clamping math in Node JS:",
      lang: "js",
      code: "function calcPos(trigger, tip, vw, gap = 8) {\n  const fitsAbove = trigger.top >= tip.height + gap;\n  const top = fitsAbove ? trigger.top - tip.height - gap : trigger.bottom + gap;\n  const rawLeft = trigger.left + (trigger.width - tip.width) / 2;\n  const left = Math.max(gap, Math.min(rawLeft, vw - tip.width - gap));\n  return { top, left, placement: fitsAbove ? 'top' : 'bottom' };\n}\nconsole.log('Near top edge:', calcPos({ top: 12, bottom: 44, left: 100, width: 80 }, { width: 120, height: 36 }, 400));\nconsole.log('Middle of page:', calcPos({ top: 200, bottom: 232, left: 100, width: 80 }, { width: 120, height: 36 }, 400));",
      out: "Near top edge: { top: 52, left: 80, placement: 'bottom' }\nMiddle of page: { top: 156, left: 80, placement: 'top' }",
      see: "Automatically flips **`bottom`** near the top edge and clamps `left` cleanly inside the viewport — **all before frame 1 paints!**"
    }
  },
  staff: [
    "**Don't forget `visibility: hidden` fallback if stuck with `useEffect`**, or better yet **`useLayoutEffect`** so even frame 1 is positioned instantly without an empty flash.",
    "**Use `transform: translate3d(x, y, 0)`** (compositor layer!) instead of animating `top`/`left` when moving tooltips/popovers.",
    "**Remember SSR `useIsomorphicLayoutEffect`:** `typeof window !== 'undefined' ? useLayoutEffect : useEffect` suppresses the server warning cleanly, **provided** you don't rely on layout measurements during initial HTML paint (which would cause a hydration flash).",
    "**Note on performance:** calling `setPos()` inside `useLayoutEffect` causes **2 React renders** before 1 paint — fast for 1 hover tooltip, bad if done inside 500 table cells at once!"
  ],
  deeper: {
    titles: [
      "How React flushes `useLayoutEffect` state updates synchronously before paint",
      "SSR warning & `useIsomorphicLayoutEffect` trade-offs",
      "Viewport edge flipping & `ResizeObserver` re-clamping",
      "CSS Anchor Positioning & Floating UI"
    ],
    next: ["useeffect-deps-cleanup", "what-causes-rerender", "core-web-vitals-lcp-inp-cls"]
  },
  practice: {
    title: "Quick rule: `useEffect` or `useLayoutEffect`?",
    after: 1,
    points: [
      ["Data fetch, analytics, WebSocket, `setInterval`", "Always **`useEffect`**."],
      ["Measuring DOM rect & immediately repositioning to prevent flicker", "**`useLayoutEffect`**."],
      ["Need production popovers/tooltips?", "Consider **Floating UI** / **Radix** or **CSS Anchor Positioning**."]
    ]
  },
  senior: {
    layers: {
      title: "Exact commit → paint timeline",
      head: ["Step", "Phase", "User sees"],
      rows: [
        ["1", "Render component JS", "Previous screen"],
        ["2", "Commit DOM mutations", "Not painted yet"],
        ["3", "**`useLayoutEffect`** (sync measure + fix!)", "Not painted yet"],
        ["4", "**Browser Paint**", "**Exact final tooltip (0 flicker!)**"],
        ["5", "**`useEffect`** (async side effects)", "Final frame already visible"]
      ],
      note: "The golden warning: **every millisecond spent in `useLayoutEffect` delays the visual frame**."
    },
    groups: [
      [
        "Avoid doing this in loops",
        [
          ["500 cards using `useLayoutEffect`", "Each card reading `getBoundingClientRect()` after DOM writes triggers layout thrashing — fine for **1 active tooltip**, dangerous for **500 list rows**!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** record with **6× CPU slowdown** — verify zero frames paint the tooltip at `(0, 0)`."
    ],
    code: {
      lang: "js",
      src: "const order = ['render', 'commit', 'useLayoutEffect', 'PAINT', 'useEffect'];\nconsole.log(order.join(' -> '));",
      see: "`render -> commit -> useLayoutEffect -> PAINT -> useEffect` — paint sits strictly between the two hooks!"
    },
    add: "Senior engineers recite the exact **`commit → useLayoutEffect → PAINT → useEffect`** order, explain **why `useLayoutEffect` hurts INP if abused**, handle **SSR warnings** cleanly (render popup only when open / Floating UI), and clamp/flip tooltips with **`transform`**."
  },
  sources: [
    ["React Docs: `useLayoutEffect`", "https://react.dev/reference/react/useLayoutEffect"],
    ["React Docs: `useEffect` vs `useLayoutEffect`", "https://react.dev/reference/react/useEffect"],
    ["MDN: `Element.getBoundingClientRect()`", "https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect"]
  ],
  code: `import { useLayoutEffect, useRef, useState } from 'react';

function TooltipPopup({ anchorRef, text }) {
  const tipRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, placement: 'top' });

  // Runs SYNCHRONOUSLY after DOM commit, BEFORE browser paints -> ZERO flicker!
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const tip = tipRef.current;
    if (!anchor || !tip) return;

    const a = anchor.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const gap = 8;

    const fitsAbove = a.top >= t.height + gap;
    const y = fitsAbove ? a.top - t.height - gap : a.bottom + gap;
    const rawX = a.left + (a.width - t.width) / 2;
    const x = Math.max(gap, Math.min(rawX, window.innerWidth - t.width - gap));

    setPos({ x, y, placement: fitsAbove ? 'top' : 'bottom' });
  }, [anchorRef, text]);

  return (
    <div
      ref={tipRef}
      role="tooltip"
      data-placement={pos.placement}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        transform: \`translate3d(\${pos.x}px, \${pos.y}px, 0)\`,
      }}
    >
      {text}
    </div>
  );
}

export function InfoButton({ tip, children }) {
  const btnRef = useRef(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        ref={btnRef}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      {/* Only mounted when open -> NEVER triggers useLayoutEffect SSR warning! */}
      {open && <TooltipPopup anchorRef={btnRef} text={tip} />}
    </>
  );
}`,
  walk: [
    "`useLayoutEffect` measures both `anchor` and `tip` rects **after commit, before paint** — flipping below the button if `a.top < t.height + gap`.",
    "`setPos(...)` inside `useLayoutEffect` is flushed **synchronously by React before the browser paints**, so the user **never sees `(0, 0)`**!",
    "Positions via `transform: translate3d(x, y, 0)` (compositor-friendly!).",
    "Because `TooltipPopup` mounts only when `open === true`, SSR never runs `useLayoutEffect` — zero Next.js warnings!"
  ],
  blocks: {
    main: ["jsx", "Zero-flicker Tooltip with useLayoutEffect"],
    intro: "Note the common SSR helper when a component genuinely mounts on initial page load:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "SSR warning note (useIsomorphicLayoutEffect)",
        src: "const useIsomorphicLayoutEffect =\n  typeof window !== 'undefined' ? useLayoutEffect : useEffect;",
        notes: [
          "Suppresses the server warning — just remember on SSR HTML the measurement only runs once JS hydrates on the client!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hook", label: "Hook (0=useEffect, 1=useLayoutEffect)", min: 0, max: 1, value: 0 },
      { id: "triggerTop", label: "Button distance from top (px)", min: 10, max: 120, value: 20 }
    ],
    run: v => {
      const placement = v.triggerTop >= 44 ? "above button" : "flipped BELOW button";
      return v.hook
        ? `<b style="color:#4ade80">useLayoutEffect:</b> Frame 1 paints <b>directly ${placement}</b> — <b>0 flicker!</b>`
        : `<b style="color:#f87171">useEffect:</b> Frame 1 paints tooltip at <b>(0, 0) corner!</b> Frame 2 jumps ${placement} — <b>visible flicker!</b>`;
    }
  },
  exercises: [
    [
      "Draw the exact order of 5 events",
      "Put in exact order: `browser paint`, `useEffect`, `DOM commit`, `useLayoutEffect`, `component render`.",
      "Where does paint sit?",
      "`component render` → `DOM commit` → **`useLayoutEffect`** → **`browser paint`** → **`useEffect`**."
    ],
    [
      "Why shouldn't you use `useLayoutEffect` for `fetch()`?",
      "What happens if you move all your API fetches into `useLayoutEffect`?",
      "Blocking behavior.",
      "`useLayoutEffect` runs synchronously **before paint**, delaying frames and hurting responsiveness (**INP**) while giving zero visual benefit for async fetches!"
    ],
    [
      "What happens in Next.js SSR if a mounted-on-load component calls `useLayoutEffect`?",
      "Why does React warn on the server?",
      "What doesn't exist in Node.js?",
      "Node has no DOM or paint cycle, so React logs *'useLayoutEffect does nothing on the server'* — only mount tooltip popups on client open, or guard SSR."
    ]
  ],
  myths: [
    ["`useLayoutEffect` and `useEffect` run at the same time.", "No — **browser paint** runs strictly between them (`useLayoutEffect` before paint, `useEffect` after)."],
    ["`useLayoutEffect` is 'faster' than `useEffect`, so use it everywhere.", "It **blocks browser paint** and hurts **INP** if slow — keep `useEffect` as your default!"],
    ["Calling `setState` inside `useLayoutEffect` still flashes the old position first.", "React synchronously re-renders and commits `useLayoutEffect` updates **before** the browser paints."],
    ["`useLayoutEffect` works cleanly during SSR with zero warnings.", "React logs a warning on the server because there is no DOM/paint cycle in Node."],
    ["You always need JS `useLayoutEffect` to position simple tooltips in modern CSS.", "Emerging **CSS Anchor Positioning** + Popover API handle many cases natively with zero JS!"]
  ],
  mistakes: [
    "Using `useEffect` to measure `getBoundingClientRect()` and reposition popovers (causes flicker!).",
    "Using `useLayoutEffect` for non-visual work like API fetching or logging (blocks paint!).",
    "Using `top`/`left` layout recalculations instead of `transform: translate3d(...)`.",
    "Calling `useLayoutEffect` inside 500 repeated list rows (layout thrashing!)."
  ],
  say: "The exact pipeline is: render, commit DOM mutations, run useLayoutEffect synchronously, let the browser paint, then run useEffect asynchronously. When a tooltip measures its height with getBoundingClientRect inside useEffect, frame one has already painted at the default (0, 0) coordinate, so the user sees it jump into place. Moving only the measure-and-reposition logic into useLayoutEffect lets React flush the updated position and flip above or below the viewport edge before a single pixel paints — zero flicker. I keep useEffect as my default for 99 percent of code because useLayoutEffect blocks painting and can hurt INP, mount tooltips lazily to avoid SSR warnings, and mention Floating UI or CSS Anchor Positioning in production.",
  follow: [
    "Note also that positioning via transform translate3d keeps updates on the compositor layer, and we attach keyboard focus/blur handlers alongside mouse hover so the tooltip stays keyboard accessible.",
    ["Does `setState` inside `useLayoutEffect` cause a visual flash?", "No — React flushes the resulting re-render and DOM commit synchronously **before** the browser paints."],
    ["Why does `useLayoutEffect` hurt performance if overused?", "Every millisecond inside it **blocks the browser from painting**, hurting perceived smoothness and **INP**."],
    ["How do you avoid the Next.js SSR warning for `useLayoutEffect`?", "Mount hover tooltips lazily only when `open === true` on the client (or use a `useIsomorphicLayoutEffect` guard)."],
    ["What modern CSS/library alternatives avoid manual tooltip math?", "**Floating UI** / **Radix Tooltip**, and emerging **CSS Anchor Positioning**."]
  ],
  check: [
    ["Does `useLayoutEffect` run **before** or **after** the browser paints?", "Synchronously **before** the browser paints."],
    ["Which hook should be your default for `fetch()`, timers, and subscriptions?", "`useEffect` (never blocks paint!)."]
  ],
  quiz: [
    ["Put in order: `paint`, `useEffect`, `useLayoutEffect`, `DOM commit`.", "`DOM commit` → **`useLayoutEffect`** → **`paint`** → **`useEffect`**."],
    ["Why does calling `setPos` inside `useLayoutEffect` NOT flicker?", "React synchronously flushes `useLayoutEffect` state updates before the browser paints."],
    ["Why does React warn when `useLayoutEffect` runs during SSR?", "The server has no DOM or paint cycle."],
    ["Which CSS property avoids animating `top`/`left` layout for tooltip placement?", "`transform: translate3d(x, y, 0)`."]
  ],
  keys: [
    "Order: `render → commit → `**`useLayoutEffect`**` → `**`PAINT`**` → `**`useEffect`**.",
    "Use `useLayoutEffect` **only** to measure DOM & fix flicker **before paint**.",
    "Keep `useEffect` for 99% of effects — `useLayoutEffect` **blocks painting** (hurts INP!).",
    "Avoid SSR warnings by lazy-mounting popups; prefer **`transform`** & **Floating UI / CSS Anchor**."
  ],
  moreKeys: [
    "Never run heavy `useLayoutEffect` reads inside 500 repeated list items (layout thrashing).",
    "Include `onFocus`/`onBlur` + `role='tooltip'` so tooltips stay keyboard accessible."
  ],
  rule: "Measure before paint only when flicker hurts — default to `useEffect` everywhere else.",
  portal: {
    good: [
      "`render → commit → useLayoutEffect → PAINT → useEffect`: fixes tooltip jump before frame 1 paints.",
      "Keep `useEffect` as default (`useLayoutEffect` blocks paint & hurts INP); lazy-mount to avoid SSR warning."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "rendering"],
      src: "useLayoutEffect(() => {\n  const a = anchorRef.current.getBoundingClientRect();\n  const t = tipRef.current.getBoundingClientRect();\n  setPos(computePlacement(a, t));\n}, [anchorRef, text]);"
    }
  }
});
