registerGuide("zustand-rerender-storm", {
  id: "zustand-rerender-storm",
  track: "react",
  order: 29,
  level: "Hard",
  title: "Stop a Zustand re-render storm in a live device configurator",
  concepts: ["react", "zustand", "performance", "state"],
  goal: "You will be able to **spot and completely stop a Zustand re-render storm** in a fast-updating UI (live device configurator!) — catching the **#1 `useStore()` full-store subscription bug**, the **inline object/array selector bug (`useShallow`!)**, **unstable derived selectors**, **whole-configurator subscriptions**, and **transient `subscribe()` updates** for 60 fps canvas/sliders!",
  expects: "Real-world Hard state-performance interview! Zustand is beloved because it's tiny and fast — **yet one careless `const { color, storage } = useStore();` or `useStore(s => ({ a: s.a, b: s.b }))` without `useShallow` re-renders EVERY component on every single update** (and in Zustand v5 actually triggers an **infinite loop** error with `getSnapshot should be cached`!).",
  ask: [
    "Why does `const { color } = useConfigStore();` re-render when `price` or `dragX` updates?",
    "Why does **`useConfigStore((s) => ({ a: s.a, b: s.b }))`** storm (and **infinite-loop in Zustand v5**!)?",
    "Compare **atomic selectors**, **`useShallow`**, and **transient `subscribe()`** (zero React renders!).",
    "How do you handle a live 60 fps 3D/drag slider inside a Zustand-powered configurator?"
  ],
  words: [
    ["Full-store subscription", "`const { color } = useStore();` (NO selector!) subscribes to the **entire store** — re-renders on **EVERY** state change anywhere in the store!"],
    ["Atomic selector", "`const color = useStore((s) => s.color);` — subscribes strictly to **one primitive/reference field** (uses `Object.is`!)."],
    ["Inline object selector bug", "`useStore((s) => ({ color: s.color, ram: s.ram }))` creates a **brand-new object `{}` on EVERY check** — `Object.is` is ALWAYS `false`!"],
    ["Zustand v5 `useShallow`", "Built-in hook (`import { useShallow } from 'zustand/react/shallow'`) comparing selector return objects/arrays **shallowly** (`prev.a === next.a`)!"],
    ["`getSnapshot` infinite-loop error", "React 18/19 `useSyncExternalStore` throws *'The result of getSnapshot should be cached'* when a selector returns a fresh un-memoized `{}` or `.filter()` array every call!"],
    ["Derived array selector trap", "`useStore((s) => s.addons.filter(a => a.enabled))` returns a **new array every render** — compute with **`useMemo` outside** or **`useShallow`**!"],
    ["Transient updates (`store.subscribe`)", "Updating a 3D mesh/canvas/slider `ref.current.style` directly via `useConfigStore.subscribe(...)` inside `useEffect` — **0 React re-renders at 60 fps!**"],
    ["Action selector stability", "`const setColor = useStore((s) => s.setColor);` — action functions are created once, so button-only controls **never** re-render!"],
    ["High-freq vs low-freq state", "Never mix 60 Hz mouse/camera drag coordinates into the same persisted config object as `selectedSku` unless subscribers are strictly isolated."],
    ["`useSyncExternalStore`", "The underlying React 18/19 hook Zustand uses to read store slices synchronously without tearing."],
    ["`subscribeWithSelector`", "Zustand middleware letting non-React subscribers listen to **one specific slice** (`store.subscribe(s => s.angle, update3D)`)."],
    ["Custom equality (`createWithEqualityFn`)", "Legacy Zustand v4 pattern for passing custom comparators like `shallow`; Zustand v5 recommends **`useShallow`** directly."]
  ],
  like: [
    "Subscribing to a whole newspaper vs one stock ticker alert",
    "One picture explains why `useStore()` and `s => ({ a, b })` storm immediately!",
    [
      ["`useStore()` (no selector)", "Re-reading the **entire 60-page newspaper** every time the weather changes by 0.1°!"],
      ["`s => ({ a: s.a, b: s.b })` (no `useShallow`)", "Asking for a **brand-new photocopy** every check, then thinking *'oh, different piece of paper — better re-read everything!'*"],
      ["Atomic selector / `useShallow`", "Getting buzzed **only** when the *exact value* of `color` changes!"],
      ["Transient `store.subscribe()`", "Wiring the 60 fps volume knob directly to the speaker wire — **React never even wakes up!**"]
    ]
  ],
  flow: [
    "Find stormy components in **React Profiler** (all re-rendering on 1 slider tick!)",
    "Replace bare **`useStore()`** with **atomic selectors** (`s => s.color`, `s => s.setColor`)",
    "Wrap multi-field / `.filter()` selectors in **`useShallow`** (prevents storm + v5 infinite loop!)",
    "Keep **actions separate** (never re-render action-only buttons!)",
    "For 60 fps drag/3D rotation: use **transient `store.subscribe()`** (0 React renders!)"
  ],
  who: ["never bare `useStore()`", "atomic selectors", "**`useShallow`**", "`.filter()` trap", "transient `subscribe`"],
  read: "Never call bare **`useStore()`** or return **fresh `{}` / `.filter()` arrays** without **`useShallow`** — pick **atomic selectors**, isolate **actions**, and push **60 fps drag ticks** through **transient `store.subscribe()`**!",
  explain: [
    "In a live device configurator (selecting color, RAM, storage, engraving, live 3D rotation, dynamic price, shipping ETA), one careless Zustand call destroys frame rate in seconds. There are **3 classic storm causes**: **(1) Full-store destructuring** (`const { color } = useConfigStore()`) — with NO selector, Zustand subscribes to the **entire state object**, so dragging the 3D rotation angle 60×/sec re-renders the Price box, Specs table, Storage picker, and Add-to-Cart button **60 times a second!**",
    "**(2) Inline object / array selectors** (`useConfigStore((s) => ({ color: s.color, ram: s.ram }))` or `s => s.addons.filter(...)`) — because Zustand checks equality with **`Object.is`**, a brand-new object/array reference fails equality **every single time**! (In Zustand v5, React's `useSyncExternalStore` actually crashes with **`'The result of getSnapshot should be cached to avoid an infinite loop'`**!). Fix it with **separate atomic selectors** (`useConfigStore(s => s.color)`) OR wrap the selector in **`useShallow`** (`from 'zustand/react/shallow'`).",
    "**(3) Running 60 fps continuous state through React renders at all!** For live 3D camera angles, mouse drags, or smooth preview transforms, use **transient updates** via `useConfigStore.subscribe(...)` (with `subscribeWithSelector` middleware) writing straight to the canvas/WebGL/DOM `ref.current` — **zero React re-renders during drag**, updating React state only on commit/release if needed!"
  ],
  steps: [
    [
      "Ban bare `useStore()` (always pass a selector!)",
      "Replace `const { color, price } = useConfigStore()` with separate **atomic selectors**: `const color = useConfigStore(s => s.color);` and `const price = useConfigStore(s => s.price);`.",
      "Bonus: add an ESLint rule banning zero-argument `use*Store()` calls across your repo!"
    ],
    [
      "Fix inline object / array selectors with **`useShallow`** (Zustand v5!)",
      "`const { color, ram } = useConfigStore(useShallow((s) => ({ color: s.color, ram: s.ram })));` — shallowly compares `color` and `ram` instead of returning a brand-new failing object ref!",
      "Same rule applies to derived arrays: `useConfigStore(useShallow((s) => s.addons.filter(a => a.on)))` — or select `s.addons` and `.filter()` inside `useMemo`!"
    ],
    [
      "Select actions separately (0 re-renders on write-only buttons!)",
      "`const setColor = useConfigStore((s) => s.setColor);` — action functions stay identical for the lifetime of the store, so `<ResetButton />` and `<ColorSwatch />` never re-render when `price` or `angle` changes.",
      "A button that only changes a value doesn't need to know the value."
    ],
    [
      "Use **transient `store.subscribe()`** for 60 fps live drag/3D",
      "For continuous rotation/zoom/slider previews, subscribe **inside `useEffect`** using `subscribeWithSelector` middleware and mutate the WebGL/canvas/DOM `style.transform` directly via `ref.current` — **0 React reconciliation cycles per frame!**",
      "At 60 changes per second, even a fast React render is too much work."
    ],
    [
      "Avoid putting high-freq updates in the same React-level context/parent",
      "Even with perfect selectors, if `<ConfiguratorPage />` subscribes to `s.angle`, **every child inside it still re-renders via parent cascade!** Push `s.angle` down into the tiny `<AngleReadout />` leaf component.",
      "When a parent renders, its children do too, however carefully they select their data."
    ],
    [
      "Verify storm is gone in React DevTools Profiler",
      "Drag the slider/rotate the 3D device for 2 seconds and confirm: **0** renders on Price, Specs, Storage, and Buttons; **only** the readout leaf (or pure WebGL ref!) updates!",
      "You see who really renders, instead of hoping that the change helped."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "How Zustand decides whether to re-render",
      boxes: {
        upd: ["set({ angle: 45 })", 0, 1],
        sel: ["Run selector(state)", 1, 1],
        eq: ["Object.is(prev, next)?", 2, 1],
        skip: ["Skip render", 3, 0],
        ren: ["Re-render component", 3, 2]
      },
      arrows: [["upd", "sel"], ["sel", "eq"], ["eq", "skip"], ["eq", "ren"]],
      frames: [
        {
          caption: "When `set({ angle: 45 })` runs, Zustand notifies every subscribed component.",
          on: ["upd", "sel"],
          hide: ["eq", "skip", "ren"]
        },
        {
          caption: "A component with NO selector gets the entire new state object, which is always a new reference -> guaranteed re-render.",
          on: ["sel", "eq", "ren"],
          hide: ["skip"]
        },
        {
          caption: "A selector returning a primitive (`s => s.shippingEta`) compares `'2 days'` to `'2 days'` with `Object.is` -> equal, so React skips rendering.",
          on: ["sel", "eq", "skip"],
          hide: ["ren"]
        },
        {
          caption: "A selector returning `{ price, currency }` creates a brand-new object reference every time. Wrapping it in `useShallow` compares keys shallowly so it only re-renders when `price` or `currency` actually changes.",
          on: ["sel", "eq", "skip", "ren"]
        }
      ]
    },
    gives: "Silky 60 fps live configurator where changing RAM updates *only* the RAM chip + Price, and dragging the 3D model triggers **zero** React re-renders.",
    not: "`useShallow` does **not** perform deep equality — if a selector returns nested new objects (`{ a: { x: 1 } }`), it still re-renders!"
  },
  tables: [
    {
      at: 2,
      title: "Zustand selector patterns compared",
      head: ["Pattern", "Re-renders on unrelated update?", "Zustand v5 status"],
      rows: [
        ["`const { color } = useStore()`", "**YES (ALL updates!)**", "Huge storm"],
        ["`useStore(s => ({ a: s.a, b: s.b }))`", "**YES (ALWAYS!)**", "**Infinite loop error!**"],
        ["`useStore(s => s.addons.filter(...))`", "**YES (new array!)**", "**Infinite loop error!**"],
        ["**`useStore(s => s.color)`** (atomic)", "**NO**", "**Fastest & cleanest**"],
        ["**`useStore(useShallow(s => ({ a, b })))`**", "**NO** (shallow equal)", "**Official v5 pattern**"],
        ["**`store.subscribe(sel, cb)`** (transient)", "**0 React renders!**", "**Best for 60 fps!**"]
      ],
      note: "ESLint can catch bare `use*Store()` calls in seconds — saves entire teams from accidental storms!"
    }
  ],
  more: {
    2: {
      how: "Prove why an inline object selector always fails `Object.is` while `useShallow` succeeds:",
      lang: "js",
      code: "const prev = { color: 'black', ram: 16 };\nconst next = { color: 'black', ram: 16 }; // returned by s => ({ color: s.color, ram: s.ram })\nconst shallowEq = (a, b) => Object.keys(a).every((k) => Object.is(a[k], b[k]));\nconsole.log('Object.is (storm!):', Object.is(prev, next));\nconsole.log('useShallow (calm!):', shallowEq(prev, next));",
      out: "Object.is (storm!): false\nuseShallow (calm!): true",
      see: "`Object.is` fails on every fresh `{}` literal; **`useShallow`** catches that both fields stayed identical!"
    }
  },
  staff: [
    "**Zustand v5 breaking change worth mentioning:** in v5, `create()` removed the old 2nd-arg equality fn and relies directly on `Object.is` (via `useSyncExternalStore`) — returning an un-memoized `{}` or `.filter()` array **immediately throws an infinite-loop error** unless wrapped in **`useShallow`**!",
    "**Don't forget `.getState()` inside event handlers:** if `<AddToCartBtn />` only needs `selectedSku` *at click time* (never rendered in JSX!), call **`useConfigStore.getState().selectedSku`** inside `onClick` — **0 subscriptions, 0 re-renders!**",
    "**Separate `useConfigStore` (durable config) from `useViewportStore` (ephemeral 60 fps drag/camera)** if teams keep accidentally selecting the whole store.",
    "**Even cleaner API:** export custom hook selectors (`export const usePrice = () => useConfigStore(s => s.price);`) so bare `useConfigStore()` stays unexported and impossible to misuse!"
  ],
  deeper: {
    titles: [
      "Reading `store.getState()` inside `onClick` (0 subscriptions!)",
      "Zustand v5 `useShallow` & `getSnapshot` caching error",
      "Transient `subscribeWithSelector` for 60 fps canvas/WebGL",
      "Hiding raw `useStore` behind exported atomic selector hooks"
    ],
    next: ["zustand-cross-user-ssr-leak", "what-causes-rerender", "react-profiler-slow-device-list"]
  },
  practice: {
    title: "5-second Zustand storm audit",
    after: 1,
    points: [
      ["Grep `use\\w*Store\\(\\)`", "Replace every bare full-store call with atomic selectors!"],
      ["Grep `use\\w*Store\\(.*=> \\({` or `.filter(`", "Wrap in **`useShallow`** or move `.filter()` to `useMemo`!"],
      ["Check 60 fps sliders/3D", "Move to **`store.subscribe()`** (0 React renders) or read `.getState()` on click!"]
    ]
  },
  senior: {
    layers: {
      title: "Zustand re-render storm fixes",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Every widget re-renders", "Bare `const { a } = useStore()`", "Atomic selector `useStore(s => s.a)`"],
        ["Storm / v5 `getSnapshot` loop", "Inline `s => ({ a, b })` or `.filter()`", "**`useShallow`** (or `useMemo` outside)"],
        ["Action button re-renders", "Read `sku` via hook only for `onClick`", "**`useStore.getState().sku`** inside `onClick`!"],
        ["60 fps drag/3D lags", "Driving frames through React state", "**`subscribeWithSelector`** -> mutate `ref.current` directly"],
        ["Prevents future storms", "Anyone imports raw `useStore`", "Export only atomic selector hooks (`usePrice`, etc.)"]
      ],
      note: "The golden `.getState()` trick gives **zero subscriptions** for click-time-only reads!"
    },
    groups: [
      [
        "Non-obvious parent cascade",
        [
          ["Clean selector on `<Page />` still cascades!", "Even an atomic `useStore(s => s.angle)` at the page root re-renders the entire tree — push high-freq selectors down to tiny leaf components!"]
        ]
      ]
    ],
    measure: [
      "**Profiler proof:** drag the configurator slider 2 seconds — verify Price/Specs/Buttons show **0 renders**."
    ],
    code: {
      lang: "js",
      src: "const store = { getState: () => ({ sku: 'PRO-1TB', price: 1199 }) };\nconsole.log('Click-time read (0 subscription!):', store.getState().sku);",
      see: "`Click-time read (0 subscription!): PRO-1TB` — never subscribe when you only read inside an event handler!"
    },
    add: "Senior engineers catch **bare `useStore()`**, **`s => ({ a, b })` / `.filter()` (and Zustand v5's `getSnapshot` loop error!)**, apply **`useShallow`**, read click-only values via **`.getState()`**, push high-freq selectors to **leaves**, use **transient `subscribeWithSelector` for 60 fps**, and **hide raw `useStore` behind typed atomic hooks**."
  },
  scenario: {
    title: "dragging a 3D angle slider re-renders the entire checkout sidebar 60 times a second",
    text: [
      "Your product configurator uses Zustand to hold color, RAM, storage, price, and the live 3D rotation angle. Dragging the model drops to 14 fps.",
      "React DevTools Profiler lights up like a Christmas tree: the 'Add to cart' button, shipping banner, and color swatches all re-render on every single mouse-move frame — even though none of them read the rotation angle."
    ],
    code: {
      lang: "jsx",
      src: "function ShippingBanner() {\n  const { shippingEta } = useConfigStore();            // NO selector -> subscribes to ALL state!\n  return <p>Ships in {shippingEta}</p>;\n}\nfunction PriceSummary() {\n  const summary = useConfigStore((s) => ({ price: s.price, currency: s.currency })); // new {} every call!\n  return <strong>{summary.currency} {summary.price}</strong>;\n}"
    },
    asks: [
      "Why does `const { shippingEta } = useConfigStore()` re-render when `angle` changes?",
      "Why does returning a fresh object `{ price, currency }` from a selector cause an infinite loop in Zustand v5?",
      "How do you drive 60 fps dragging/3D canvas updates with zero React re-renders?"
    ]
  },
  prereqs: ["what-causes-rerender", "react-context-rerenders", "zustand-cross-user-ssr-leak"],
  edge: [
    {
      q: "Why does `useStore(s => ({ a: s.a, b: s.b }))` crash with 'Maximum update depth exceeded' in Zustand v5?",
      a: "Zustand v5 uses React's `useSyncExternalStore` directly without hidden memoization. Because `s => ({ ... })` returns a new reference every call, `useSyncExternalStore` thinks the snapshot changed continuously and loops. Fix it with primitive selectors or `useShallow`."
    },
    {
      q: "Do write-only buttons (like 'Reset') need to re-render when state changes?",
      a: "No! Actions created once inside `create((set) => ({ reset: () => set(...) }))` have a stable function reference. Selecting `useConfigStore((s) => s.reset)` gives zero re-renders on unrelated updates."
    },
    {
      q: "When should you use `store.subscribe(...)` instead of the `useConfigStore` hook?",
      a: "For 60 fps updates (drag offsets, WebGL/3D camera angles, scroll scrubbers, audio meters). Mutate the DOM transform or canvas directly inside `store.subscribe` so React never reconciles per frame."
    },
    {
      q: "What if `shippingEta` is computed from `country` and `stock`?",
      a: "Either select the primitive inputs and derive it, or wrap a derived-object selector in `useShallow`. Avoid storing duplicate derived fields that can drift out of sync."
    },
    {
      q: "Can a huge Zustand store cause leaks across users in Next.js SSR?",
      a: "Yes — never use a module-level singleton store on the server for user-specific state. Create a store instance per request inside a React Context provider (see the SSR leak guide)."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Zustand Docs: Prevent Rerenders with `useShallow`", "https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow"],
    ["Zustand Docs: `subscribeWithSelector`", "https://zustand.docs.pmnd.rs/reference/middlewares/subscribe-with-selector"],
    ["React Docs: `useSyncExternalStore` (`getSnapshot` caching)", "https://react.dev/reference/react/useSyncExternalStore"]
  ],
  code: `import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';

const useConfigStore = create(
  subscribeWithSelector((set) => ({
    color: 'obsidian',
    ram: 16,
    price: 1199,
    angle: 0, // 60 fps 3D rotation!
    setColor: (color) => set({ color }),
    setAngle: (angle) => set({ angle }),
  }))
);

// Export atomic hooks instead of raw useConfigStore!
export const useColor = () => useConfigStore((s) => s.color);
export const usePrice = () => useConfigStore((s) => s.price);

// Multi-field selector? ALWAYS wrap in useShallow (prevents storm & v5 loop)!
export function SummaryBar() {
  const { color, ram, price } = useConfigStore(
    useShallow((s) => ({ color: s.color, ram: s.ram, price: s.price }))
  );
  return <p>{color} · {ram}GB · \${price}</p>; // 0 renders when angle spins!
}

// 60 fps live 3D/canvas preview: TRANSIENT subscribe -> 0 React renders!
export function DevicePreview() {
  const boxRef = useRef(null);
  useEffect(() => {
    return useConfigStore.subscribe(
      (s) => s.angle,
      (angle) => {
        if (boxRef.current) {
          boxRef.current.style.transform = \`rotateY(\${angle}deg)\`;
        }
      }
    );
  }, []);
  return <div ref={boxRef}>3D Device</div>;
}

// Click-time-only read: use .getState() -> ZERO subscriptions!
export function AddButton() {
  const handleAdd = () => {
    const { color, ram } = useConfigStore.getState();
    console.log('Add to cart:', color, ram);
  };
  return <button onClick={handleAdd}>Add to cart</button>;
}`,
  walk: [
    "Replaces bare `useConfigStore()` with **atomic exported hooks** (`useColor`, `usePrice`) so callers can't accidentally subscribe to the whole store.",
    "`SummaryBar` wraps its multi-field selector in **`useShallow`** — never storms when `angle` spins and never triggers Zustand v5's `getSnapshot` infinite-loop error!",
    "`DevicePreview` subscribes **transiently** via `subscribeWithSelector` and mutates `boxRef.current.style.transform` directly — **0 React re-renders at 60 fps**!",
    "`AddButton` reads `{ color, ram }` inside `onClick` via **`.getState()`** — **0 subscriptions, 0 re-renders ever**!"
  ],
  blocks: {
    main: ["jsx", "Storm-free Zustand configurator (atomic + useShallow + transient)"],
    intro: "Keep the 2 storm-causing anti-patterns taped to your wall so you spot them instantly in PRs:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "2 lines that cause 90% of Zustand re-render storms",
        src: "// STORM 1: no selector -> subscribes to ENTIRE store!\nconst { color } = useConfigStore();\n\n// STORM 2 (crashes in v5!): returns brand-new object/array ref every check!\nconst { color, ram } = useConfigStore((s) => ({ color: s.color, ram: s.ram }));\nconst active = useConfigStore((s) => s.addons.filter((a) => a.on));",
        notes: [
          "Fix #1 with atomic selectors; fix #2 with **`useShallow`** (or select raw array and `.filter()` inside `useMemo`)."
        ]
      },
      {
        lang: "js",
        title: "simulating bare vs primitive vs shallow selector notifications (runnable)",
        src: "function shallowEqual(a, b) {\n  if (Object.is(a, b)) return true;\n  if (typeof a !== 'object' || !a || typeof b !== 'object' || !b) return false;\n  const ka = Object.keys(a), kb = Object.keys(b);\n  if (ka.length !== kb.length) return false;\n  return ka.every((k) => Object.is(a[k], b[k]));\n}\n\nfunction makeMiniStore(initial) {\n  let state = initial;\n  const subs = [];\n  return {\n    subscribe(selector, eq = Object.is) {\n      let prev = selector(state);\n      let renders = 0;\n      subs.push(() => {\n        const next = selector(state);\n        if (!eq(prev, next)) { prev = next; renders++; }\n      });\n      return () => renders;\n    },\n    set(partial) { state = { ...state, ...partial }; subs.forEach((fn) => fn()); },\n  };\n}\n\nconst store = makeMiniStore({ angle: 0, price: 999, currency: 'USD' });\nconst bare = store.subscribe((s) => s);\nconst prim = store.subscribe((s) => s.price);\nconst objNoShallow = store.subscribe((s) => ({ price: s.price, currency: s.currency }));\nconst objShallow = store.subscribe((s) => ({ price: s.price, currency: s.currency }), shallowEqual);\n\nfor (let i = 1; i <= 5; i++) store.set({ angle: i * 10 }); // only angle changes!\nconsole.log({ bare: bare(), prim: prim(), objNoShallow: objNoShallow(), objShallow: objShallow() });",
        out: "{ bare: 5, prim: 0, objNoShallow: 5, objShallow: 0 }",
        notes: [
          "Five unrelated `angle` ticks triggered 5 wasted renders for `bare` and `objNoShallow`, and 0 for `prim` and `objShallow`.",
          "In real Zustand v5, import `{ useShallow } from 'zustand/react/shallow'`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pattern", label: "Pattern (0=bare useStore, 1=inline obj, 2=atomic/useShallow, 3=transient)", min: 0, max: 3, value: 0 }
    ],
    run: v => {
      const msgs = [
        "<b style='color:#f87171'>STORM!</b> Spinning 3D angle 60×/s triggers <b>60 full re-renders/s on EVERY component!</b>",
        "<b style='color:#f87171'>STORM / CRASH!</b> Fresh <code>{}</code> fails <code>Object.is</code> every check -> infinite loop error in Zustand v5!",
        "<b style='color:#4ade80'>CALM!</b> <code>SummaryBar</code> & <code>Price</code> stay at <b>0 re-renders</b> when angle spins!",
        "<b style='color:#4ade80'>ZERO REACT RENDERS!</b> <code>boxRef.current.style.transform</code> updates directly at <b>60 fps!</b>"
      ];
      return msgs[v.pattern];
    }
  },
  exercises: [
    [
      "Why does `useStore(s => ({ a: s.a, b: s.b }))` crash in Zustand v5?",
      "React logs `'The result of getSnapshot should be cached to avoid an infinite loop'`. Why?",
      "`Object.is` on a fresh `{}`.",
      "Every call returns a **brand-new object reference**, so `useSyncExternalStore` sees an endless 'changed' snapshot! Wrap with **`useShallow`** or split into two atomic selectors."
    ],
    [
      "Optimize an `Add to Cart` button",
      "A button only needs `state.sku` when the user clicks it (never displays `sku`). How do you read it with **zero** subscriptions?",
      "Non-reactive read inside handler.",
      "Call **`useConfigStore.getState().sku`** inside `onClick` — zero hook subscription, zero re-renders!"
    ],
    [
      "Spot the hidden `.filter()` storm",
      "`const enabled = useStore((s) => s.addons.filter(a => a.on));` — why does this storm even if `addons` never changed?",
      "Does `.filter()` return the same array ref?",
      "**No!** `.filter()` creates a **new array reference** every time — wrap with **`useShallow`** or select `s.addons` and filter inside `useMemo`!"
    ]
  ],
  myths: [
    ["Zustand automatically tracks which destructured properties you read (`const { a } = useStore()`).", "False! Without a selector function, `useStore()` subscribes to the **entire store**!"],
    ["`useStore(s => ({ a: s.a, b: s.b }))` only re-renders when `a` or `b` changes.", "No — returns a **new `{}` every check**! Must wrap with **`useShallow`** (or split into atomic selectors)."],
    ["`useShallow` performs deep equality on nested objects.", "False — **shallow** top-level comparison only!"],
    ["Every 60 fps animation value must go through React re-renders.", "Use **transient `store.subscribe()`** mutating `ref.current` directly for **0 React renders**!"],
    ["Using `useStore(s => s.sku)` inside a button is needed just to read `sku` on click.", "Use **`useStore.getState().sku`** inside `onClick` — **0 subscriptions**!"]
  ],
  mistakes: [
    "Calling `useConfigStore()` with zero arguments (bare full-store subscription).",
    "Returning inline `{ a, b }` or `.filter()` arrays without `useShallow`.",
    "Subscribing to `s.angle` high up at `<ConfiguratorPage />` instead of a leaf component.",
    "Exporting raw `useConfigStore` instead of curated atomic selector hooks."
  ],
  say: "Zustand re-render storms almost always come from three mistakes. First, calling bare useStore() with no selector subscribes the component to the entire store, so every tick of a slider re-renders unrelated panels. Second, returning a fresh object or .filter() array inside a selector fails Object.is every time — causing storms and even Zustand v5's getSnapshot infinite-loop error — which I fix with separate atomic selectors or useShallow. Third, pushing 60 fps values like 3D camera rotation through React state instead of transient store.subscribe() updates writing straight to a ref. I also read click-time-only values with store.getState() for zero subscriptions, push fast selectors down to leaves, and hide raw useStore behind exported atomic selector hooks.",
  follow: [
    "One easy repo-wide guardrail is adding an ESLint rule that flags zero-argument calls to any use*Store() hook — plus exporting typed atomic hooks so teammates rarely even need to touch the raw store.",
    ["Why does `useConfigStore.getState().sku` inside `onClick` beat `useConfigStore(s => s.sku)`?", "Zero subscription — the button never re-renders when `sku` changes, yet always reads the exact latest value when clicked."],
    ["Why does `useShallow` prevent the Zustand v5 `getSnapshot` infinite-loop error?", "It compares the returned object/array properties shallowly and returns the **cached previous reference** when all entries match."],
    ["When should you use transient `subscribe()`?", "For high-frequency 60 fps updates (drag coordinates, scroll, WebGL/3D rotation) where mutating a DOM/canvas ref directly avoids React reconciliation overhead."],
    ["Does `useShallow` handle deeply nested newly-created objects?", "No — shallow top-level equality only; flatten the selector or pick atomic leaves."]
  ],
  check: [
    ["What does calling `const { color } = useStore()` (with **no selector**) subscribe to?", "The **entire store** (re-renders on every state change anywhere!)."],
    ["Which Zustand v5 helper fixes `useStore(s => ({ a: s.a, b: s.b }))`?", "`useShallow` (from `'zustand/react/shallow'`)."]
  ],
  quiz: [
    ["How do you read `sku` inside an `onClick` handler with **zero** store subscriptions?", "`useConfigStore.getState().sku`."],
    ["Which middleware lets `store.subscribe(selector, callback)` listen to one slice outside React?", "`subscribeWithSelector`."],
    ["What error happens in Zustand v5 if a selector returns an un-memoized `.filter()` array?", "`useSyncExternalStore` error: *'The result of getSnapshot should be cached to avoid an infinite loop'*."],
    ["How do you update a 3D preview rotation at 60 fps with **0 React re-renders**?", "Transient **`useConfigStore.subscribe(s => s.angle, updateRef)`** inside `useEffect`."]
  ],
  keys: [
    "Never call bare **`useStore()`** — use **atomic selectors** (or hide raw store behind custom hooks).",
    "Wrap multi-field / `.filter()` selectors in **`useShallow`** (prevents v5 `getSnapshot` loops!).",
    "Read click-only values via **`.getState()`** (**0 subscriptions**!).",
    "Drive 60 fps drags/3D with **transient `subscribeWithSelector`** -> mutate `ref.current` directly."
  ],
  moreKeys: [
    "Push high-freq selectors down into tiny leaf components (avoid parent cascade!).",
    "Ban bare `use*Store()` calls via an ESLint rule."
  ],
  rule: "Select the smallest atom, shallow-wrap objects, read clicks with `.getState()`, and keep 60 fps off React.",
  portal: {
    good: [
      "Ban bare `useStore()`; use atomic selectors, **`useShallow`** for objects/arrays (Zustand v5!), `.getState()` on click.",
      "Use transient `subscribeWithSelector` mutating `ref.current` directly for 60 fps updates."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "zustand", "performance"],
      src: "const { color, ram } = useConfigStore(\n  useShallow((s) => ({ color: s.color, ram: s.ram }))\n);"
    }
  }
});
