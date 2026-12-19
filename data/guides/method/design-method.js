registerGuide("design-method", {
  id: "design-method",
  track: "method",
  order: 1,
  level: "Easy",
  title: "How do you run a frontend design interview?",
  concepts: ["architecture", "communication", "system-design"],
  goal: "You will be able to **lead any 45–60 minute frontend system design interview calmly** using a **repeatable clock-boxed framework** (**RADIO / 5-step plan**: *Requirements → Architecture → Data & API → Deep Dives → Operations/Risks*), asking questions that actually change the design, using **rough numbers**, and closing with **accessibility, failure modes, and rollout**!",
  expects: "Frontend design prompts (*'Design Slack'*, *'Design Autocomplete'*, *'Design an Infinite Feed'*) are **vague on purpose**. Interviewers grade **how you structure ambiguity, prioritize the riskiest engineering problem, state trade-offs out loud, and keep them engaged as a collaborator** — never whether you match one 'secret' diagram!",
  ask: [
    "How do you structure the first 5 minutes of a frontend design interview?",
    "How do you pick **which 1–2 areas** deserve a deep dive?",
    "How should you handle a question about a technology you haven't used?",
    "How do you recover if you disagree with the interviewer or run low on time?"
  ],
  words: [
    ["Scope (In / Out)", "Explicitly listing **what you WILL build** (3–4 core journeys) and **what you will LEAVE OUT** so you don't run out of time on trivial settings pages."],
    ["Functional requirements", "Concrete actions users perform (e.g. *'type, pick suggestion, navigate with arrows'*)."],
    ["Non-functional requirements", "Quality bars driving architecture: **latency (`< 100 ms`), offline support, accessibility, scale (`5k items`), SEO, mobile CPU, browser support**."],
    ["High-level architecture", "Simple box-and-arrow diagram showing **UI components, client state/cache, network layer, and backend/CDN boundaries**."],
    ["Data model & normalization", "Deciding entities (`byId` maps vs arrays, cursors, optimistic temp IDs) before jumping into UI tricks."],
    ["API / Interface contract", "Exact request/response shape (REST/GraphQL/WS/SSE) including **cursor pagination, errors, idempotency keys, and caching headers**."],
    ["Deep dive", "Spending **15–20 minutes** solving the **1–2 hardest, riskiest frontend problems** (races, ordering, offline sync, virtualisation, a11y) instead of skimming 10 basics!"],
    ["Trade-off framing", "Saying **Option A vs Option B + what you pick + why + what would change your mind** (strongest Staff signal!)."],
    ["Back-of-the-envelope numbers", "Rough sizing (e.g. *'10,000 rows × 20 KB = 200 MB -> must paginate!'*, *'200 msgs/min -> virtualise!'*) that rules out bad choices instantly."],
    ["Check-in prompt", "Asking *'Shall I dive into offline sync next, or focus on rendering performance?'* — lets the interviewer steer you straight onto their rubric!"],
    ["Failure & resilience", "Slow 3G, dropped Wi-Fi, stale races, `429`/`5xx`, partial widget crashes, auth expiry, and expired deploys."],
    ["Life after launch", "Rollout flags, **RUM metrics** (LCP/INP/error rate), observability attribution, A/B safety, and rollback plan."]
  ],
  like: [
    "Planning a house with an architect",
    "Nobody starts by picking kitchen drawer handles before agreeing how many bedrooms exist!",
    [
      ["Requirements (min 0–6)", "Who lives here, budget, flood zone, and which rooms are **out of scope**."],
      ["Architecture & Data (min 6–18)", "Floor plan, plumbing, and electrical blueprint so you both share one picture."],
      ["Deep dive (min 18–33)", "Engineering the **tricky cantilevered staircase** (the riskiest part!)."],
      ["Risks & Launch (min 33–45)", "Fire exits (**a11y**), power outage (**offline/errors**), inspection (**metrics & rollout**)."]
    ]
  ],
  flow: [
    "**0–6 min:** Clarify users, **In/Out scope**, & quality bar (NFRs)",
    "**6–18 min:** Sketch **Architecture**, normalized **Data Model**, & **API contract**",
    "**18–33 min:** **Deep dive** into the **1–2 riskiest problems** (check in with interviewer!)",
    "**33–42 min:** **Performance, Accessibility, Security, Errors & Offline**",
    "**42–45 min:** **Rollout, Metrics, Rollback** & open trade-offs"
  ],
  who: ["In/Out scope", "shared diagram", "1–2 deep dives", "trade-offs", "launch & risks"],
  read: "Lead the clock: **Agree scope → Sketch architecture & API → Deep dive the 1–2 riskiest parts → Close with perf, a11y, errors & rollout** — checking in with your interviewer at every turn!",
  explain: [
    "The biggest mistake in frontend system design is **drawing boxes immediately** — designing a beautiful real-time collaborative whiteboard when the interviewer actually wanted an offline-capable mobile form! Spend the first **5–6 minutes** clarifying **who the users are, key flows, device/network constraints, scale numbers, and what is explicitly OUT of scope**. Write those bullets visibly on the board.",
    "Next, spend **10–12 minutes** building a shared picture: **high-level component/data-flow diagram**, **normalized client data model** (`entities` vs `ui` vs `server cache`), and **exact API contracts** (cursor pagination, WebSocket/SSE payload shapes, error format, idempotency). Once both of you see the same blueprint, **explicitly name the 2 riskiest parts** (e.g. *'out-of-order messages & offline conflict sync'*) and **check in**: *'I'd like to dive into X and Y — sound good?'*",
    "Protect the final **8–10 minutes** no matter what! Strong candidates ALWAYS cover **performance budgets, keyboard/screen-reader accessibility, error/slow-network resilience, security (XSS/auth), observability/RUM metrics, and phased rollout**. Whenever comparing choices, present **two options, recommend one with a reason, and say what would change your mind**!"
  ],
  steps: [
    [
      "Minute 0–6: Clarify scope & ask *decision-changing* questions",
      "Only ask questions whose answer actually changes your architecture: *'Desktop or mid-tier Android?'*, *'Offline required?'*, *'Max items per list?'*, *'Real-time latency SLA?'*. State what you're leaving **out of scope** openly.",
      "A great design for the **wrong** problem still fails the interview."
    ],
    [
      "Minute 6–12: Sketch high-level architecture & data flow",
      "Draw the clean boxes: **UI Components → State/Server Cache → Network/Sync Layer → CDN/API/Realtime**. Show where data flows down and mutations/events flow up.",
      "Now you and the interviewer share **one concrete picture** to discuss."
    ],
    [
      "Minute 12–18: Define Data Model & API contract",
      "Write concrete shapes right on screen: normalized entity maps, pagination cursors (`?cursor=...`), optimistic `clientTempId`, error responses, and `Cache-Control` strategy.",
      "Concrete contracts expose races, duplicates, and missing fields early!"
    ],
    [
      "Minute 18–33: Deep dive into the 1–2 riskiest parts",
      "Name the hardest part yourself (*'Stale races and scroll anchoring are where this breaks in production'*), **check in with the interviewer**, and go genuinely deep with invariants, edge cases, and failure traces.",
      "Depth on **2 real risks** beats a shallow checklist of 15 buzzwords!"
    ],
    [
      "Minute 33–42: Performance, Accessibility, Security & Failure",
      "Cover concrete **non-functional requirements**: LCP/INP/CLS budgets, virtualisation/bundle splitting, keyboard + ARIA roles/screen readers, XSS/CSRF/CSP, slow 3G, offline retries, and Error Boundaries.",
      "These topics separate a design that works in a demo from one that works for real users."
    ],
    [
      "Minute 42–45: Rollout, Observability & Trade-offs",
      "Close like a Staff owner: **feature-flagged phased rollout**, **key metrics to watch** (error rate, p75 INP/LCP, drop-off), **rollback plan**, and **what would make you switch approaches later**!",
      "You show that you would also run the system, and that you know the limits of your own design."
    ]
  ],
  detail: {
    gives: "A calm, repeatable 45-minute playbook keeping you firmly in the driver's seat without ever blanking out or running out of time.",
    not: "This framework is **not** a rigid script — step back smoothly whenever the interviewer steers you toward a specific topic they want to evaluate!"
  },
  tables: [
    {
      at: 1,
      title: "High-signal questions (answers that CHANGE your design!)",
      head: ["Dimension", "Ask", "What it changes"],
      rows: [
        ["**Users / Devices**", "Mid-tier mobile or desktop office?", "Bundle budget, JS/RAM limits, touch vs keyboard"],
        ["**Scale**", "50 items or 50,000 items?", "Simple list vs **paging + virtualisation + server search**"],
        ["**Freshness**", "Eventual (30s) or live (<200ms)?", "Polling / React Query vs **SSE / WebSocket**"],
        ["**Offline**", "Read-only offline or full offline edits?", "HTTP cache vs **IndexedDB + sync queue + CRDT/LWW**"],
        ["**SEO / Sharing**", "Public crawlable or logged-in app?", "**SSR/SSG + URL state** vs SPA client cache"]
      ],
      note: "A good question is **always** one whose answer changes at least one box in your diagram!"
    }
  ],
  more: {
    4: {
      how: "Calculate rough scale quickly in Node (always use rough numbers to rule out bad designs!):",
      lang: "js",
      code: "const msgsPerSec = 50, avgBytes = 800;\nconsole.log('Per minute:', (msgsPerSec * 60), 'msgs =', ((msgsPerSec * 60 * avgBytes) / 1e6).toFixed(2), 'MB/min raw');",
      out: "Per minute: 3000 msgs = 2.40 MB/min raw",
      see: "`3,000 msgs/min` immediately rules out unbatched `setState` on every message — justifies **rAF batching + ring buffer + virtualisation**!"
    }
  },
  staff: [
    "**Speak in trade-offs + reversal triggers:** *'I'd start with SSE here because updates are one-way and it reuses HTTP/2 + auto-reconnects. If we later add collaborative typing or binary presence, I'd switch to WebSockets.'*",
    "**If you don't know a specific tool**, say so plainly and reason from requirements: *'I haven't used Yjs directly, but I need commutative conflict-free merges, offline buffering, and compact diffs — so a CRDT fits.'*",
    "**If the interviewer pushes back**, treat it as collaboration, **never** defensiveness: *'That's a great edge case — if mobile reconnects drop updates, sequence IDs catch the gap.'*",
    "**Protect the final 5 minutes** for **observability, rollout, and what you intentionally skipped** — that is the clearest Staff-level closing!"
  ],
  deeper: {
    titles: [
      "Reversal triggers: stating 'what would change my mind'",
      "Handling unfamiliar tools honestly by reasoning from requirements",
      "Collaborating calmly when an interviewer challenges a choice",
      "Closing with feature-flagged rollout & telemetry"
    ],
    next: ["feed", "design-autocomplete-e2e", "design-chat-app"]
  },
  practice: {
    title: "5-minute warm-up drill (do this before every mock!)",
    after: 1,
    points: [
      ["Pick any app (Slack, Notion, Airbnb)", "Set a 5-min timer: write 4 questions, 4 must-haves, 2 out-of-scope."],
      ["Name the 2 riskiest spots", "Ask: *'Where does this break first in production?'*"],
      ["Write 1 concrete API line", "E.g. `GET /items?cursor=x&limit=30 -> { items, nextCursor }`."]
    ]
  },
  senior: {
    layers: {
      title: "45-minute clock allocation",
      head: ["Window", "Focus", "Output on board"],
      rows: [
        ["`0–6 min`", "Clarify scope + NFRs + rough numbers", "3–4 Musts, 2–3 Out-of-scope, scale"],
        ["`6–18 min`", "Architecture + Data model + API", "1 clean diagram + concrete JSON shapes"],
        ["`18–33 min`", "**Deep dive (1–2 riskiest parts!)**", "Exact edge cases, races, invariants"],
        ["`33–42 min`", "Perf, A11y, Security, Errors/Offline", "Concrete budgets, ARIA roles, retry/fallback"],
        ["`42–45 min`", "Rollout, Metrics, Trade-offs", "Flags, p75 RUM, rollback, future switch"]
      ],
      note: "Announce this rough plan at minute 1 — interviewers love structured leadership!"
    },
    groups: [
      [
        "Non-obvious rubric signal",
        [
          ["Check in explicitly!", "Ask *'Should I go deeper on X or Y next?'* — avoids spending 20 minutes on the one box they already checked off."]
        ]
      ]
    ],
    measure: [
      "**Self-check:** could a listener summarize your **goal**, your **#1 risk**, your **recommended trade-off**, and your **launch metric** in 30 seconds?"
    ],
    code: {
      lang: "text",
      src: "Scope: Infinite feed (scroll, like, new-post pill; NO video/ads)\nNFR: Mobile 4G, LCP <= 2.5s, INP <= 200ms, WCAG AA\nAPI: GET /feed?cursor=abc&limit=20 -> { items, nextCursor }",
      see: "Clear scope, measurable NFRs, and cursor-based API written in 60 seconds!"
    },
    add: "Senior/Staff candidates **drive the clock**, ask **only design-changing questions**, ground choices in **rough numbers**, name the **riskiest failure mode themselves**, frame **options + reversal triggers**, and **always save time** for a11y, resilience, and rollout."
  },
  sources: [
    ["GreatFrontEnd: Frontend System Design (RADIO Framework)", "https://www.greatfrontend.com/system-design"],
    ["web.dev: Core Web Vitals", "https://web.dev/articles/vitals"],
    ["W3C WAI-ARIA Authoring Practices Guide (APG)", "https://www.w3.org/WAI/ARIA/apg/"]
  ],
  code: `// Template notes to sketch visibly in the first 10 minutes:
// 1. SCOPE
//    In:  scroll feed, optimistic like, "N new posts" pill
//    Out: posting composer, video streaming, ads
// 2. NFRs (concrete numbers!)
//    Scale: ~10k items/session, mobile 4G, LCP <= 2.5s, INP <= 200ms, WCAG AA
// 3. DATA MODEL (normalized!)
//    postsById: Record<string, Post>
//    feedIds: string[]
//    ui: { pendingLikes: Record<string, boolean>, unreadCount: number }
// 4. API CONTRACT
//    GET  /feed?cursor=<opaque>&limit=20 -> { items: Post[], nextCursor }
//    POST /posts/:id/like (Idempotency-Key: uuid) -> { id, likeCount, liked }
// 5. DEEP DIVES (ask interviewer to pick 1-2!)
//    [A] Scroll performance (virtualisation + image RAM)
//    [B] Optimistic like races & offline rollback`,
  walk: [
    "Writing **In / Out scope** visibly stops scope creep and reassures the interviewer you'll finish on time.",
    "Putting concrete numbers on **NFRs** (scale, mobile 4G, LCP/INP, WCAG AA) turns vague design into real engineering.",
    "Showing **normalized state + exact API shapes** (cursor pagination, `Idempotency-Key`) surfaces races and failure modes early.",
    "Listing **2 proposed deep dives** and asking *'sound good?'* turns the interview into a crisp peer collaboration!"
  ],
  blocks: {
    main: ["javascript", "10-minute whiteboard skeleton (RADIO template)"],
    intro: "Keep this 45-minute pacing card memorized so you never starve the ending:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "45-minute pacing guide",
        src: "00-06  Scope, users, NFRs & rough numbers\n06-18  Architecture diagram, Data model & API\n18-33  Deep dive (1-2 riskiest problems!)\n33-42  Performance, Accessibility, Security, Failure modes\n42-45  Rollout flags, RUM metrics, Rollback & summary",
        notes: [
          "If behind schedule, compress the middle — **never** skip errors, accessibility, or rollout!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "m", label: "Interview length (min)", min: 30, max: 60, step: 5, value: 45 }
    ],
    run: v => [
      ["Clarify & Scope", 15],
      ["Architecture & API", 25],
      ["Deep Dives (1–2 risks)", 33],
      ["Perf / A11y / Failure", 17],
      ["Rollout & Summary", 10]
    ].map(([n, p]) => `${n}: <b>${((v.m * p) / 100).toFixed(1)} min</b>`).join("<br>")
  },
  exercises: [
    [
      "Cut scope in 60 seconds",
      "Prompt: *'Design a chat app.'* Write 4 design-changing questions, 3 must-haves, and 3 explicit out-of-scope items.",
      "Users, scale, freshness, offline.",
      "Questions: 1:1 vs groups? Offline edits needed? Max messages/min? Retention/search? Must: send/receive, delivery state, history scroll. Out: voice/video calls, threads, bots."
    ],
    [
      "Frame a trade-off like a Staff engineer",
      "Compare Polling vs SSE vs WebSockets for a live order-status tracker in **3 sentences** (include what would change your mind!).",
      "Unidirectional vs bidirectional.",
      "*'I'd pick **SSE** because order updates flow one way (server → client), reuse HTTP/2, and auto-reconnect cleanly. Polling wastes bandwidth or lags; WebSockets add stateful infra we don't need yet. I'd switch to WebSockets if we later add live driver-to-customer chat.'*"
    ],
    [
      "Recover from not knowing a tool",
      "Interviewer asks: *'Would you use Yjs or Automerge here?'* — and you haven't used either. Best reply?",
      "Reason from invariants.",
      "Be honest: *'I haven't shipped either directly, so I'd evaluate them against our needs: commutative offline merges, bundle size, undo manager per user, and memory growth of tombstones.'*"
    ]
  ],
  myths: [
    ["There is one exact 'correct' diagram the interviewer grades against.", "No — they grade **problem framing, prioritization, trade-offs, and communication**!"],
    ["Asking clarifying questions wastes time or looks inexperienced.", "Designing the wrong system blindly fails far worse — sharp questions earn **high** marks."],
    ["Listing 12 tools/frameworks proves senior expertise.", "One tool justified by a concrete trade-off beats ten name-drops."],
    ["Never admit you haven't used a specific library.", "Bluffing gets caught instantly — state it plainly and **reason from requirements**!"],
    ["Accessibility, errors, and rollout can be skipped if deep dives ran long.", "Those exact sections separate **Senior/Staff** from mid-level demo builders — protect the last 8–10 minutes!"]
  ],
  mistakes: [
    "Jumping straight into drawing React components before clarifying scope & NFRs.",
    "Spending 30 minutes on easy boilerplate and skipping the hardest risk.",
    "Getting defensive instead of collaborative when an interviewer pushes back.",
    "Forgetting performance, accessibility, security, offline/errors, and rollout metrics."
  ],
  say: "I run a frontend design interview like a structured 45-minute collaboration. First I spend five to six minutes clarifying users, scale, latency, offline needs and explicit in/out scope — asking only questions whose answers change the design. Next I spend ten to twelve minutes sketching the high-level architecture, normalized data model and exact API contracts. Then I name the one or two riskiest problems myself, check in with the interviewer, and go genuinely deep there with edge cases and failure traces. I protect the final ten minutes for performance budgets, accessibility, security, failure modes, feature-flagged rollout and observability — framing every major decision as two options, a clear recommendation, and what would change my mind.",
  follow: [
    "If I ever run short on time, I compress the peripheral components and strictly protect failure modes, accessibility, and rollout — and if asked about a tool I haven't used, I stay honest and reason from the invariants it must satisfy.",
    ["What makes a clarifying question 'good'?", "Its answer **changes at least one architectural decision** (e.g. offline, scale, freshness, SEO, mobile budget)."],
    ["How do you choose where to go deep?", "Pick the **1–2 parts most likely to break in production** (races, ordering, sync, perf, a11y) and check in with the interviewer before diving."],
    ["How do you frame trade-offs convincingly?", "Name **two viable options**, recommend one tied to the product's requirements, and state **what would make you switch**."],
    ["What should always appear in your final 5 minutes?", "Rollout (feature flags/canaries), key RUM/error metrics, rollback plan, and what you intentionally left out."]
  ],
  check: [
    ["What should you do in the **first 5 minutes** before drawing any boxes?", "Clarify users, **In/Out scope**, NFRs (perf/offline/a11y), and rough scale numbers."],
    ["How many **deep dives** should you normally prioritize in a 45-minute slot?", "**1–2** of the riskiest parts (after checking in with the interviewer!)."]
  ],
  quiz: [
    ["What 5 letters summarize the classic frontend design interview structure (GreatFrontEnd)?", "**RADIO**: Requirements, Architecture, Data model, Interface (API), Optimizations/Deep dives."],
    ["What should you do if an interviewer asks about a library you haven't used?", "Say so honestly, then **reason from the requirements/invariants** it must satisfy."],
    ["Why write rough scale numbers (e.g. `3,000 msgs/min`) on the board?", "Lets you rule out bad approaches (like unbatched `setState` or no virtualisation) objectively."],
    ["Name 3 things to protect in the final 8–10 minutes.", "Performance budgets, accessibility, error/offline handling, security, rollout flags, or observability metrics."]
  ],
  keys: [
    "**RADIO pacing:** Clarify Scope/NFRs → Architecture/Data/API → **1–2 Deep Dives** → Perf/A11y/Errors/Rollout.",
    "Ask **decision-changing questions** and use **rough numbers** to eliminate weak options.",
    "Check in with the interviewer before diving deep; stay **collaborative** on pushback.",
    "Frame choices with **2 options + recommendation + 'what would change my mind'**."
  ],
  moreKeys: [
    "Protect the final 8–10 minutes — errors, a11y, and rollout separate Senior from demo!",
    "Never bluff unfamiliar tools; reason cleanly from constraints and invariants."
  ],
  rule: "Shape the problem before solving it, dive deep where the risk lives, and always finish with failure and rollout.",
  portal: {
    good: [
      "45-min flow: Scope/NFRs (6m) → Architecture/Data/API (12m) → 1–2 Deep Dives (15m) → Perf/A11y/Rollout (12m).",
      "Ask decision-changing questions, use rough numbers, check in often, frame trade-offs + reversal triggers."
    ],
    code: {
      lang: "text",
      tags: ["architecture", "communication", "system-design"],
      src: "00-06 Clarify In/Out + NFRs | 06-18 Diagram + Data + API\n18-33 Deep dive 1-2 risks  | 33-45 Perf, A11y, Errors, Rollout"
    }
  }
});
