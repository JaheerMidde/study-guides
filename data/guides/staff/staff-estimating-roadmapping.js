registerGuide("staff-estimating-roadmapping", {
  id: "staff-estimating-roadmapping",
  track: "staff",
  order: 5,
  level: "Hard",
  title: "Estimating, scoping and roadmapping ambiguous frontend projects",
  concepts: ["staff", "planning", "prioritization", "communication"],
  goal: "You will be able to **turn a vague 'build X in Q3' brief into a realistic, milestone-driven frontend roadmap** — using **time-boxed discovery spikes, ranges & confidence levels (NOT fake single dates!), explicit assumptions & risks, vertical thin-slice milestones, cutting scope cleanly (MVP vs Fast-Follow), and communicating slips *early***!",
  expects: "Classic Staff execution & planning question! Interviewers check that you **never pull one fake precision date (`'6.5 weeks'`) out of thin air**, **identify hidden frontend sinks (edge states, a11y, mobile, i18n, backend contract delays, QA/rollout!)**, **slice vertically into shippable milestones**, **use ranges + assumptions**, and **flag risks early with clear options**!",
  ask: [
    "How do you **estimate, scope, and roadmap** a large, **ambiguous frontend project**?",
    "Why do **frontend estimates** slip so often — what hidden work do devs forget?",
    "What do you do **mid-project** when you realize you're going to **miss the target date**?"
  ],
  words: [
    ["Cone of Uncertainty", "Early estimates are naturally wide (`4–10 weeks`) and **shrink** as discovery & prototypes answer unknowns!"],
    ["Discovery / Time-boxed Spike", "Short **1–3 day investigation** resolving the scariest technical unknown (e.g., PDF perf, legacy API, auth) *before* committing dates!"],
    ["Range + Confidence", "Giving **`6–9 weeks (medium confidence — pending API contract)`** instead of a fake crisp `'Oct 14'`!"],
    ["Vertical thin slice", "Shipping **1 complete working end-to-end journey** first (UI + API + error + telemetry) instead of 4 half-built horizontal layers!"],
    ["Hidden frontend work", "**Loading/empty/error states, responsive mobile, keyboard/a11y, i18n/RTL, analytics, flags, migrations, cross-browser QA, & rollout**!"],
    ["Cut scope, not quality", "When dates are fixed (**regulatory/launch event**), trim **V2 nice-to-haves** into a *Fast-Follow* — never ship broken a11y/security!"],
    ["Explicit assumptions", "Writing down what *must* be true (*'API ready by Wk 2; design frozen by Wk 1; zero IE/legacy work'*)."],
    ["Dependency mapping", "Surfacing **external blockers early** (backend endpoints, legal copy, design sign-off, partner sandbox)!"],
    ["Iron Triangle", "**Scope, Time, Capacity** — if Time & Capacity are fixed, **Scope MUST flex**!"],
    ["Walking skeleton", "Earliest deployed end-to-end shell proving routing, auth, build & deploy work together (de-risks surprises in Week 1!)."],
    ["No-surprise communication", "Flagging a slipping date **3 weeks early with 2–3 concrete options**, NOT on Friday before launch!"],
    ["Milestone exit criteria", "Measurable done checks per phase (*'M1: internal dogfood green; M2: 10% canary w/ LCP < 2.2s'*)!"]
  ],
  like: [
    "Planning a mountain hike in foggy weather — check the trail map first, pack checkpoints, and tell base camp early if a storm rolls in!",
    "Never promise the exact minute you'll reach the peak before checking if the bridge is washed out!",
    [
      ["Time-boxed spike", "Sending a scout **200 yards ahead** to check the scariest bridge before quoting arrival time!"],
      ["Range + assumptions", "Saying *'4–6 hours **assuming dry trail**'*, not *'4 hours 12 minutes!'*"],
      ["Vertical thin slice", "Building **one usable lane** all the way across instead of paving 5 lanes halfway!"]
    ]
  ],
  flow: [
    "**1. Clarify outcome & fixed constraint:** *Why are we building this? What's immovable (date, scope, or team)?*",
    "**2. Time-boxed spike (1–3 days):** kill the **top 2 scariest unknowns** (API shape, perf ceiling, migration seam)",
    "**3. Break into vertical milestones:** **M0** Walking skeleton → **M1** MVP thin slice → **M2** Hardening (errors, a11y, i18n, flags) → **M3** Canary + Fast-follow!",
    "**4. Estimate in ranges + buffer:** include **hidden FE work** + **explicit assumptions & dependencies** + **confidence level!**",
    "**5. Track & communicate early:** weekly RAG status (`Green/Yellow/Red`) — flag slips **weeks early with 2–3 scope/date options!**"
  ],
  who: ["Spike unknowns", "Ranges + assumptions", "Hidden FE work", "Vertical milestones", "Flag slips early"],
  read: "**Replace fake precision with ranges, assumptions, and thin vertical slices** — budget the **hidden 40% of frontend work**, and **flag risks early with options (never surprises)!**",
  explain: [
    "**Why do frontend estimates routinely blow up by 2×?** Engineers estimate *only the happy-path component* — forgetting the **hidden ~40% of real production work**: **loading/empty/error states, mobile breakpoints, keyboard & screen-reader a11y, i18n/RTL expansion, analytics events, feature flags, API contract integration delays, cross-browser Safari bugs, E2E tests, code review, and staged canary rollout**! Add **external dependencies** (backend API ready late, copy/legal still shifting) and `'2 weeks'` quietly becomes `'5 weeks'`!",
    "**How Staff engineers estimate ambiguity cleanly:** **(1)** Refuse to guess blind — ask for a **1–3 day time-boxed spike** to validate the scariest unknown first. **(2)** Communicate **ranges + confidence + explicit assumptions** (`'6–9 wks, medium confidence; assumes Design frozen Wk 1 & API schema frozen Wk 2'`). **(3)** Slice **vertically into shippable milestones** (`Walking Skeleton → MVP Core Flow → Edge/A11y/Rollout → V2 Fast-Follow`) so *something real* hits staging in Week 2!",
    "**When scope collides with a real deadline** (remember the **Iron Triangle**!), negotiate transparently: **cut V2 scope cleanly — never cut security, basic a11y, or error handling.** And the moment an assumption breaks mid-project, **flag it immediately (weeks early!) with 2–3 concrete options**: *(A) Cut X & Y to hit the date, (B) Slip 2 weeks to keep full scope, or (C) Add a targeted contractor/engineer (noting Brooks's Law limits!)*. Execs forgive early honest trade-offs — **they never forgive Friday-morning surprises!**"
  ],
  steps: [
    [
      "Clarify the **goal & immovable constraint** first",
      "Ask PM: *'What outcome defines success, and is this date immovable (event/legal) or flexible?'* Separate **Must-have V1** vs **Nice-to-have V2**.",
      "Unlocks smart scoping trade-offs immediately before estimating a single ticket."
    ],
    [
      "De-risk unknowns with a **1–3 day time-boxed spike**",
      "Prototype the scariest piece (e.g. legacy integration, 10k-row perf, third-party SDK) — write down findings & revised confidence.",
      "Shrinks the **Cone of Uncertainty** dramatically for tiny upfront cost!"
    ],
    [
      "Include the **hidden ~40% of real frontend work**",
      "Explicitly list: **error/empty/loading states, mobile CSS, a11y/keyboard, i18n, telemetry, feature flags, API mocks/integration, tests, QA & canary rollout**.",
      "Eliminates the #1 reason frontend projects mysteriously double in length!"
    ],
    [
      "Roadmap in **vertical, shippable milestones**",
      "**M0:** Walking skeleton (auth+route+deploy) → **M1:** Core MVP happy+error path → **M2:** Polish/a11y/perf/tests → **M3:** Canary (`5% → 100%`) + V2 list.",
      "De-risks integration early and lets stakeholders test real progress every 1–2 weeks."
    ],
    [
      "Give **ranges + confidence + explicit assumptions**",
      "Say *`'6–9 wks (Medium confidence). Assumptions: API frozen Wk 2, Design frozen Wk 1, 2 full-time FE devs (not split 5 ways).'`*",
      "Honest **decision-ready estimates** — stakeholders see exact levers affecting the date!"
    ],
    [
      "Communicate **slips early with concrete options**",
      "Update status concisely (`Green/Yellow/Red`). If an assumption breaks, escalate *immediately* with **Option A (cut scope), Option B (move date), Option C (staged launch)**.",
      "Zero surprise misses builds lasting executive trust."
    ]
  ],
  detail: {
    gives: "Credible roadmaps stakeholders trust, early de-risking of hidden blockers, and calm scope trade-offs when things shift.",
    not: "An estimate is a **range based on current facts**, **NOT** a blood oath! Update it transparently as unknowns resolve."
  },
  tables: [
    {
      at: 3,
      title: "The hidden ~40% of frontend effort people forget",
      head: ["Often estimated (60%)", "**Often forgotten (~40%!)**"],
      rows: [
        ["Happy-path desktop UI", "Loading, empty, partial, **`401`/`500`/offline states**"],
        ["Basic click flow", "**Keyboard nav, focus traps, ARIA, mobile Safari**"],
        ["Mocked JSON works", "**API contract drift, auth edge cases, retries**"],
        ["Feature merges", "**Feature flags, telemetry, E2E tests, canary rollout**"],
        ["English copy", "**Long German/French labels, RTL, dates/currency**"]
      ],
      note: "Always budget **integration + rollout + on-call/bug-bash buffer (~20%)** explicitly!"
    }
  ],
  more: {
    5: {
      how: "Compute a simple **3-point (PERT) estimate range** instead of guessing a single optimistic number!",
      lang: "js",
      code: "function pert(opt, likely, pess) {\n  const expected = (opt + 4 * likely + pess) / 6;\n  const sd = (pess - opt) / 6;\n  return { low: Math.round(expected - sd), expected: Number(expected.toFixed(1)), high: Math.round(expected + sd) };\n}\n// Optimistic 4 wks, likely 6 wks, pessimistic 12 wks:\nconsole.log(pert(4, 6, 12));",
      out: "{ low: 5, expected: 6.7, high: 8 }",
      see: "One tiny sanity formula exposes **asymmetric tail risk** (`pessimistic = 12 wks`) so you quote **`6–8 weeks`**, not `'4'`!",
      trade: "Still pair the range with **explicit assumptions & dependencies**!"
    }
  },
  staff: [
    "**Don't forget developer focus factor!** 1 'sprint week' is rarely 40 hours of pure coding — account for **meetings, code reviews, on-call, and context switching** (~60–70% effective capacity)!",
    "**Don't use 'adding devs late' as your first rescue lever (Brooks's Law)!** Onboarding 3 new devs 2 weeks before launch usually makes a late project **later** — **cut V2 scope cleanly instead**!",
    "**Protect the last mile:** always plan **1 week for bug bash, cross-browser Safari/mobile testing, a11y spot-check, telemetry verify, and canary ramp**!",
    "**Write down what you *cut* (`V2 Fast-Follow`):** stakeholders feel way calmer agreeing to drop Feature C when they see it cleanly tracked right behind launch!"
  ],
  deeper: {
    titles: [
      "**Cone of Uncertainty** & 1–3 day **time-boxed discovery spikes**",
      "Accounting for the **hidden ~40% of real frontend work**",
      "**Vertical thin-slice milestones** (`Walking Skeleton → MVP → Canary`)",
      "Flagging slips **weeks early** with **2–3 concrete options**"
    ],
    next: ["staff-rfc-design-doc", "staff-tech-debt-business", "migration"]
  },
  practice: {
    title: "Staff estimation playbook",
    after: 1,
    points: [
      ["De-risk & range", "Run a **1–3 day spike**; give **range + confidence + assumptions** (never fake precision!)."],
      ["Count the real work", "Add **error states, mobile, a11y, i18n, flags, QA, rollout & ~65% focus factor**."],
      ["Slice & flag early", "**Vertical milestones**; when assumptions break, flag **early with A/B/C options**!"]
    ]
  },
  senior: {
    layers: {
      title: "Roadmap milestone structure",
      head: ["Milestone", "Ships what", "De-risks"],
      rows: [
        ["**M0: Walking Skeleton**", "Route + auth + flag + empty API deployed", "Build/CI/auth/deploy unknowns"],
        ["**M1: Core MVP Slice**", "1 complete E2E flow (happy + error)", "Real API contract & UX flow"],
        ["**M2: Hardening**", "Mobile, a11y, i18n, telemetry, E2E", "Prod quality & hidden 40%"],
        ["**M3: Canary & Follow-up**", "`5% → 100%` + V2 Fast-Follow list", "Real traffic safety & scope control"]
      ],
      note: "When **Time + Capacity are fixed**, flex **Scope** — never security, basic a11y, or error handling!"
    },
    groups: [
      [
        "Non-obvious planning trap",
        [
          ["Optimistic 100% coding hours", "Assuming 5 devs × 40h = 200 coding hrs/wk ignores **PR review, meetings, on-call & PTO** — plan around **~60–70% effective focus**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** milestone hit rate, **assumption breakage alerts**, canary readiness, and post-launch defect count (proving quality wasn't cut!)."
    ],
    code: {
      lang: "text",
      src: "Early slip alert template (3+ weeks out!):\n  Status: YELLOW — Backend schema shifted (+1.5 wks).\n  Opt A:  Cut CSV export to Fast-Follow -> STILL hit Oct 15!\n  Opt B:  Keep full scope -> New date Oct 29.\n  Rec:    Option A (low customer impact at launch).",
      see: "Calm, honest, **decision-ready** communication!"
    },
    add: "Senior engineers **refuse fake single dates**, use **1–3 day spikes + PERT/ranges + assumptions**, explicitly budget the **hidden ~40% of FE work + ~65% focus factor**, slice into **vertical milestones (`Walking Skeleton → MVP → Canary`)**, apply **Brooks's Law**, and **flag slips early with concrete options**."
  },
  sources: [
    ["Steve McConnell: Software Estimation & Cone of Uncertainty", "https://www.construx.com/books/software-estimation/"],
    ["Fred Brooks: The Mythical Man-Month (Brooks's Law)", "https://en.wikipedia.org/wiki/Brooks%27s_law"]
  ],
  code: `// Reality-check estimator: adds hidden FE work + team focus factor!
function realisticWeeks({ happyPathDevDays, hiddenPct = 0.4, focusFactor = 0.65, devs = 2 }) {
  const totalEngDays = happyPathDevDays * (1 + hiddenPct);
  const calendarWeeks = totalEngDays / (devs * 5 * focusFactor);
  return {
    lowWks: Number((calendarWeeks * 0.9).toFixed(1)),
    highWks: Number((calendarWeeks * 1.3).toFixed(1)),
    totalEngDays: Math.ceil(totalEngDays),
  };
}

console.log(realisticWeeks({ happyPathDevDays: 20, devs: 2 }));`,
  walk: [
    "Shows how **20 'happy-path' dev-days** across **2 devs** is **NOT `2 weeks`** — once you include hidden states, a11y, QA, rollout & real **65% focus factor**, it's honestly **`3.9–5.6 weeks`**!",
    "Write every assumption right next to the range (`hiddenPct`, `focusFactor`, API freeze date).",
    "Re-estimate calmly after completing **M0 (Walking Skeleton)** and **M1** as uncertainty collapses.",
    "Always ship the **MVP core slice** cleanly first and keep **V2 Fast-Follow** clearly documented!"
  ],
  blocks: {
    main: ["js", "Realistic frontend range estimator"],
    intro: "Compare the **exact Iron Triangle trade-off** when a launch date is fixed:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "When a launch date is immovable (Iron Triangle)",
        src: "Fixed:    Date + Team Size\nFlex:     V2 Scope (move nice-to-haves cleanly to Fast-Follow!)\nNEVER cut: Auth/Security, Core Error Handling, Basic A11y, Rollback Flag!",
        notes: [
          "Cutting **quality** silently creates 3× more post-launch firefighting and misses the next quarter too!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "happy", label: "Happy-path dev days", min: 5, max: 60, step: 5, value: 20 },
      { id: "devs", label: "Full-time FE devs", min: 1, max: 5, value: 2 },
      { id: "uncert", label: "Ambiguity (0=clear, 1=high/new API)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const hidden = v.uncert ? 0.5 : 0.35;
      const wks = (v.happy * (1 + hidden)) / (v.devs * 5 * 0.65);
      const lo = (wks * 0.9).toFixed(1), hi = (wks * (v.uncert ? 1.45 : 1.25)).toFixed(1);
      return `Realistic range: <b style='color:#4ade80'>${lo}–${hi} weeks</b> (${v.uncert ? "Low/Med confidence → run 1–3d spike FIRST!" : "High confidence w/ explicit assumptions"})!`;
    }
  },
  exercises: [
    [
      "PM says *'This looks like 2 weeks of React UI, right?'* — name **4 real frontend items** commonly forgotten in that guess.",
      "Think beyond desktop happy path.",
      "Hidden ~40%.",
      "**Loading/empty/error/offline states**, **mobile responsive + Safari QA**, **keyboard/ARIA a11y**, **i18n/RTL expansion**, **feature flags/telemetry/E2E**, and **canary rollout**!"
    ],
    [
      "You're 4 weeks out from launch and realize the backend API is 2 weeks late. What do you do **today**?",
      "Keep quiet and hope to catch up?",
      "Flag early w/ options!",
      "**Escalate *today*** (never Friday before launch!) with **Option A (cut V2 scope to hit date)**, **Option B (shift date 2 wks)**, or **mock contract to unblock UI**."
    ],
    [
      "Why does adding **3 new engineers 2 weeks before a deadline** usually make it **later**?",
      "Recall classic software law.",
      "Brooks's Law.",
      "**Brooks's Law!** Onboarding, context sharing, PR reviews, and merge conflicts consume the existing team's focus right when they need it most."
    ]
  ],
  myths: [
    ["Good senior engineers commit to a single exact launch date on day one.", "False — **ranges + confidence + explicit assumptions** reflect real uncertainty honestly!"],
    ["2 devs × 5 days = 10 pure coding days every week.", "False — meetings, PR reviews, on-call & PTO yield **~60–70% effective focus**."],
    ["Build all UI first, wire APIs in the last week.", "False — late integration explosions! Ship a **vertical Walking Skeleton** in Week 1."],
    ["Cut accessibility, tests, and error states to hit an aggressive deadline.", "False — cut **V2 scope** cleanly instead of shipping broken fragile software!"],
    ["Adding more devs right before launch rescues a slipping project.", "False — **Brooks's Law** usually slows the team even further!"]
  ],
  mistakes: [
    "Skipping a 1–3 day discovery spike on the scariest unknown.",
    "Hiding slipping assumptions until the final week.",
    "Omitting explicit dependencies (backend schema, design freeze, legal copy).",
    "Forgetting canary rollout + post-launch bug-bash buffer."
  ],
  say: "When estimating and roadmapping an ambiguous frontend project, I refuse to invent a fake single precision date on day one. First I clarify the business outcome and which constraint is fixed — date, scope, or team — and run a short 1-to-3-day time-boxed spike to de-risk the scariest unknowns like API contracts, performance limits, or legacy seams. Next I break the work into vertical shippable milestones — a walking skeleton in week one, then the core MVP slice, then hardening, then canary rollout — never waiting until the last week to integrate APIs. My estimates explicitly include the hidden roughly 40 percent of frontend work people forget — error and empty states, mobile Safari, accessibility, i18n, feature flags, telemetry, tests, and rollout — adjusted for a realistic 60 to 70 percent team focus factor, expressed as a range with confidence level and written assumptions. If an assumption breaks mid-project, I flag it weeks early with concrete options — typically cutting V2 scope to Fast-Follow rather than sacrificing security, accessibility, or error handling, and respecting Brooks's Law.",
  follow: [
    "And whenever we trim scope to hit a fixed launch date, I document the deferred V2 Fast-Follow items cleanly right beside the milestone plan so stakeholders feel confident nothing valuable vanished.",
    ["Why ship a **Walking Skeleton** in Week 1?", "Proves routing, auth, build, CI, feature flags, and API connectivity end-to-end early — eliminating nasty last-week integration surprises!"],
    ["What is the **Cone of Uncertainty**?", "Early estimates naturally have wide variance (e.g. `2×`), shrinking steadily as discovery spikes and working slices retire unknowns."],
    ["What should you **cut** vs **never cut** on a fixed deadline?", "**Cut:** V2 convenience features, fancy animations, exports. **Never cut:** security, core error handling, basic a11y, rollback flag!"],
    ["What goes in a **good weekly status update**?", "1-line **`Green/Yellow/Red`**, completed milestone, active blocker/assumption risk, and next week's checkpoint — concise enough that execs actually read it!"]
  ],
  check: [
    ["Should an early estimate on an ambiguous project be a **single exact date** or a **range + confidence + assumptions**?", "A **range + confidence level + explicit written assumptions**!"],
    ["What should you do when you discover **3 weeks early** that a project is slipping?", "Flag it **immediately** with **2–3 concrete options** (cut V2 scope, move date, stage launch) — **never** wait until launch week!"]
  ],
  quiz: [
    ["What's the purpose of a **1–3 day discovery spike**?", "De-risk the **scariest technical unknown** cheaply *before* locking roadmap dates!"],
    ["Roughly what **effective coding focus factor** accounts for reviews, meetings & on-call?", "**~60–70%** (NOT 100% of 40 hrs!)."],
    ["Name **3 items** inside the **hidden ~40% of frontend effort**.", "**Error/empty/loading states**, **a11y/keyboard**, **mobile/Safari QA**, **i18n**, **flags/telemetry**, **rollout**!"],
    ["Why does **vertical slicing** beat horizontal ('UI now, API later')?", "Surfaces **integration, contract, and auth surprises early** and delivers testable value sooner!"]
  ],
  keys: [
    "**Spike + Range:** 1–3d spike on top unknowns; give **range + confidence + assumptions** (never fake precision!).",
    "**Count the real work:** add **hidden ~40% FE effort** + **~65% focus factor** + **1-wk rollout/QA buffer**.",
    "**Vertical milestones:** Walking Skeleton → Core MVP → Hardening → Canary + **V2 Fast-Follow**.",
    "**Flag early w/ options:** cut **V2 scope** (never security/a11y/errors!); respect **Brooks's Law**!"
  ],
  moreKeys: [
    "Track assumptions explicitly (`API frozen Wk 2`, `Design frozen Wk 1`).",
    "Use 3-point **PERT** `(O + 4M + P) / 6` to catch tail risk!"
  ],
  rule: "Estimate in honest ranges, slice vertically, budget the hidden forty percent, and never deliver a surprise miss.",
  portal: {
    good: [
      "1–3d **discovery spike** → **range + confidence + assumptions** (include **hidden ~40% FE work** + **~65% focus factor**!).",
      "Slice into **vertical milestones** (Walking Skeleton → MVP → Canary); **flag slips weeks early** w/ scope-vs-date options!"
    ],
    code: {
      lang: "js",
      tags: ["staff", "planning", "communication"],
      src: "const expected = (opt + 4 * likely + pess) / 6; // PERT range!"
    }
  }
});
