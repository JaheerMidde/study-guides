registerGuide("beh-proudest-project", {
  id: "beh-proudest-project",
  track: "behavioural",
  order: 3,
  level: "Medium",
  title: "Your proudest project: impact and metrics",
  concepts: ["behavioural", "communication", "leadership"],
  goal: "You will be able to tell a **compelling 2-minute 'proudest project' story** showing **why the problem mattered to *users/business***, **hard technical trade-offs *you* navigated**, **measurable before/after impact**, and **honest lessons learned**!",
  expects: "Your flagship showcase question! Interviewers check **scope & complexity**, **why you made *hard* choices (not just listing frameworks!)**, **real before/after impact metrics**, and **whether you led/elevated others along the way**!",
  ask: [
    "Tell me about the **project you are most proud of**.",
    "What was the **hardest technical or people decision** on that project?",
    "How did you **measure success**, and **what would you do differently**?"
  ],
  words: [
    ["Business / User 'Why'", "Connecting code to **real human or revenue stakes** (*'mobile checkout lost 18% users at 4.3s LCP'*), not just *'we rewrote in Next.js'*!"],
    ["Before → After metric", "The gold anchor: **`LCP 4.3s → 1.8s`**, **`+6%` conversion**, **`CI 24m → 4m`**, **`errors -70%`**, **`$X saved`**!"],
    ["Non-obvious trade-off", "Showing **real engineering maturity**: naming Option A vs Option B and **why you deliberately accepted Option B's downside**!"],
    ["Proxy metric (honest!)", "If you lack direct revenue data, use honest measured proxies (**support tickets, latency, dev hrs saved, adoption %**) — never invent fake dollars!"],
    ["Your distinct slice", "Making **your exact leadership, architecture, or execution** unmistakably clear inside a multi-person win."],
    ["Cross-functional leverage", "Partnering with **PM, Design, Backend, Security, or QA** to solve the whole problem — not coding in a silo!"],
    ["Constraint / Hardest moment", "Every proud story needs **one genuine obstacle** (legacy bug, tight launch, skeptic team, surprise perf cliff) — no friction = boring story!"],
    ["Durability / Aftermath", "Proving the win **lasted** (*'still running 18 months later; 4 teams adopted the pattern'*)."],
    ["'What I'd change' humility", "Naming 1 real retrospective tweak (e.g. *'I'd have added the CI budget gate 2 weeks sooner'*)."],
    ["Tech-stack trap", "Listing 12 tools (*'React, Redux, Tailwind, Vite, Docker…'*) instead of explaining **decisions, constraints & impact**!"],
    ["Level calibration", "Pick a project showing your **peak current scope** (end-to-end ownership, ambiguity, cross-team impact!)."],
    ["Deep follow-up readiness", "Know your architecture diagram, edge cases, exact numbers, and who disagreed — expect **10 minutes of deep diving!**"]
  ],
  like: [
    "Presenting the highlight reel of your best engineering bet — stakes, pivot, and scoreboard!",
    "Skip the tool inventory list — tell us **what broke, what *you* decided, and what moved the needle**!",
    [
      ["The Stakes (`S+T`)", "Why solving this actually **mattered to customers or the business**."],
      ["The Hard Call (`A`)", "The **messy constraint & trade-off** where your judgment changed the outcome."],
      ["The Scoreboard (`R+L`)", "Clean **before → after numbers** + **1 honest hindsight tweak**!"]
    ]
  ],
  flow: [
    "**1. Hook (1 line):** *'I'm proudest of [project] because it [headline metric + user win].'*",
    "**2. Stakes (`20s`):** concrete problem, baseline metric, **why it mattered**, and **your exact role**",
    "**3. Hard calls & Actions (`60s`):** **2 key decisions** (*chose A over B because…*), cross-team alignment, **1 nasty obstacle solved**",
    "**4. Impact & Durability (`25s`):** **before → after numbers** + **lasting org adoption**",
    "**5. Hindsight (`15s`):** **1 genuine thing I'd do differently** next time!"
  ],
  who: ["Stakes > tool list", "2 hard trade-offs", "Before → After", "Real obstacle", "1 hindsight tweak"],
  read: "**Lead with why it mattered, spotlight 2 real trade-offs you drove, prove it with honest before/after numbers, and invite deep follow-ups!**",
  explain: [
    "**Your proudest project is your best free advertisement** — *don't waste it listing npm packages!* Interviewers hear *'We built a React TypeScript dashboard with Tailwind and GraphQL'* all day. Instead, pick a project from the **last 1–3 years** that genuinely stretched your scope (ambiguity, messy legacy, cross-team friction, high user stakes!) and **frame it around *impact + judgment***.",
    "**Structure the core around 2 real trade-offs:** show *what* made it hard! Did you choose incremental Strangler Fig over a risky rewrite? Did you cut scope to hit an immovable launch? Did you kill a 6-hop waterfall instead of micro-optimizing React? Explicitly naming **what you gave up to win the main goal** radiates senior maturity!",
    "**Keep metrics 100% honest:** strong anchors include **LCP/INP, conversion, error rate, support tickets, CI minutes, adoption %, or hours saved**. If you truly never had revenue attribution, say so plainly and cite the real metric you *did* measure! Close with **durability** (*'still running, adopted by 3 other squads'*) and **1 real hindsight improvement** — interviewers *always* ask that follow-up anyway!"
  ],
  steps: [
    [
      "Pick a project matching your **target level & last 1–3 yrs**",
      "Choose genuine complexity: **real users, real obstacle, real trade-offs, clear `I` ownership** — skip tiny school/tutorial demos for Senior/Staff roles.",
      "Sets the ceiling for how the interviewer perceives your seniority."
    ],
    [
      "Write the **Before → After scoreboard** first",
      "Pull honest numbers: perf (`LCP 4.2s → 1.7s`), reliability (`SEV1s 3 → 0`), velocity (`CI 20m → 4m`), or business (`+4% checkout completion`).",
      "Makes the project immediately concrete and memorable."
    ],
    [
      "Spotlight **2 real trade-offs + 1 unexpected obstacle**",
      "Explain *why* you rejected the obvious alternative (*'I chose X over Y because Z mattered more under our 6-week constraint'*).",
      "Reveals real engineering judgment — the exact thing interviewers will probe for 10 minutes!"
    ],
    [
      "Highlight **cross-functional leadership**",
      "Mention how you partnered with **PM, Design, Backend, Security, or QA** (aligning API contracts, cutting scope, writing an RFC, coaching a peer).",
      "Shows you elevate outcomes beyond your own IDE."
    ],
    [
      "Prove **durability** beyond launch day",
      "Did other teams adopt it? Did the perf budget keep LCP fast a year later? Did onboarding drop?",
      "Distinguishes lasting engineering from flashy one-week demos."
    ],
    [
      "Prep **1 honest hindsight tweak** + **deep-dive diagram**",
      "Be ready to sketch the architecture, explain exact edge cases, and share *one* concrete thing you'd do earlier next time.",
      "Makes the inevitable 10-minute follow-up feel effortless!"
    ]
  ],
  detail: {
    gives: "An unmistakable flagship story proving technical depth, business judgment, and real ownership.",
    not: "Don't pick a project where you **can't explain the architecture or tradeoffs** — expect deep probing!"
  },
  tables: [
    {
      at: 4,
      title: "Strong metrics by frontend project type (use real ones only!)",
      head: ["Project type", "Example honest before → after metric"],
      rows: [
        ["Performance / CWV", "`LCP 4.3s → 1.8s` (`p75` mobile), `+X%` conversion, `-180 KB` gz"],
        ["DX / Build / CI", "`CI 22m → 4m`, flake rate `18% → <1%`, `~10 eng-hrs/wk` saved"],
        ["Reliability / Migration", "Checkout errors `1.2% → 0.1%`, rollback `20m → <1m`, `0` regressions"],
        ["Design System / A11y", "Adopted by `6/6` teams, `axe` violations `140 → 0`, UI dev time `-30%`"],
        ["Product Feature", "Task completion `+22%`, support tickets `-45%`, `50k` weekly users"]
      ],
      note: "Zero revenue number? Say **'I tracked support tickets & p75 latency rather than revenue'** — honesty wins trust!"
    }
  ],
  more: {
    3: {
      how: "Compare a **tool-list answer** vs a **trade-off + impact opening**:",
      lang: "js",
      code: "const isStrong = s => /\\d/.test(s) && /instead|over|trade|because/i.test(s);\nconsole.log('tool list:', isStrong('I rebuilt checkout in React, TypeScript, Tailwind and Vite.'));\nconsole.log('strong:', isStrong('I cut checkout LCP from 4.3s to 1.8s by SSRing the hero instead of rewriting in a new framework.'));",
      out: "tool list: false\nstrong: true",
      see: "One crisp sentence communicates **metric + technical decision + restraint**!",
      trade: "Keep tool names secondary — explain *why* they solved the constraint."
    }
  },
  staff: [
    "**Don't pretend there were no mistakes!** Naming 1 sharp retrospective lesson (*'I'd have wired the CI budget gate 2 weeks sooner'*) shows seasoned objectivity.",
    "**Watch out for NDA/confidentiality:** round sensitive revenue numbers to safe percentages (`+~8% conversion`, `cut latency 55%`) and avoid naming private customers or internal secrets!",
    "**Keep a whiteboard sketch ready:** interviewers *love* asking *'Cool, draw the architecture of that project right now!'* — know your data flow cold!",
    "**Highlight how you unblocked *others*:** for Senior/Staff, mention the doc, contract, test harness, or mentoring moment that multiplied the whole team!"
  ],
  deeper: {
    titles: [
      "Framing **trade-offs & rejected alternatives** (not tool lists!)",
      "Using **honest proxy metrics** (plus NDA-safe percentages!)",
      "Preparing for the **10-minute architecture deep-dive follow-up**",
      "Adding **durability + 1 hindsight tweak**"
    ],
    next: ["star", "beh-cross-team-dependency", "beh-failed-missed-deadline"]
  },
  practice: {
    title: "Proudest-project checklist",
    after: 1,
    points: [
      ["Lead w/ stakes & metric", "Why users/business cared + **before → after** number (NDA-safe %!)."],
      ["2 real trade-offs", "What you chose **and what you rejected** + **1 obstacle overcome**."],
      ["Durability + hindsight", "Lasting team win + **1 honest thing I'd change** + know the diagram cold!"]
    ]
  },
  senior: {
    layers: {
      title: "Showcasing peak seniority cleanly",
      head: ["Signal", "Weak", "**Strong**"],
      rows: [
        ["Why built", "'Tech was old'", "**Business/user pain w/ baseline metric**"],
        ["Decisions", "'Used React + Redux'", "**Chose X over Y under constraint Z**"],
        ["Collaboration", "'I coded it solo'", "**Aligned PM/Design/BE + mentored peers**"],
        ["Result", "'Users loved it!'", "**Honest before → after + durability**"],
        ["Reflection", "'Wouldn't change a thing'", "**1 specific early-warning tweak**"]
      ],
      note: "Always use **safe % deltas** if exact internal dollars/traffic are confidential!"
    },
    groups: [
      [
        "Non-obvious follow-up prep",
        [
          ["'What was the hardest bug or disagreement?'", "Have **both** ready — interviewers nearly always probe *where things almost went wrong*!"]
        ]
      ]
    ],
    measure: [
      "**Self-test:** can a non-frontend Hiring Manager **understand why this project mattered** in the first 30 seconds?"
    ],
    code: {
      lang: "text",
      src: "1-line hook: 'Proudest of [X], which moved [metric A -> B] by [key call] vs [rejected alt].'\nFollow-up ready: architecture sketch | hardest bug | who pushed back | 1 hindsight tweak",
      see: "Memorable, concrete, and ready for 10 minutes of deep technical probing!"
    },
    add: "Strong answers **lead with user/business stakes + honest before→after metrics**, highlight **2 real trade-offs + 1 obstacle**, skip **framework laundry lists**, protect **NDA via safe % deltas**, show **lasting durability + cross-team alignment**, and end with **1 honest hindsight tweak**."
  },
  sources: [
    ["Will Larson: Career Narratives & Impact Metrics", "https://lethain.com/"],
    ["Gergely Orosz: Software Engineering Interview Guide", "https://blog.pragmaticengineer.com/"]
  ],
  code: `// Sanity check your proudest-project story before interviewing!
function auditShowcase(story) {
  const missing = [];
  if (!story.hasBeforeAfterMetric) missing.push("Add honest before->after metric (or safe %)");
  if (story.tradeoffs < 1) missing.push("Name at least 1 alternative you rejected & why");
  if (!story.hasObstacle) missing.push("Include 1 genuine obstacle (no friction = flat story)");
  if (!story.hasHindsight) missing.push("Prep 1 honest 'what I'd do differently'");
  if (!story.knowsDiagram) missing.push("Be ready to sketch the architecture cold!");
  return missing.length ? missing : ["FLAGSHIP STORY READY!"];
}

console.log(auditShowcase({
  hasBeforeAfterMetric: true, tradeoffs: 2, hasObstacle: true, hasHindsight: true, knowsDiagram: true,
}));`,
  walk: [
    "Verifies all **5 hallmarks** of a standout Senior/Staff flagship story.",
    "Remember **never** to fabricate revenue — safe `%` improvements or real proxy metrics (`p75 LCP`, `CI min`, `tickets`) beat guesses!",
    "Keep a quick mental **architecture diagram** ready in case the interviewer switches straight into a whiteboarding probe.",
    "Close cleanly with durability + 1 hindsight tweak."
  ],
  blocks: {
    main: ["js", "Flagship project self-audit"],
    intro: "Compare **NDA-safe metric phrasing** when internal numbers are private:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Sharing real impact safely under NDA",
        src: "Avoid:  'We made $4.2M more on Acme Corp's private enterprise contract.'\nBetter: 'We cut mobile LCP by ~55% (4.1s -> 1.8s), lifting checkout completion ~6%.'",
        notes: [
          "Respecting confidentiality actually **earns extra trust** with senior interviewers!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "metric", label: "Before/after metric? (0=vague 'better', 1=honest number/%)", min: 0, max: 1, value: 1 },
      { id: "tradeoff", label: "Trade-offs explained? (0=tool list, 1=chose A over B)", min: 0, max: 1, value: 1 },
      { id: "hindsight", label: "1 hindsight lesson? (0=none, 1=included)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.metric) return "<b style='color:#fbbf24'>VAGUE IMPACT:</b> Add a real before/after metric (latency, errors, CI mins, tickets, or safe %) !";
      if (!v.tradeoff) return "<b style='color:#fbbf24'>SOUNDS LIKE A TOOL LIST:</b> Explain <b>what you chose vs rejected</b> and the hardest constraint!";
      return v.hindsight
        ? "<b style='color:#4ade80'>FLAGSHIP SHOWCASE!</b> Clear stakes, real judgment, honest metrics, lasting impact &amp; self-awareness!"
        : "<b style='color:#60a5fa'>ALMOST PERFECT:</b> Add 1 crisp sentence on <b>what you'd do differently next time!</b>";
    }
  },
  exercises: [
    [
      "Why is *'I built a dashboard using React, TypeScript, Tailwind, Vite, and Zustand'* a **weak** proudest-project opener?",
      "What's missing from that sentence?",
      "Stakes, trade-offs, impact.",
      "It's a **tool list**, not an impact story! Lead with **the problem, the hard decision, and the before→after outcome**."
    ],
    [
      "You never had access to **revenue numbers** on a project — how do you still show **honest impact**?",
      "What frontend/eng metrics *did* you see?",
      "Real proxy metrics.",
      "Use honest measured proxies: **`p75` LCP/INP**, **error rate**, **CI build minutes**, **support ticket drop**, **PR cycle time**, or **team adoption %** — never invent dollars!"
    ],
    [
      "Why should you expect **10 minutes of deep technical follow-ups** right after your proudest project?",
      "What is the interviewer checking?",
      "Genuine ownership.",
      "Verifying you **actually drove the architecture, debugged the edge cases, and understood trade-offs** — know the diagram and hardest bug cold!"
    ]
  ],
  myths: [
    ["Pick your biggest project by total lines of code.", "False — pick **highest stakes, real trade-offs, and clear `I` ownership**!"],
    ["Make up a clean dollar number if you don't know revenue impact.", "False — **honest proxy metrics** (`LCP`, `CI`, `errors`, `tickets`) beat guesses every time!"],
    ["List every library and cloud tool you used.", "False — focus on **constraints, rejected options, and outcomes**!"],
    ["Say you wouldn't change a single thing to sound flawless.", "False — **1 honest hindsight tweak** signals mature engineering judgment!"],
    ["Share confidential internal dollar totals or private customer names.", "False — use **safe `%` deltas** and respect NDAs (shows integrity!)."]
  ],
  mistakes: [
    "No real obstacle or friction in the story (sounds effortless/trivial).",
    "Taking credit for the whole team instead of specifying your exact slice + crediting peers.",
    "Choosing a 5-year-old project when you have strong recent work.",
    "Not being ready to draw the architecture on the spot."
  ],
  say: "I'm proudest of [project], because it solved [concrete user or business pain with baseline metric]. My role was [exact ownership], partnering across [PM/Design/Backend]. The hardest part wasn't writing the components — it was [real obstacle/constraint], where I had to choose between [Option A] and [Option B]. I chose [Option B] because [reason], deliberately accepting [trade-off] so we could hit [goal] safely behind [flag/test/rollout]. The result moved [metric] from [before] to [after] — using NDA-safe percentages where needed — and the solution stayed durable afterward as [other teams adopted / budgets locked gains]. Looking back, the one thing I'd change is [honest early lesson]. Happy to sketch the architecture or dive into the trickiest bug we hit!",
  follow: [
    "I always double-check that a non-frontend manager can grasp why the project mattered in the first 30 seconds, while keeping the technical diagram and edge cases sharp for deep peer probing.",
    ["What if my **proudest project** was internal DX/tooling, not user-facing?", "Totally valid! Quantify **CI minutes saved, flake rate drop, deploy speed, or engineering hours freed per week**."],
    ["How do I handle **NDA / private metrics**?", "Share **relative percentages** (`~55% faster LCP`, `~70% fewer alerts`) and omit private customer names or exact revenue."],
    ["Why **end by inviting an architecture dive**?", "Shows genuine confidence and lets technical interviewers jump straight to the exact layer they want to assess!"],
    ["How recent should the project be?", "Ideally within the **last 1–3 years** so it reflects your **current peak scope and craft**."]
  ],
  check: [
    ["What matters **more** in a proudest-project story: **listing your tech stack** or **explaining 2 trade-offs + before/after impact**?", "**Trade-offs + before/after impact** (tech stack is secondary context!)."],
    ["How should you share **confidential internal numbers**?", "Use **NDA-safe relative percentages** (never leak private dollars or customer names!)."]
  ],
  quiz: [
    ["What should you use when you **don't know exact revenue impact**?", "Honest **proxy metrics** (`LCP`, `errors`, `CI time`, `tickets`, `adoption %`) — never invent dollars!"],
    ["Why include **1 genuine obstacle** in your story?", "Shows **judgment under real friction** (frictionless stories feel flat or trivial!)."],
    ["Why add **1 honest hindsight tweak** at the end?", "Signals **maturity, humility, and continuous learning**!"],
    ["What **10-minute follow-up** should you always prepare for?", "A **deep architecture / hardest-bug whiteboard probe** on that exact project!"]
  ],
  keys: [
    "**Stakes > tool list:** user/business pain + **before → after** metric (NDA-safe % or honest proxy!).",
    "**2 real trade-offs + 1 obstacle:** show *why* you rejected the alternative!",
    "**Cross-team + durable:** credit partners, prove the win **lasted / spread**.",
    "**1 hindsight tweak + diagram ready:** effortless under 10-min deep probing!"
  ],
  moreKeys: [
    "Pick work from the last **1–3 years** reflecting your current peak scope.",
    "Make sure a non-FE manager grasps the **why** in the first 30 seconds!"
  ],
  rule: "Skip the framework list — tell the stakes, the trade-off you drove, the numbers that moved, and the one thing you'd do earlier.",
  portal: {
    good: [
      "Lead with **business/user stakes + before→after metrics** (NDA-safe % or honest proxies), **2 real trade-offs**, **1 obstacle**.",
      "Highlight **cross-team durability + 1 hindsight tweak**; know the **architecture diagram & hardest bug** cold!"
    ],
    code: {
      lang: "text",
      tags: ["behavioural", "communication", "leadership"],
      src: "Stakes(metric) -> 2 Trade-offs(A vs B) -> Before->After -> Durability -> 1 Lesson"
    }
  }
});
