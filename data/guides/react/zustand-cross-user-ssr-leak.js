registerGuide("zustand-cross-user-ssr-leak", {
  id: "zustand-cross-user-ssr-leak",
  track: "react",
  order: 30,
  level: "Hard",
  title: "A Zustand store showed one customer another customer's cart",
  concepts: ["react", "zustand", "nextjs", "security"],
  goal: "You will be able to **immediately diagnose and permanently fix the catastrophic SSR singleton-store leak** where **a module-level Zustand store leaks Customer A's cart/PII into Customer B's server-rendered HTML** — building the **official per-request Context + vanilla `createStore()` pattern**, **never storing user data in module scope in Node.js**, and adding **automated cross-request concurrency tests + logout reset**!",
  expects: "CRITICAL P0 security/architecture interview question (tested heavily at Next.js / e-commerce companies!). Any candidate who only says *'clear the store on unmount!'* **fails immediately** — because **two concurrent SSR HTTP requests in Node.js share the exact same module-level store simultaneously!** You must isolate **one store instance per request** via **`createStore` + React Context + `useRef`**!",
  ask: [
    "How did **Customer A's shopping cart** end up inside **Customer B's page** in a Next.js + Zustand app?",
    "Why does **clearing the store on unmount or `useEffect`** NOT fix this bug?",
    "Walk through the **exact official Next.js + Zustand per-request store pattern** (`createStore` + `useRef` + Context).",
    "What **other** places in a React/Next.js app leak cross-user state in the exact same way?"
  ],
  words: [
    ["Module-level singleton", "`export const useCartStore = create(...)` created **once at module import time**. Safe in a browser tab (1 user!); **CATASTROPHIC in Node.js SSR (ALL users share it!)**."],
    ["Cross-request state leak (P0)", "Request A (`Alice`) writes Alice's cart into the Node singleton; Request B (`Bob`) renders 5 ms later and reads **Alice's cart** straight into Bob's HTML (and hydration state!)."],
    ["Long-lived Node.js process", "Unlike a browser tab (1 user per tab), a single Next.js server process handles **hundreds of concurrent users** sharing the exact same module memory!"],
    ["Vanilla `createStore` (`zustand/vanilla`)", "Factory function creating an **independent store instance per call** (`createCartStore(initialData)`) instead of one global singleton!"],
    ["Per-request Provider (`useRef`)", "Creating the store **once per React tree** via `const storeRef = useRef(null); if (!storeRef.current) storeRef.current = createCartStore(initialState);` inside a `'use client'` Provider!"],
    ["`useStore(store, selector)`", "Hook reading slices from the *Context-provided* store instance instead of a global module import!"],
    ["Why `reset()` on unmount fails", "1. SSR **never runs `useEffect` cleanups**! 2. Concurrent requests overlap in time — Request B reads the global mid-request while Request A is still awaiting DB!"],
    ["Hydration mismatch / cache poisoning", "If a CDN caches Bob's leaked HTML (or React hydrates Alice's cart into Bob's client `localStorage`!), the breach spreads permanently to Bob's device!"],
    ["Same bug in Redux / TanStack / Maps", "Module-level `const store = configureStore(...)`, global `new QueryClient()`, and global `let currentUser` caches suffer the **exact same P0 SSR leak**!"],
    ["Shared-device client leak", "On a browser kiosk/shared PC, forgetting to wipe **`localStorage`/`persist`**, Zustand stores, **AND TanStack Query cache** on **logout** leaks User A to User B client-side too!"],
    ["`import 'server-only'` / ESLint guard", "Automated guardrails blocking global `create()` imports inside SSR routes and forcing factory exports (`createCartStore`)."],
    ["Concurrency regression test", "Firing `Promise.all([fetch('/cart', aliceCookie), fetch('/cart', bobCookie)])` concurrently and asserting **zero** cross-user bleed!"]
  ],
  like: [
    "One shared chalkboard behind the counter for 500 customers at once",
    "This makes the P0 security breach impossible to ever forget!",
    [
      ["Browser SPA (safe)", "Every customer gets their **own private home** — a single global chalkboard is fine (nobody else lives there!)."],
      ["Next.js SSR server (P0 leak!)", "All 500 customers stand in **one Node.js room** — Alice writes her cart/email on the **shared chalkboard**, Bob walks in 2 ms later and gets handed **Alice's cart!**"],
      ["Per-request `createStore()` + Context", "Hand **every single HTTP request** its own **fresh sealed notebook** — thrown away the instant the response finishes!"]
    ]
  ],
  flow: [
    "**ROOT CAUSE:** module-level `create(...)` shared across **all users** in Node.js SSR!",
    "**Step 1 (Contain P0):** disable poisoned CDN cache, flush affected sessions, rotate/audit PII exposure",
    "**Step 2 (Fix):** replace singleton `create()` with factory **`createCartStore(initState)`** (`zustand/vanilla`)",
    "**Step 3 (Isolate):** instantiate **once per request** via `useRef` inside `'use client'` `<CartStoreProvider>`",
    "**Step 4 (Verify):** concurrent `Promise.all([Alice, Bob])` SSR test + reset on **logout** (client!) + lint rule"
  ],
  who: ["Node singleton P0", "`createStore` factory", "`useRef` + Context", "`reset()` fails!", "concurrent test"],
  read: "In Next.js SSR, **one Node process serves every user** — a module-level Zustand `create()` store is a **P0 cross-user data breach**! Create a **fresh `createStore()` per request inside a Context Provider (`useRef`)**!",
  explain: [
    "This is one of the **most severe production bugs** in modern React/Next.js apps: in a plain SPA (Vite), each user runs in their own isolated browser tab, so `export const useCartStore = create(...)` is safe. On a **Next.js SSR server**, **one Node.js process serves hundreds of concurrent users simultaneously!** That module-level store becomes **one shared global variable across ALL customers** — Request A (Alice) populates her cart, Request B (Bob) renders 3 ms later, and Bob receives **Alice's cart, name, or address** directly inside his SSR HTML (and if persisted or CDN-cached, spreads even further!).",
    "**Why `reset()` in `useEffect` fails completely:** (1) `useEffect` never even runs on the server; (2) Alice and Bob's requests **overlap asynchronously** in the same Node event loop — there is NO safe time to reset a shared global!",
    "The **only correct fix** (official Zustand + Next.js docs!) is converting the global singleton into a **factory function using `createStore()` from `zustand/vanilla`**, instantiating it **once per component tree** inside a `'use client'` `<CartStoreProvider>` using **`useRef`**, and reading slices via **`useStore(store, selector)`** from Context! Check **TanStack Query (`new QueryClient()` per request!), Redux (`makeStore()`), and module caches** for the exact same bug — and also wipe `localStorage`/persist + caches on **client logout** for shared devices!"
  ],
  steps: [
    [
      "Contain the P0 incident immediately",
      "1. Treat cross-user PII/cart display as a **P0 security incident** (page security/on-call!). 2. Purge any CDN cache that may have stored personalized HTML (`Cache-Control: private, no-store` on cart/account routes!). 3. Audit logs for affected users/orders and ship a safe rollback or hotfix.",
      "Do **not** leave a cross-user leak running while 'refactoring nicely'!"
    ],
    [
      "Replace global `create()` with vanilla **`createStore()` factory**",
      "Import `createStore` from **`zustand/vanilla`** and export `export const createCartStore = (init = defaultState) => createStore((set) => ({ ...init, ...actions }));`.",
      "Notice: **zero** module-level mutable state anywhere!"
    ],
    [
      "Instantiate **once per request / tree** with `useRef` + Context",
      "Inside `'use client'` `<CartStoreProvider initialCart={serverCart}>`: `const storeRef = useRef(null); if (!storeRef.current) storeRef.current = createCartStore(initialCart);`.",
      "Server Component passes Alice's DB cart to Alice's tree, and Bob's DB cart to Bob's tree — **100% isolated**!"
    ],
    [
      "Read slices through Context using `useStore(store, selector)`",
      "Export a custom hook `useCartStore(selector)` calling `useContext(CartStoreContext)` (throwing if missing!) + `useStore(store, selector)` from `'zustand'` — preserving **all** atomic/shallow selector optimizations!",
      "Still wrap multi-field selectors in `useShallow`!"
    ],
    [
      "Audit every OTHER module-level singleton in the app",
      "Check: **Redux** (`makeStore()` per request, NOT global `store`), **TanStack Query** (`new QueryClient()` inside `useState(() => new QueryClient())`, NOT module global!), and any `let cache = new Map()` holding user/auth data!",
      "The leak comes from sharing memory on the server, so every other shared object has the same problem."
    ],
    [
      "Add logout cleanup (shared browser!) + concurrent SSR test",
      "On **client logout**, clear Zustand persisted `localStorage` keys + `queryClient.clear()` so shared-device users never see the previous user's cart! And add an **automated test** firing concurrent `Alice` + `Bob` SSR requests asserting **zero** cross-user bleed!",
      "The same kind of leak also happens in one browser, and only a test with two users at once can find it."
    ]
  ],
  detail: {
    gives: "100% per-request server isolation, zero cross-user PII/cart leakage, full selector performance, and automated regression safety.",
    not: "Calling `store.getState().reset()` in `useEffect` or server middleware does **NOT** make a module-level singleton safe under concurrent SSR traffic!"
  },
  tables: [
    {
      at: 5,
      title: "Every SSR singleton leak to audit (same P0 bug!)",
      head: ["Library / Pattern", "Unsafe (P0 SSR leak!)", "Safe (per-request isolated!)"],
      rows: [
        ["**Zustand**", "`export const useCart = create(...)`", "`createStore()` factory + `useRef` + Context"],
        ["**Redux Toolkit**", "`export const store = configureStore(...)`", "`makeStore()` factory + `useRef` + `<Provider>`"],
        ["**TanStack Query**", "`const queryClient = new QueryClient()` (module)", "`useState(() => new QueryClient())` per tree"],
        ["**Custom cache / Map**", "`const userCache = new Map()` (module)", "Per-request `React.cache()` (Next.js) or Redis keyed by `userId`"],
        ["**Shared PC logout**", "Keep `persist` in `localStorage` after logout", "Wipe persisted keys + `queryClient.clear()` on logout"]
      ],
      note: "Any **authenticated** page must also send **`Cache-Control: private, no-store`** so CDNs never serve Alice's HTML to Bob!"
    }
  ],
  more: {
    2: {
      how: "Simulate why a module singleton leaks Alice's cart to Bob while a factory isolates both:",
      lang: "js",
      code: "// BAD: module singleton shared across ALL concurrent requests\nconst globalCart = { items: [] };\nglobalCart.items = ['Alice-iPhone']; // Request A (Alice)\nconst bobGetsBad = globalCart.items; // Request B (Bob) arrives 2ms later!\n\n// GOOD: per-request factory creates isolated store per request\nconst createCart = (init) => ({ items: [...init] });\nconst aliceStore = createCart(['Alice-iPhone']);\nconst bobStore = createCart(['Bob-Charger']);\nconsole.log('Singleton leak -> Bob got:', bobGetsBad);\nconsole.log('Factory isolated -> Bob got:', bobStore.items, '| Alice got:', aliceStore.items);",
      out: "Singleton leak -> Bob got: [ 'Alice-iPhone' ]\nFactory isolated -> Bob got: [ 'Bob-Charger' ] | Alice got: [ 'Alice-iPhone' ]",
      see: "One module-level variable turns into an instant **P0 cross-customer data breach**!"
    }
  },
  staff: [
    "**Check CDN caching headers too!** Even with a perfect per-request Zustand store, setting `s-maxage=60` on a personalized `/cart` route makes **Cloudflare/Vercel CDN serve Alice's rendered HTML directly to Bob!** Personalized routes MUST be `Cache-Control: private, no-store`!",
    "**Don't forget `persist` middleware + SSR hydration:** never read `localStorage` during SSR render (doesn't exist in Node!) — hydrate persisted state strictly on the client or from HTTP-only session cookies on the server.",
    "**Client-side `persist` on shared devices:** explicitly call `localStorage.removeItem('cart-store')` / `useCart.persist.clearStorage()` and `queryClient.clear()` on **logout**!",
    "**Prevent regressions via ESLint (`no-restricted-imports`):** ban importing default `create` from `'zustand'` in Next.js apps, forcing `createStore` from `'zustand/vanilla'` via the Provider template!"
  ],
  deeper: {
    titles: [
      "Official Next.js App Router + Zustand per-request store recipe",
      "Same SSR singleton bug in Redux Toolkit & TanStack Query",
      "CDN `Cache-Control: private, no-store` for personalized HTML",
      "Writing a concurrent `Alice` vs `Bob` SSR leak regression test"
    ],
    next: ["zustand-rerender-storm", "react-context-rerenders", "security-basics"]
  },
  practice: {
    title: "P0 cross-user leak checklist",
    after: 1,
    points: [
      ["Contain immediately", "Verify `Cache-Control: private, no-store`; purge CDN if personalized HTML was cached."],
      ["Eliminate module singletons", "`createStore()` factory + `useRef` + Context (check Redux & `QueryClient` too!)."],
      ["Test concurrently + lint", "Fire concurrent `Alice` + `Bob` SSR requests; clear `persist` storage on logout!"]
    ]
  },
  senior: {
    layers: {
      title: "Defense-in-depth against cross-user leaks",
      head: ["Layer", "Guardrail"],
      rows: [
        ["Server state isolation", "Per-request **`createStore()`** (`zustand/vanilla`) + **`useRef`** inside Context Provider"],
        ["Other libs audited", "Per-request `makeStore()` (Redux), `useState(() => new QueryClient())`, **`React.cache()`**"],
        ["HTTP / CDN edge", "**`Cache-Control: private, no-store`** on personalized `/cart` / `/account` routes"],
        ["Shared browser client", "Clear Zustand `persist` (`localStorage`) + `queryClient.clear()` on **logout**"],
        ["Prevention", "ESLint ban on module-level `create()` + **concurrent `Alice`/`Bob` SSR test**"]
      ],
      note: "**Reject `reset()` on unmount/request start** — concurrent async requests overlap in Node's event loop!"
    },
    groups: [
      [
        "Also check `persist` name collisions!",
        [
          ["Key persisted storage safely", "Even better than wiping on logout: avoid persisting sensitive PII in `localStorage` altogether — keep authoritative carts on the server keyed by session!"]
        ]
      ]
    ],
    measure: [
      "**Proof:** automated test firing 20 concurrent interleaved `Alice` & `Bob` SSR requests reports **0** cross-user leaks."
    ],
    code: {
      lang: "js",
      src: "const headers = { 'Cache-Control': 'private, no-store' };\nconsole.log('Safe for personalized /cart HTML:', headers['Cache-Control']);",
      see: "`Safe for personalized /cart HTML: private, no-store` — stops CDNs from serving Alice's HTML to Bob!"
    },
    add: "Senior/Staff engineers treat this as a **P0 security breach first**, explicitly reject **`reset()`**, implement the **official `zustand/vanilla` `createStore()` + `useRef` + Context** pattern, audit **Redux / `QueryClient` / CDN headers (`private, no-store`) / logout `localStorage`**, and add **ESLint + concurrent SSR tests**."
  },
  sources: [
    ["Zustand Docs: Setup with Next.js (Per-Request Store!)", "https://zustand.docs.pmnd.rs/learn/guides/nextjs"],
    ["Zustand Docs: Vanilla `createStore`", "https://zustand.docs.pmnd.rs/reference/apis/create-store"],
    ["MDN: HTTP `Cache-Control: private, no-store`", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"]
  ],
  code: `// 1. store/cart-store.ts — NO module-level singleton! Export a FACTORY!
import { createStore } from 'zustand/vanilla';

export function createCartStore(initialItems = []) {
  return createStore((set) => ({
    items: initialItems,
    addItem: (item) => set((s) => ({ items: [...s.items, item] })),
    clearCart: () => set({ items: [] }),
  }));
}

// 2. providers/cart-provider.tsx — 'use client'
'use client';
import { createContext, useContext, useRef } from 'react';
import { useStore } from 'zustand';
import { createCartStore } from './cart-store';

const CartStoreContext = createContext(null);

export function CartStoreProvider({ initialItems, children }) {
  // Created ONCE per request / React tree — 100% isolated between Alice & Bob!
  const storeRef = useRef(null);
  if (storeRef.current === null) {
    storeRef.current = createCartStore(initialItems);
  }
  return (
    <CartStoreContext.Provider value={storeRef.current}>
      {children}
    </CartStoreContext.Provider>
  );
}

// 3. Safe selector hook (preserves atomic/useShallow performance!)
export function useCartStore(selector) {
  const store = useContext(CartStoreContext);
  if (!store) throw new Error('useCartStore must be inside <CartStoreProvider>');
  return useStore(store, selector);
}

// In Server Component app/layout.tsx:
// const initialItems = await loadCartForCurrentUser(); // scoped by session cookie!
// return <CartStoreProvider initialItems={initialItems}>{children}</CartStoreProvider>;`,
  walk: [
    "Exports **`createCartStore(initialItems)`** using `createStore` from **`zustand/vanilla`** — zero module-level state shared across Node requests!",
    "`CartStoreProvider` stores the fresh instance inside **`useRef`**, guaranteeing **Alice's request** and **Bob's request** each own a completely separate store.",
    "`useCartStore(selector)` delegates to `useStore(store, selector)` from `'zustand'`, keeping **full atomic & `useShallow` selector performance**!",
    "Server Component loads **only the authenticated user's cart** via session cookie and passes it directly into that request's Provider."
  ],
  blocks: {
    main: ["jsx", "Per-request Zustand store (Next.js App Router safe!)"],
    intro: "Also wipe persisted client storage on logout for shared devices, and check CDN headers:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Client logout hygiene (shared PC/kiosk) + ESLint guard",
        src: "// On logout:\nqueryClient.clear();\nlocalStorage.removeItem('cart-storage'); // if client persist was used\n\n// In eslint.config.js: ban module-level singleton `create` from 'zustand'!\n// 'no-restricted-imports': ['error', { paths: [{ name: 'zustand', importNames: ['create'] }] }]",
        notes: [
          "Prevents future PRs from accidentally re-introducing a module-level singleton store!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Store architecture (0=module singleton, 1=createStore+Context+useRef)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.mode
      ? `<b style="color:#4ade80">ISOLATED!</b><br>Request A (Alice): Store #1 → <code>['iPhone']</code><br>Request B (Bob): Store #2 → <code>['Charger']</code> (0 cross-user bleed!)`
      : `<b style="color:#f87171">P0 DATA BREACH!</b><br>Request A (Alice) writes <code>['iPhone']</code> into global singleton.<br>Request B (Bob) renders 3 ms later → <b>receives Alice's <code>['iPhone']</code>!</b>`
  },
  exercises: [
    [
      "Why does `store.getState().reset()` in `useEffect` NOT fix this?",
      "A dev proposes calling `clearCart()` inside `useEffect` cleanup instead of refactoring to Context. Give 2 reasons it fails catastrophically.",
      "Where does SSR run & do requests overlap?",
      "1. **`useEffect` never executes on the server (SSR)!** 2. Concurrent requests in Node **overlap asynchronously** — Bob reads Alice's global state *while* Alice is still rendering!"
    ],
    [
      "What HTTP header prevents a CDN from causing the *exact same* breach?",
      "You fixed Zustand with `createStore()` + Context, yet Alice's cart still shows up for Bob via Vercel/Cloudflare CDN. Which header is missing?",
      "CDN caching of personalized HTML.",
      "**`Cache-Control: private, no-store`** on personalized routes (`/cart`, `/account`, `/checkout`)!"
    ],
    [
      "Name 2 *other* libraries vulnerable to the exact same SSR singleton bug",
      "Check your mental audit list.",
      "Global stores & caches.",
      "**Redux** (module-level `configureStore`), **TanStack Query** (module-level `new QueryClient()`), and any global `Map` caching user data!"
    ]
  ],
  myths: [
    ["Zustand stores are automatically scoped per HTTP request in Next.js.", "False! A module-level `create()` store is a **single global shared across ALL users** in Node.js!"],
    ["Calling `reset()` in `useEffect` cleanup prevents cross-user SSR leaks.", "Effects never run on the server AND concurrent requests overlap in Node's event loop!"],
    ["Only Zustand has this problem — Redux & TanStack Query are immune.", "Exact same P0 leak hits module-level `configureStore()` and module-level `new QueryClient()`!"],
    ["Fixing the Zustand store alone stops Alice's HTML from reaching Bob.", "CDN caching (`s-maxage`) can still serve Alice's HTML to Bob — always send **`Cache-Control: private, no-store`**!"],
    ["Using `useStore(store, selector)` inside Context destroys Zustand's selector perf.", "No! The Context holds the **store reference itself** (never changes!), so components still subscribe strictly to their selected slice!"]
  ],
  mistakes: [
    "Exporting `export const useCartStore = create(...)` in a Next.js / SSR app.",
    "Attempting to 'fix' it by calling `reset()` inside `useEffect` or middleware.",
    "Creating `const queryClient = new QueryClient()` at module scope.",
    "Forgetting to wipe `localStorage`/persisted state and `queryClient` on client logout."
  ],
  say: "This happens when a Zustand store is created at module scope with create(), which is safe in a browser tab with one user but becomes a P0 cross-user breach in Next.js SSR where one Node process serves hundreds of concurrent customers. Request A writes Alice's cart to the global singleton and Request B renders Bob's HTML with Alice's data. Calling reset() never fixes this because effects don't run on the server and requests overlap asynchronously. First I treat it as P0: check CDN Cache-Control headers (ensure private, no-store on personalized routes), purge any cached HTML and audit impact. Then I apply Zustand's official fix: export a createCartStore factory using createStore from zustand/vanilla, instantiate it once per request inside a Client Provider using useRef, and read slices via useStore(store, selector) from Context — keeping full selector performance because the store reference itself never changes. I also audit Redux, TanStack Query and module caches, clear persisted storage on logout, and lock it down with ESLint and a concurrent Alice-vs-Bob SSR test.",
  follow: [
    "One nice subtlety to highlight: storing the Zustand store instance inside React Context does NOT cause Context re-render storms, because the store object reference created in useRef never changes — components still subscribe strictly via useStore(store, selector).",
    ["Why doesn't wrapping Zustand in Context trigger Context re-render storms?", "Context passes the **store object reference itself** (which never changes!), NOT the state inside it — slices still subscribe directly via `useStore(store, selector)`."],
    ["Why does `store.reset()` fail in SSR?", "`useEffect` doesn't run on the server, and concurrent HTTP requests overlap in the same Node event loop."],
    ["What HTTP header protects personalized SSR routes at the CDN edge?", "`Cache-Control: private, no-store`."],
    ["How do you prevent this bug from returning in future PRs?", "Ban importing `create` from `'zustand'` via ESLint (`no-restricted-imports`), forcing `createStore` from `'zustand/vanilla'`, plus add a concurrent Alice/Bob SSR test."]
  ],
  check: [
    ["Why does a module-level Zustand `create()` leak data between users in Next.js SSR?", "One Node.js server process serves **all concurrent users**, so module-level variables are shared globally across requests!"],
    ["Which function creates an isolated Zustand store per request?", "`createStore` (from **`zustand/vanilla`**) inside a `useRef` in a Context Provider."]
  ],
  quiz: [
    ["Why does putting `useCartStore` in React Context NOT re-render every consumer on cart change?", "Context holds the **unchanging store reference**; components still subscribe to individual slices via `useStore(store, selector)`."],
    ["Which HTTP header prevents CDNs from serving Alice's personalized HTML to Bob?", "`Cache-Control: private, no-store`."],
    ["Does `useEffect(() => () => reset(), [])` fix an SSR singleton leak?", "**No** — effects don't run on SSR and concurrent requests overlap!"],
    ["Name 2 other tools that suffer the exact same module-level SSR leak.", "**Redux Toolkit** (`configureStore`) and **TanStack Query** (`new QueryClient()`)."]
  ],
  keys: [
    "Module-level `create()` in Node SSR = **P0 cross-user breach** across concurrent requests!",
    "Official fix: **`createStore()` (`zustand/vanilla`)** + **`useRef` in Context Provider** + **`useStore(store, sel)`**.",
    "Context passes the **stable store ref** (0 Context re-render storms!).",
    "Audit **Redux, `QueryClient`, CDN (`private, no-store`), logout `localStorage`**, + **concurrent SSR test**."
  ],
  moreKeys: [
    "Never try to 'fix' a shared SSR singleton with `reset()` in `useEffect`.",
    "Ban `import { create } from 'zustand'` via ESLint in Next.js SSR apps."
  ],
  rule: "Never store user data at module scope on a server — create one store per request and guard the CDN edge.",
  portal: {
    good: [
      "Module-level `create()` in SSR shares state across ALL users (P0 breach!). `reset()` never fixes concurrent requests.",
      "Use **`createStore()` (`zustand/vanilla`)** + `useRef` in Provider + `private, no-store` + concurrent SSR test."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "zustand", "security"],
      src: "const storeRef = useRef(null);\nif (!storeRef.current) storeRef.current = createCartStore(initialItems);"
    }
  }
});
