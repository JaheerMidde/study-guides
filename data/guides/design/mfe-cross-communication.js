registerGuide("mfe-cross-communication", {
  id: "mfe-cross-communication",
  track: "design",
  order: 25,
  level: "Hard",
  title: "Design cross-micro-frontend communication that survives independent deploys",
  concepts: ["microfrontends", "architecture", "state", "reliability"],
  goal: "You will be able to design **loosely coupled cross-MFE communication** that **never breaks when one remote deploys independently** — choosing the right channel (**URL state → Server/DB refetch → Typed CustomEvent bus → Shell props**), **banning shared mutable Redux stores**, versioning event payloads (`v1`→`v2`), and handling **missed events (late mount!)**!",
  expects: "Staff-level decoupling question! Interviewers immediately spot juniors who suggest **'just share one global Redux store!'** (instant tight coupling!). Strong answers prioritize **zero-coupling channels first (URL, backend source of truth)**, then **versioned, namespaced `CustomEvent`s with runtime guards**, **late-subscriber state hydration**, and **no cross-MFE import cycles**!",
  ask: [
    "How should **6 independently deployed micro-frontends** communicate (e.g., *'Add to Cart'* updating the **Header Cart Badge**)?",
    "Why is a **shared global Redux store** usually an anti-pattern across MFEs?",
    "What happens when **Remote B mounts *after* Remote A already fired an event**?"
  ],
  words: [
    ["Tight coupling trap", "Sharing a global Redux/Zustand store or importing Remote A's internals directly — breaks **independent deploys**!"],
    ["Communication hierarchy", "Use the **loosest** channel possible: **(1) URL** → **(2) Backend/API** → **(3) Typed Event Bus (`CustomEvent`)** → **(4) Host Props**."],
    ["`CustomEvent` (window bus)", "Native zero-dependency browser event (`window.dispatchEvent(new CustomEvent('mfe:cart:added', ...))`) — framework-agnostic!"],
    ["Event namespace + version", "Naming events `mfe:<domain>:<action>:v1` (`mfe:cart:updated:v1`) so payloads evolve without breaking old remotes!"],
    ["Semantic event (fact, not command)", "Emit **`cart:item-added`** (*what happened*), NOT **`header:increment-badge`** (*telling another team's UI what to do*)!"],
    ["Thin payload (IDs, not fat blobs)", "Send `{ itemId, count }` — let consumers fetch extra fields if needed so schemas stay small & stable!"],
    ["Late-subscriber problem", "Pure pub/sub events vanish in air! If Remote B mounts 2s late, it misses the event unless backed by **authoritative query/snapshot**!"],
    ["Expand-and-contract events", "Adding optional fields freely; for breaking changes publish **both `:v1` and `:v2`** until 0 listeners remain!"],
    ["Runtime payload validation", "Validating incoming `event.detail` defensively (ignore malformed/unknown versions cleanly — never crash host!)."],
    ["`BroadcastChannel` (cross-tab)", "Extends the exact same domain event (`cart:updated`) to **sibling open browser tabs**!"],
    ["No shared mutable objects", "Pass **immutable JSON-serializable snapshots** (never live class instances or mutable refs across MFE boundaries!)."],
    ["Event catalog / registry", "Tiny shared TypeScript types doc listing every domain event, its owner, version, schema, and active subscribers."]
  ],
  like: [
    "Sending short public postcards instead of handing strangers your diary keys",
    "If you rewrite your diary tomorrow, nobody else's desk breaks!",
    [
      ["Shared global Redux", "Six chefs grabbing ingredients straight out of **one unmarked pot** — one typo ruins dinner for everyone!"],
      ["URL + Server API", "The **order ticket rail** — any station reads the truth anytime, even if they just clocked in (**late mount!**)."],
      ["Versioned `CustomEvent`", "Ringing the bell and announcing a **fact** (*`'Order #42 ready (v1)'`*), **not** barking orders at another chef's stove!"]
    ]
  ],
  flow: [
    "**Can it live in the URL?** (`?q=`, `?step=`, `?currency=`) → **Use URL!** (refresh-safe, shareable, 0 JS coupling!)",
    "**Is it durable business state?** (cart items, auth user, wishlist) → **Server API is source of truth!** (emit tiny invalidation event!)",
    "**Live UI coordination needed?** (badge count, open drawer) → **Namespaced, versioned `CustomEvent`** (`mfe:cart:updated:v1`)",
    "**Always handle late mounts:** query authoritative count/snapshot on mount (don't rely solely on catching past events!)",
    "**Evolve safely:** **immutable thin JSON**, **expand-and-contract** (`v1` + `v2`), **defensive validation** + `BroadcastChannel`!"
  ],
  who: ["No global Redux!", "URL → API → Event", "Facts, not commands", "`:v1` namespaced", "Late-mount snapshot"],
  read: "**Never share a global mutable store across MFEs** — prefer **URL → Server source of truth → thin, versioned, semantic `CustomEvent`s** backed by a fresh snapshot on mount!",
  explain: [
    "The #1 MFE mistake is creating a **single giant shared Redux / Zustand store** across 6 repos. The moment Team A tweaks a slice shape, Team B's deployed bundle crashes at runtime — turning your micro-frontends straight back into a **distributed monolith**! Instead, pick the **loosest channel that works**: **(1) URL** for shareable navigation/filter state, **(2) Server API** for durable truth (cart, profile, wishlist), **(3) Thin, namespaced `CustomEvent`s** for real-time cross-remote signals, and **(4) Minimal Host props** for session/locale context.",
    "Design events like **public microservices**, not internal callbacks: **(a)** emit **domain facts** (`mfe:cart:updated:v1` with `{ count }`), **never imperative commands** (`header:flashRed()`); **(b)** keep payloads **tiny, immutable, JSON-serializable**; **(c)** **namespace & version** every event so breaking changes use **Expand-and-Contract** (emit `v1` + `v2` simultaneously until telemetry shows zero `v1` listeners!).",
    "Finally, solve the **late-mount trap**: pure events vanish! If the Header Cart remote lazy-loads 2 seconds *after* an event fired, it missed the update. Always treat events as **invalidation / live hints** backed by a **current authoritative read** (server `GET /cart/summary` or tiny last-value cache) on mount — and relay the same domain event over **`BroadcastChannel`** so sibling tabs stay in sync too!"
  ],
  steps: [
    [
      "Ban **shared mutable global stores** across MFE repos",
      "Each MFE owns its **own private internal state** (React Query/Zustand/Redux). Never expose internal store hooks across repos!",
      "Preserves true independent deploys and stops silent cross-repo runtime crashes."
    ],
    [
      "Reach for **URL** and **Server state** *before* creating an event",
      "Search query/filters → **URL**. Cart contents/user profile → **Server API**. Only emit a live hint to refresh instantly.",
      "Zero coupling, automatically survives page refreshes, Back/Forward, and multi-tab opens!"
    ],
    [
      "Standardize **namespaced, versioned semantic `CustomEvent`s**",
      "Format: `mfe:<domain>:<past-tense-fact>:v1` (e.g. `mfe:cart:updated:v1`) carrying **thin immutable JSON** (`{ count, version }`).",
      "Framework-agnostic, easy to filter in DevTools, and clearly owned by **one producer domain**!"
    ],
    [
      "Always pair events with **late-mount snapshot hydration**",
      "On mount, each subscriber fetches/reads the **authoritative summary** (e.g. `GET /cart/count`) *and* starts listening for live events.",
      "Works reliably whether Remote B mounts **before or 5 seconds after** Remote A fired!"
    ],
    [
      "Validate defensively & evolve with **Expand-and-Contract**",
      "Ignore malformed `detail` payloads cleanly (never crash the listener!); for breaking changes emit **both `:v1` and `:v2`** until 0 listeners remain.",
      "Lets producers ship new features while older cached remotes keep running smoothly."
    ],
    [
      "Mirror critical events across tabs & document a **tiny Event Catalog**",
      "Relay `cart:updated` / `auth:logout` via **`BroadcastChannel`**; keep one typed schema registry listing owner, version, and consumers (no giant event soup!).",
      "Prevents mystery undocumented events and keeps all open browser tabs consistent!"
    ]
  ],
  detail: {
    gives: "Zero cross-repo runtime crashes, true independent deploys, clean late-mount correctness, and effortless DevTools tracing.",
    not: "Don't turn a `CustomEvent` bus into an **untyped event soup** of 200 ping-pong events — keep the cross-MFE surface **tiny (< 15 domain events)**!"
  },
  tables: [
    {
      at: 2,
      title: "Cross-MFE communication channels (loosest → tightest)",
      head: ["Channel", "Coupling", "Survives refresh?", "Best for"],
      rows: [
        ["**1. URL params / path**", "**Lowest**", "**Yes!**", "Filters, search, tab, locale, step"],
        ["**2. Backend API (source of truth)**", "**Lowest**", "**Yes!**", "Cart items, orders, user profile"],
        ["**3. Versioned `CustomEvent` (+ `BroadcastChannel`)**", "Low", "No (hint only!)", "`cart:updated`, `auth:logout`, `toast:show`"],
        ["**4. Host props / context**", "Medium", "In-memory", "Read-only `userId`, `locale`, `theme`"],
        ["**5. Shared global Redux store**", "**VERY HIGH (avoid!)**", "No", "**Anti-pattern across independent repos!**"]
      ],
      note: "Always start at row **1** and only move down when the simpler channel cannot solve the UX need!"
    }
  ],
  more: {
    4: {
      how: "Test **versioned `CustomEvent` + defensive validator** so malformed or unexpected payloads never crash a remote:",
      lang: "js",
      code: "function createBus(target) {\n  return {\n    emit(name, detail) {\n      // Always clone JSON-serializable immutable snapshot!\n      target.dispatchEvent(new CustomEvent(name, { detail: structuredClone(detail) }));\n    },\n    on(name, validate, handler) {\n      const listener = e => { if (validate(e.detail)) handler(e.detail); };\n      target.addEventListener(name, listener);\n      return () => target.removeEventListener(name, listener);\n    }\n  };\n}\nconst bus = createBus(new EventTarget());\nconst isCartV1 = d => d && typeof d.count === 'number' && d.count >= 0;\nbus.on('mfe:cart:updated:v1', isCartV1, d => console.log('badge:', d.count));\nbus.emit('mfe:cart:updated:v1', { count: 3 });\nbus.emit('mfe:cart:updated:v1', { count: -99 }); // ignored safely!",
      out: "badge: 3",
      see: "`structuredClone` blocks shared-object mutation, and `isCartV1` silently drops corrupt payloads instead of crashing the Header!",
      trade: "Requires a tiny schema validator per event — well worth it across 6 autonomous teams!"
    }
  },
  staff: [
    "**Don't forget listener cleanup on unmount:** stale remote listeners cause double-handling and memory leaks when users navigate back and forth — always return an unsubscribe function!",
    "**Guard against infinite event ping-pong:** never let MFE A listen to `x` and emit `y` while MFE B listens to `y` and emits `x`! One domain **owns** each state fact.",
    "**Handle stale out-of-order events:** include a monotonic **`version` or `seq`** in `{ count: 4, version: 12 }` so a delayed `version: 11` event never overwrites `12`!",
    "**Never put secrets or giant data blobs inside `window` events:** any third-party script on the page can attach `window.addEventListener(...)` and eavesdrop on `CustomEvent` payloads!"
  ],
  deeper: {
    titles: [
      "Why **shared global Redux stores** create distributed monoliths",
      "Solving the **late-subscriber / lazy-mount** event gap",
      "Security warning: any script on `window` can eavesdrop on `CustomEvent`!",
      "Expand-and-contract event versioning (`:v1` + `:v2` dual emit)"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-fault-isolation-degradation", "mfe-federated-nextjs-routing"]
  },
  practice: {
    title: "Decoupled communication checklist",
    after: 1,
    points: [
      ["Loosest first", "**URL** → **Backend API** → **Versioned `CustomEvent`** → **Host Props** (ban global Redux!)."],
      ["Facts + thin JSON", "`mfe:cart:updated:v1` (`{ count, version }`), immutable, validated!"],
      ["Late mounts + tabs", "Hydrate summary on mount + mirror via **`BroadcastChannel`**!"]
    ]
  },
  senior: {
    layers: {
      title: "Cross-MFE event contract rules",
      head: ["Rule", "Example", "Why"],
      rows: [
        ["Fact, not command", "`mfe:cart:updated:v1`", "Decouples producer from consumers"],
        ["Thin immutable JSON", "`structuredClone({ count, seq })`", "Prevents accidental mutation leaks"],
        ["Defensive validation", "Drop invalid `event.detail`", "One buggy remote can't crash Host"],
        ["Late-mount safety", "Fetch summary on mount + listen", "Immune to lazy-load timing"],
        ["Multi-tab sync", "Mirror via `BroadcastChannel`", "Tab 2 cart badge updates too"]
      ],
      note: "**Security:** never broadcast tokens, emails, or PII on `window` `CustomEvent`s — third-party scripts can listen!"
    },
    groups: [
      [
        "Non-obvious security gap",
        [
          ["Third-party analytics / chat widgets", "Any script sharing the page origin can call **`window.addEventListener('mfe:auth:login:v1', ...)`** — **never emit tokens or PII on `window`!**"]
        ]
      ]
    ],
    measure: [
      "**Track:** cross-MFE event schema violations, undocumented event count, event fan-out latency, and stale-version drops."
    ],
    code: {
      lang: "js",
      src: "// Producer emits a fact (NO tokens/PII, NO imperative commands!):\nwindow.dispatchEvent(new CustomEvent('mfe:cart:updated:v1', {\n  detail: { count: 4, seq: 12 }\n}));",
      see: "Header validates `{ count, seq }`, ignores older `seq`, and works in **any framework**!"
    },
    add: "Senior engineers **ban shared mutable global stores**, rank **URL → API → Versioned `CustomEvent` → Host props**, emit **domain facts (not commands)** with **thin immutable JSON**, solve **late mounts via authoritative hydration**, enforce **Expand-and-Contract versioning**, flag **window eavesdropping by 3rd-party scripts**, and mirror across tabs with **`BroadcastChannel`**."
  },
  sources: [
    ["MDN: `CustomEvent` API", "https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent"],
    ["MDN: `structuredClone()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"],
    ["MDN: Broadcast Channel API", "https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API"]
  ],
  code: `// Safe, decoupled MFE event helper: immutable clone + seq guard + cleanup
function createMfeEventBus(target = new EventTarget()) {
  const latestSeq = new Map();
  return {
    publish(type, payload) {
      const copy = structuredClone(payload);
      target.dispatchEvent(new CustomEvent(type, { detail: copy }));
    },
    subscribe(type, isValid, onEvent) {
      const fn = e => {
        const d = e.detail;
        if (!isValid(d)) return; // never crash on bad remote payload!
        if (typeof d.seq === "number") {
          const prev = latestSeq.get(type) ?? -1;
          if (d.seq <= prev) return; // ignore stale out-of-order event!
          latestSeq.set(type, d.seq);
        }
        onEvent(d);
      };
      target.addEventListener(type, fn);
      return () => target.removeEventListener(type, fn);
    },
  };
}

const bus = createMfeEventBus();
const off = bus.subscribe("mfe:cart:updated:v1", d => d && typeof d.count === "number", d => console.log("cart:", d.count));
bus.publish("mfe:cart:updated:v1", { count: 2, seq: 10 });
bus.publish("mfe:cart:updated:v1", { count: 1, seq: 9 }); // stale -> ignored!
off();`,
  walk: [
    "`structuredClone(payload)` guarantees immutable snapshots — no accidental shared-object mutations across repos!",
    "`isValid(d)` guards against schema drift or buggy remote deploys.",
    "`latestSeq` drops stale out-of-order events (`seq: 9` after `seq: 10`) cleanly.",
    "Always invoke **`off()`** on remote unmount to prevent duplicate listeners and memory leaks!"
  ],
  blocks: {
    main: ["js", "Immutable, validated, seq-guarded MFE event bus"],
    intro: "Compare **good semantic fact** vs **bad imperative command**:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Event naming that survives independent deploys",
        src: "BAD (command):  'header:setCartBadgeRedAndSpin'\nBAD (PII):      'user:loggedIn' { email, accessToken }\nGOOD (fact v1): 'mfe:cart:updated:v1' { count: 3, seq: 12 }",
        notes: [
          "The producer only announces **what happened**; each remote decides independently how to react!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "shareable", label: "Should survive URL share/refresh? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "durable", label: "Durable business data? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "crossTab", label: "Also sync sibling tabs? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.shareable) return "<b style='color:#4ade80'>USE URL PARAMS:</b> Zero coupling, survives refresh &amp; Back/Forward, shareable!";
      if (v.durable) return "<b style='color:#60a5fa'>SERVER API + TINY INVALIDATION EVENT:</b> Durable truth on backend + emit <code>mfe:domain:updated:v1</code>!";
      return `<b style='color:#a78bfa'>VERSIONED <code>CustomEvent</code>${v.crossTab ? " + <code>BroadcastChannel</code>" : ""}:</b> Thin immutable JSON fact, validated + seq-guarded, zero global Redux!`;
    }
  },
  exercises: [
    [
      "Why is a **shared global Redux store** an anti-pattern across 6 independently deployed MFEs?",
      "What happens when Team A changes one reducer field?",
      "Tight runtime coupling.",
      "Every other remote reading that shape **breaks at runtime**, forcing lockstep coordinated deploys (**distributed monolith**)! Keep stores private per MFE."
    ],
    [
      "Header Cart remote lazy-loads 2 seconds **after** the user clicked Add to Cart. How does it show the right count?",
      "What happens to a `CustomEvent` dispatched before the listener attached?",
      "Lost event!",
      "Events aren't durable — Header **fetches the authoritative summary on mount** (`GET /cart/count`) *and* listens for future live events!"
    ],
    [
      "Why must you **never** emit `accessToken` or user emails inside a `window` `CustomEvent`?",
      "Who else can listen to `window.addEventListener(...)`?",
      "Third-party scripts.",
      "**Any third-party analytics, chat, or ad script** on the same origin can eavesdrop on `window` events! Use **`HttpOnly` cookies** / private scoped channels."
    ]
  ],
  myths: [
    ["Share one global Redux store across all micro-frontends for simplicity.", "False — **#1 fastest way to build a distributed monolith**! Keep state private inside each MFE."],
    ["Pure `CustomEvent` pub/sub is enough — no initial fetch needed.", "False — **late-mounting lazy remotes miss past events**! Always pair with authoritative hydration on mount."],
    ["Dispatch imperative commands like `header:openModal()`.", "False — emit **domain facts** (`mfe:cart:item-added:v1`) so producers don't couple to consumer UIs!"],
    ["Passing live JS class instances in `event.detail` is convenient.", "False — pass **immutable JSON-serializable snapshots** (`structuredClone`)."],
    ["`window` `CustomEvent`s are private between your micro-frontends.", "False — **every script on the origin** can listen! Never put tokens or PII there."]
  ],
  mistakes: [
    "Sharing mutable store hooks/imports across MFE repo boundaries.",
    "Forgetting `removeEventListener` cleanup on unmount (double handlers!).",
    "Omitting version suffix (`:v1`) and sequence guard (`seq`) on payloads.",
    "Creating undocumented ping-pong event loops (`A → B → A`)."
  ],
  say: "Across independently deployed micro-frontends I ban shared mutable global stores like a single Redux tree, because any slice change breaks other teams at runtime and turns MFEs back into a distributed monolith. Instead I follow a strict hierarchy from loosest to tightest: URL state for anything shareable or refresh-safe, the backend API as the durable source of truth, thin namespaced versioned CustomEvents for live coordination, and minimal read-only host props for context like locale. Events announce semantic facts like mfe:cart:updated:v1 rather than imperative commands, carry immutable JSON-serializable payloads cloned with structuredClone, include a sequence number to drop stale events, and are validated defensively so one buggy remote can't crash consumers. To solve the late-mount problem, every subscriber hydrates authoritative state on mount before listening, breaking changes use Expand-and-Contract dual-emitting v1 and v2, and critical events mirror across tabs via BroadcastChannel. Crucially, I never emit tokens or PII on window because third-party scripts can listen.",
  follow: [
    "I also keep one tiny event catalog documenting each domain event's owner, schema, and subscribers, and enforce listener cleanup on unmount so remounting remotes never double-fire.",
    ["Why use **`structuredClone`** on outgoing event details?", "Prevents a consumer mutating `event.detail` and silently corrupting the producer's internal state!"],
    ["How do you roll out a **breaking event payload change**?", "**Expand-and-Contract:** dual-emit both `:v1` and `:v2` until telemetry confirms zero `:v1` listeners remain."],
    ["How do you avoid **event soup**?", "Cap cross-MFE events strictly to real cross-domain facts (`< 15` total) with a single owner per event in a shared catalog."],
    ["What if Remote A and Remote B are in **different open tabs**?", "Relay the same domain fact over **`BroadcastChannel`** (same-origin tab pub/sub)."]
  ],
  check: [
    ["Should 6 independently deployed MFEs share **one global Redux store**?", "**NO** — creates tight runtime coupling (**distributed monolith**)!"],
    ["How does a **late-mounting remote** avoid missing earlier `CustomEvent`s?", "Hydrate **authoritative state on mount** (URL/API/snapshot), using events only for live updates!"]
  ],
  quiz: [
    ["Name the **loosest** communication channel for shareable filter state.", "**The URL** (`URLSearchParams`)."],
    ["Should event names describe **facts** (`cart:updated`) or **commands** (`header:spin`)?", "**Facts** (past-tense domain events!)."],
    ["Why must you **never** put auth tokens inside `window` `CustomEvent`s?", "**Any third-party script** on the origin can call `window.addEventListener` and steal them!"],
    ["What field stops a **delayed older event** from overwriting newer state?", "A monotonic **`seq` / `version`** number."]
  ],
  keys: [
    "**Ban shared mutable global stores** — keep state private per MFE!",
    "**Channel hierarchy:** **URL** → **Backend API** → **Versioned `CustomEvent` (`:v1`)** → **Host props**.",
    "**Safe payloads:** domain **facts** (not commands), **`structuredClone`**, schema check, **`seq` guard**, **NO PII/tokens**!",
    "**Resilience:** hydrate on mount (late mounts!), **Expand-and-Contract**, unmount cleanup, **`BroadcastChannel`**."
  ],
  moreKeys: [
    "Maintain a tiny typed Event Catalog to prevent undocumented event soup.",
    "Guard against `A → B → A` infinite event ping-pong loops."
  ],
  rule: "Communicate via the URL and server first, thin versioned facts second, and never share a mutable store across deploy boundaries.",
  portal: {
    good: [
      "Hierarchy: **URL → Backend API → Versioned `CustomEvent` (`:v1`) → Host props**. Ban shared global Redux!",
      "Emit immutable validated **facts** (no PII/tokens!), hydrate on mount for late listeners, mirror via `BroadcastChannel`."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "architecture", "state"],
      src: "window.dispatchEvent(new CustomEvent('mfe:cart:updated:v1', {\n  detail: structuredClone({ count: 3, seq: 12 })\n}));"
    }
  }
});
