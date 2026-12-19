registerGuide("staff-rfc-design-doc", {
  id: "staff-rfc-design-doc",
  track: "staff",
  order: 1,
  level: "Medium",
  title: "Write an RFC or design doc that gets approved",
  concepts: ["staff", "communication", "architecture"],
  goal: "You will be able to write a **crisp 2–4 page RFC / design doc that earns fast alignment** — starting with **Context + Goals/Non-Goals**, comparing **2–3 real options with trade-offs** (including 'do nothing'!), calling out **risks/rollout/rollback/metrics**, and **pre-socializing disagreements before the review meeting**!",
  expects: "Classic Staff/Lead communication question! Interviewers check if you **don't write a 20-page novel**, **actually include 'Non-Goals' and 'Alternatives Considered'**, **pre-wire stakeholders 1:1 before group review**, and **close with explicit decision owner + timeline**!",
  ask: [
    "How do you write an **RFC or technical design doc** that actually gets approved quickly?",
    "What sections are **most important** — and what makes RFCs fail or stall?",
    "How do you handle **loud disagreements** during design review?"
  ],
  words: [
    ["RFC (Request for Comments)", "Short collaborative doc proposing a meaningful change **before writing production code** so risks surface cheaply."],
    ["Context & Problem", "Why **now**? Concrete user/business/eng pain with **real numbers** (not 'code feels messy')."],
    ["Goals & Non-Goals", "**Goals** = measurable success criteria. **Non-Goals** = explicitly **out of scope** (prevents endless scope creep!)."],
    ["Alternatives considered", "2–3 genuine options (including **'do nothing / simplest option'**) with honest pros/cons — proves you didn't jump to your favorite!"],
    ["One-way vs Two-way door", "**Two-way doors** (reversible!) need fast bias-for-action; **one-way doors** (public APIs, data migrations) earn deep RFC rigor!"],
    ["Pre-socializing (pre-wiring)", "Sharing drafts **1:1 with key skeptics & owners** *before* the group meeting so there are **zero surprise ambush arguments**!"],
    ["Rollout & Rollback plan", "Feature flags, canary %, observability dashboards, and exact **how we undo this in < 5 min** if wrong."],
    ["Open questions", "Explicitly listing unknowns with an **owner + deadline** instead of pretending every answer is solved."],
    ["Decision log (ADR)", "Short permanent record of *what was decided, by whom, and why* (saves future hires from re-litigating it!)."],
    ["Time-boxed review", "Clear comment deadline (e.g., *'Feedback by Thursday 5 PM; default decision = Option B'*)."],
    ["Disagree and commit", "Once trade-offs are heard and the owner decides, the team aligns fully — no passive-aggressive stalling."],
    ["Design-by-committee trap", "Trying to satisfy every edge comment until the architecture bloats into an unshippable compromise."]
  ],
  like: [
    "Sharing a clean 2-page house blueprint with neighbors before pouring concrete",
    "Fixing a doorway on paper costs 1 minute; jackhammering concrete costs a month!",
    [
      ["Goals / Non-Goals", "Drawing the **property fence line** clearly so nobody asks to add a swimming pool halfway through."],
      ["Alternatives considered", "Showing **why a wooden deck beats concrete** here — not just pitching the deck you like."],
      ["Pre-wiring 1:1", "Talking to the **grumpy neighbor first** over coffee instead of arguing loudly at the town hall!"]
    ]
  ],
  flow: [
    "**1. Gate:** Is this a **high-cost / cross-team / one-way door**? (Small reversible PRs don't need an RFC!)",
    "**2. Write tight (2–4 pages):** TL;DR → **Problem + Metrics** → **Goals / Non-Goals** → **2–3 Options + Recommendation** → **Risks, Rollout & Rollback**",
    "**3. Pre-wire key stakeholders 1:1** (security, backend, design, skeptics!) — fold feedback in *before* wide broadcast!",
    "**4. Time-boxed async review + short meeting** *only* for unresolved trade-offs (capture **Decision + Owner + Date**!)",
    "**5. Archive as ADR** & update briefly if reality diverges during build!"
  ],
  who: ["2–4 pages max", "Goals / Non-Goals", "Real alternatives", "Pre-wire 1:1s", "Decision + deadline"],
  read: "**Keep RFCs short, honest about trade-offs, explicitly scoped with Non-Goals, pre-wired with skeptics before review, and closed with a clear decision owner and date!**",
  explain: [
    "Most RFCs fail for **three boring reasons**: **(1)** they are 18-page walls of text nobody reads, **(2)** they pitch only **one foregone conclusion** (inviting defensive pushback!), or **(3)** the author drops the doc cold into a 40-person Slack channel (**ambush town hall!**). A great RFC fits on **2–4 crisp pages**, opens with a **5-line TL;DR**, quantifies the **problem**, and writes explicit **Non-Goals** so scope stays laser-focused.",
    "The secret credibility booster is **Alternatives Considered** — genuinely steelman **2–3 options** (always including **'do nothing' or the simplest incremental option**) in a crisp comparison table with cost, risk, migration effort, and reversibility. Pair it with **Risks, Security/A11y/Perf impacts, Rollout/Rollback, and Success Metrics**.",
    "**How it actually gets approved fast:** **pre-wire**! Talk 1:1 to the 3–4 people who could block it (security, infra, staff peer, PM) *while it's still a rough draft*. Resolve big objections privately, then share broadly with a **time-boxed comment window** and a **named Decision Maker**. End by recording the final **Decision Log / ADR** so the team stops re-debating the same choice 6 months later!"
  ],
  steps: [
    [
      "Confirm an **RFC is even needed**",
      "Use RFCs for **cross-team contracts, architecture shifts, or one-way doors**. Skip them for reversible 2-day PRs!",
      "Over-using RFCs creates bureaucracy and teaches teams to ignore them."
    ],
    [
      "Lead with **TL;DR + Problem + Metrics + Non-Goals**",
      "State *why now* in 3 numbers (e.g., LCP `4.2s`, 3 incidents/quarter) and explicitly list **3–4 Non-Goals**.",
      "Execs/peers understand the bet in **60 seconds** — Non-Goals kill scope creep early."
    ],
    [
      "Steelman **2–3 real options** (including simplest/do-nothing)",
      "Compare Effort, Risk, Maintenance, Perf, and Reversibility in a tight table — then **make a clear Recommendation** (never stay wishy-washy!).",
      "Proves rigor and invites reviewers to challenge *trade-offs*, not guess your motives."
    ],
    [
      "Write **Operational readiness**: Rollout, Rollback, Security, A11y",
      "Feature flags, canary %, observability dashboard, rollback time (`< 5 min`), failure modes, and cost.",
      "This is the #1 section reviewers hunt for before trusting a big change in production!"
    ],
    [
      "**Pre-wire key stakeholders 1:1** before wide share",
      "Ask skeptics early: *'What would break this in your area?'* Address concerns directly in the doc *before* announcing it publicly.",
      "Turns tense review meetings into calm 15-minute confirmations!"
    ],
    [
      "Set a **deadline, decision owner, & archive as ADR**",
      "Give e.g. 3–5 business days for async comments, meet **only** on unresolved items, log the final **Decision + Rationale** permanently.",
      "Prevents endless bike-shedding and preserves institutional memory for future engineers."
    ]
  ],
  detail: {
    gives: "Fast cross-team alignment, fewer expensive late-stage surprises, and a permanent decision record.",
    not: "An RFC does **NOT** require 100% unanimous consensus — it requires **every perspective heard** and **one accountable decision**!"
  },
  tables: [
    {
      at: 3,
      title: "Anatomy of a high-approval 3-page RFC",
      head: ["Section", "Length", "Why reviewers care"],
      rows: [
        ["**TL;DR + Status + Owner**", "5 lines", "Decision & deadline clear in 15 seconds"],
        ["**Problem & Metrics**", "1 paragraph", "Proves *why now* (not resume-driven dev)"],
        ["**Goals & Non-Goals**", "6–8 bullets", "Prevents endless scope creep"],
        ["**Options + Trade-off Table**", "1 page", "Shows honest alternatives & recommendation"],
        ["**Risks, Rollout & Rollback**", "½ page", "Proves production safety"],
        ["**Open Questions + Decision**", "¼ page", "Moves from debate straight to shipping!"]
      ],
      note: "Put **diagrams / sequence flows** near the top — one clean picture beats 6 paragraphs of prose!"
    }
  ],
  more: {
    2: {
      how: "Compare a **vague problem statement** vs an **approvable data-backed opening**:",
      lang: "js",
      code: "const scoreOpening = s => ({\n  hasMetric: /\\d+/.test(s),\n  hasImpact: /LCP|incident|hour|hrs|revenue|cost/i.test(s),\n});\nconsole.log('weak:', scoreOpening('Our build setup feels outdated and we should switch tools.'));\nconsole.log('strong:', scoreOpening('CI builds hit 22 min (3 hrs/dev/wk wasted); remote cache cuts to 4 min.'));",
      out: "weak: { hasMetric: false, hasImpact: false }\nstrong: { hasMetric: true, hasImpact: true }",
      see: "One concrete metric (**`22 min → 4 min`**) gets approved **10× faster** than *'feels outdated'*!",
      trade: "When you don't have a number yet, spend **2 hours measuring** before writing the RFC."
    }
  },
  staff: [
    "**Don't call a 1-hour meeting just to read the doc aloud!** Send 48 h early, require **async pre-read**, and spend meeting time **strictly on the 2–3 unresolved disagreements**!",
    "**Distinguish blocking vs non-blocking comments:** tag comments **`[blocking]`** vs **`[nit]`** / **`[question]`** so threads resolve fast instead of stalling over wording.",
    "**Never hijack an RFC for 'resume-driven development':** always prove why the **simplest/existing option falls short** first!",
    "**Use RFCs as mentoring:** invite a mid-level/senior peer to co-author or review the Options table — spreads architectural thinking across the team."
  ],
  deeper: {
    titles: [
      "One-way vs Two-way doors (when to skip an RFC!)",
      "**Pre-wiring skeptics 1:1** to avoid town-hall ambushes",
      "Writing honest **Non-Goals** & **'Do Nothing' alternatives**",
      "Moving from **debate → Decision Owner → ADR archive**"
    ],
    next: ["staff-tech-debt-business", "staff-influence-without-authority", "migration"]
  },
  practice: {
    title: "3 rules for fast approvals",
    after: 1,
    points: [
      ["Quantify & scope", "Lead with **metrics + Non-Goals**; cap at **2–4 crisp pages**."],
      ["Steelman options", "Compare **2–3 alternatives** (incl. *do nothing*) + honest risks/rollback."],
      ["Pre-wire & close", "1:1 with skeptics *first*, set a **review deadline + Decision Owner**!"]
    ]
  },
  senior: {
    layers: {
      title: "Why RFCs stall vs ship",
      head: ["Failure mode", "Root cause", "Fix"],
      rows: [
        ["Nobody reads it", "18-page prose wall", "**2–4 pages** + 5-line TL;DR + diagram"],
        ["Defensive pushback", "Only 1 option pitched", "Steelman **2–3 options** (+ do nothing)"],
        ["Scope explodes", "Missing **Non-Goals**", "List explicit out-of-scope items"],
        ["Meeting erupts", "Cold broadcast drop", "**Pre-wire skeptics 1:1** first!"],
        ["Endless limbo", "No owner or deadline", "Time-box + named **Decision Maker**"]
      ],
      note: "Keep the **final Decision Log (ADR)** immutable — write a *new* RFC to supersede it later!"
    },
    groups: [
      [
        "Non-obvious review tip",
        [
          ["Prefix comments **`[blocking]`** vs **`[nit]`**", "Prevents minor naming nits from stalling an architectural decision for 2 extra weeks!"]
        ]
      ]
    ],
    measure: [
      "**Track:** median RFC review-to-decision time (target **`< 5 business days`**), rollout vs planned rollback readiness, and post-launch surprises missed by the doc."
    ],
    code: {
      lang: "markdown",
      src: "# RFC: Checkout API Client Retry Layer\n**Owner:** Ada | **Decider:** Payments TL | **Due:** Thu 17:00\n## TL;DR\n## Problem (w/ metrics) | ## Goals / Non-Goals\n## Options (incl. Do Nothing) | ## Rollout & Rollback | ## Open Questions",
      see: "One tight skeleton any stakeholder can scan & approve in **5 minutes**!"
    },
    add: "Senior engineers **skip RFCs for reversible two-way doors**, keep docs **2–4 pages with TL;DR + metrics + Non-Goals**, **steelman 2–3 real options incl. do-nothing**, **pre-wire skeptics 1:1**, **time-box async review with a Decision Owner**, include **Rollout/Rollback**, and archive as an **ADR**."
  },
  sources: [
    ["Pragmatic Engineer: Software Architecture Documents & RFCs", "https://blog.pragmaticengineer.com/software-architecture-is-overrated/"],
    ["Google Engineering Practices: Design Docs (Malte Ubl)", "https://www.industrialempathy.com/posts/design-docs-at-google/"]
  ],
  code: `// Simple RFC readiness checklist (quick self-review before sharing widely!)
function auditRfc(doc) {
  const checks = [
    ["Has concrete metrics", doc.hasMetrics],
    ["Lists explicit Non-Goals", doc.hasNonGoals],
    ["Compares 2+ options (incl. do-nothing)", doc.optionsCount >= 2],
    ["Includes rollout & rollback plan", doc.hasRollback],
    ["Pre-wired with key skeptics 1:1", doc.preWired],
    ["Has review deadline + decision owner", doc.hasDeadlineAndOwner],
  ];
  return checks.filter(([, ok]) => !ok).map(([msg]) => "MISSING: " + msg);
}

console.log(auditRfc({
  hasMetrics: true, hasNonGoals: true, optionsCount: 3,
  hasRollback: false, preWired: false, hasDeadlineAndOwner: true,
}));`,
  walk: [
    "Run this 6-point check *before* posting any RFC to a wide team channel.",
    "Notice the **two biggest blind spots** flagged: **`hasRollback`** and **`preWired`**!",
    "Keep docs **2–4 pages** — concise thinking beats exhaustive boilerplate.",
    "After approval, record the outcome in a lightweight **ADR** so future engineers know *why*!"
  ],
  blocks: {
    main: ["js", "6-point RFC pre-flight self-audit"],
    intro: "Compare the **exact comment-triage labels** that keep async RFC reviews moving:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Fast async RFC review etiquette",
        src: "[blocking]  Must resolve before approval (correctness, security, cost)\n[question]  Clarification needed — does not reject the direction\n[nit]       Optional suggestion — author decides, never stalls approval",
        notes: [
          "Meeting rule: spend live time **only on unresolved `[blocking]` threads**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pages", label: "Doc length (pages)", min: 1, max: 15, value: 3 },
      { id: "prewired", label: "Pre-wired skeptics 1:1? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "options", label: "Options compared (incl. do-nothing)", min: 1, max: 4, value: 3 }
    ],
    run: v => {
      if (v.pages > 6) return `<b style='color:#fbbf24'>TOO LONG (${v.pages} pages):</b> Trim prose to 2–4 pages + TL;DR — link deep appendices separately!`;
      if (v.options < 2) return "<b style='color:#f87171'>PITCHES 1 FOREGONE CONCLUSION:</b> Add at least 2 real alternatives (incl. 'do nothing')!";
      return v.prewired
        ? `<b style='color:#4ade80'>FAST APPROVAL LIKELY!</b> Crisp ${v.pages}-page doc, ${v.options} options, pre-wired skeptics — ready for async review!`
        : "<b style='color:#fbbf24'>AMBUSH RISK:</b> Talk 1:1 with the 2–3 toughest skeptics BEFORE dropping in a big group channel!";
    }
  },
  exercises: [
    [
      "Why are **Non-Goals** one of the highest-value sections in any RFC?",
      "What happens during review without them?",
      "Scope creep.",
      "Reviewers ask *'Does this also solve X, Y, and Z?'* — explicit **Non-Goals** protect the timeline and keep debates laser-focused!"
    ],
    [
      "Your RFC drops cold into `#engineering` (60 devs) and erupts into a 90-comment war. What step did you skip?",
      "Who should have read the draft *first*?",
      "Pre-wiring.",
      "**Pre-wiring 1:1** with key stakeholders & skeptics! Resolve big objections privately *before* wide async review."
    ],
    [
      "Should you include **'Do Nothing'** inside *Alternatives Considered*?",
      "What does comparing against baseline prove?",
      "Justifies the cost.",
      "**Yes!** Proves the real cost of the status quo outweighs the migration effort and risk — kills 'resume-driven dev' accusations!"
    ]
  ],
  myths: [
    ["A longer 20-page RFC is more thorough and impressive.", "False — nobody reads it! **2–4 crisp pages** + TL;DR + linked appendix wins."],
    ["Wait until the doc is 100% polished before showing anyone.", "False — **pre-wire rough drafts 1:1** early while changing direction is still cheap!"],
    ["RFCs need 100% unanimous agreement before moving forward.", "False — needs **every voice heard** and **one accountable Decision Maker** + deadline."],
    ["Write an RFC for every small 2-day refactor.", "False — save RFCs for **cross-team or irreversible (one-way door)** decisions!"],
    ["Delete or forget the RFC right after launch.", "False — archive as a short **ADR** so future engineers don't re-litigate it!"]
  ],
  mistakes: [
    "No concrete metrics explaining *why now*.",
    "Pitching only 1 favorite option with zero real alternatives.",
    "Skipping rollout, feature-flag, and rollback details.",
    "Leaving review open-ended with no deadline or decision owner."
  ],
  say: "First, I only write an RFC for cross-team changes or hard-to-reverse one-way doors — small reversible PRs should just ship. I keep the doc tight at two to four pages with a five-line TL;DR, opening with concrete problem metrics explaining why now, plus explicit Goals and Non-Goals to stop scope creep. The heart of the doc is Alternatives Considered — honestly comparing two or three real options, including doing nothing or the simplest incremental path, before recommending one clearly — followed by production readiness: risks, security, accessibility, rollout flags, observability, and rollback. To get fast approval instead of a town-hall ambush, I pre-wire the draft 1:1 with key skeptics first, then share broadly for a time-boxed async review tagged blocking versus nit, with a named Decision Maker and deadline. Once decided, I archive the outcome as a concise ADR so future teams understand why.",
  follow: [
    "I also keep a strict live-meeting rule: send the doc 48 hours ahead, never read it aloud in the room, and spend meeting time solely on unresolved blocking trade-offs.",
    ["Difference between **one-way** and **two-way** door decisions?", "**Two-way doors** are cheaply reversible (bias for fast action, skip heavy RFCs); **one-way doors** (public APIs, schemas, org standards) earn thorough RFC review!" ],
    ["Why **always include 'Do Nothing'** in Alternatives?", "Forces honest quantification of the status-quo cost — if doing nothing isn't clearly painful, the project probably shouldn't happen right now!"],
    ["What if two smart engineers **still disagree** after the deadline?", "Record both positions fairly in the doc, have the **named Decision Maker** call it, and **disagree and commit** (optionally scheduling a 30-day review metric!)."],
    ["What is an **ADR**?", "**Architecture Decision Record** — a short permanent note capturing *context, decision, and consequences* for future engineers."]
  ],
  check: [
    ["What single step prevents an RFC from **exploding into a surprise argument** in a group meeting?", "**Pre-wiring (1:1 drafts)** with key stakeholders & skeptics *before* broadcasting widely!"],
    ["Which section explicitly stops **scope creep** during review?", "**Non-Goals** (explicitly out-of-scope items)!"]
  ],
  quiz: [
    ["What option should **almost always** appear inside *Alternatives Considered*?", "**'Do Nothing'** (or the simplest incremental baseline!)."],
    ["How long should a **typical approvable RFC** be?", "**2–4 crisp pages** (with TL;DR + diagram + linked appendices if needed)."],
    ["What should **every RFC review** end with so it never stalls forever?", "A **time-boxed deadline** + a **named Decision Maker** + archived **ADR**!"],
    ["Why tag comments **`[blocking]`** vs **`[nit]`**?", "Stops minor naming tweaks from **stalling architectural approval** for weeks!"]
  ],
  keys: [
    "**Save RFCs for one-way doors / cross-team work** — keep them **2–4 pages** w/ **TL;DR + diagram**.",
    "**Metrics + Non-Goals + 2–3 real options** (incl. *do nothing*) + **Rollout / Rollback**.",
    "**Pre-wire skeptics 1:1** *before* wide review; use **`[blocking]` vs `[nit]`** tags.",
    "**Close cleanly:** **deadline + named Decision Maker + ADR archive** (+ disagree & commit!)."
  ],
  moreKeys: [
    "Never spend a live meeting reading the RFC aloud.",
    "Update the ADR briefly if implementation reality changes."
  ],
  rule: "Prove the problem in numbers, show the options honestly, talk to skeptics privately, and close with an owner and a date.",
  portal: {
    good: [
      "Keep RFCs **2–4 pages** (one-way doors only): TL;DR, **metrics**, **Non-Goals**, **2–3 options (incl. do-nothing)**, **Rollout/Rollback**.",
      "**Pre-wire skeptics 1:1**, time-box async review (`[blocking]` vs `[nit]`), named **Decision Owner**, archive as **ADR**!"
    ],
    code: {
      lang: "markdown",
      tags: ["staff", "communication", "architecture"],
      src: "# RFC: <Title> | Decider: <Name> | Due: <Date>\nTL;DR -> Problem(metrics) -> Goals/Non-Goals -> Options -> Rollout/Rollback"
    }
  }
});
