registerGuide("staff-tech-debt-business", {
  id: "staff-tech-debt-business",
  track: "staff",
  order: 2,
  level: "Medium",
  title: "Prioritising and paying down tech debt with the business",
  concepts: ["staff", "prioritization", "communication", "leadership"],
  goal: "You will be able to **turn vague 'tech debt' complaints into funded business-aligned investments** — **translating debt into velocity, outages, churn & cost**, **separating high-interest vs harmless debt**, **using a 20% budget vs Boy Scout Rule vs dedicated projects**, and **knowing which debt to LEAVE untouched!**",
  expects: "Classic Senior/Staff PM-partnership question! Interviewers check that you **do NOT ask for a 3-month feature freeze**, **quantify debt in business language** (missed SLAs, slower feature delivery, onboarding time, revenue loss!), **distinguish active 'hot' files from quiet cold legacy code**, and **report measurable post-paydown ROI**!",
  ask: [
    "How do you **prioritise tech debt** and **convince product/business leaders** to fund paying it down?",
    "Which tech debt should you **fix first** — and which should you **deliberately leave alone**?",
    "Compare **feature-attached cleanup**, **% allocation**, and **dedicated paydown sprints/projects**."
  ],
  words: [
    ["High-interest tech debt", "Messy code in **hot, frequently changed files** causing repeated bugs, slow PRs, and outages — **costs you every single week!**"],
    ["Low-interest (cold) debt", "Ugly legacy code that **works, rarely changes, and hurts nobody** — **leave it alone!** (Zero ROI to rewrite!)"],
    ["Cost of Delay / Carry cost", "Quantified ongoing tax of *not* fixing it: *'3 extra days per feature + 2 incidents/quarter + +1.4s LCP costing conversions!'*"],
    ["Boy Scout Rule", "Leaving touched files **slightly cleaner** during normal feature PRs (small, low-risk, continuous!)."],
    ["Tax / Allocation (15–20%)", "Ongoing engineering capacity reserved for reliability, upgrades, and debt so it doesn't silently bankrupt delivery."],
    ["Piggyback / bundled scope", "Paying down *only* the debt **directly blocking the next roadmap feature** right inside that feature's estimate!"],
    ["Feature freeze trap", "Asking PMs to *'stop shipping for 1 quarter to clean up code'* — **almost always rejected** and rarely ends cleanly!"],
    ["Debt ledger / Register", "Short prioritized list tracking `{ item, hotPath?, businessImpact, effort, owner }` — **not** 300 forgotten Jira tickets!"],
    ["Blast radius & Risk", "How badly a bad debt change could hurt customers — mitigate with tests, flags, and small slices."],
    ["Strangler Fig paydown", "Replacing gnarly modules incrementally alongside product work instead of risky big-bang rewrites."],
    ["ROI close-out", "Sharing concrete *after* numbers (**CI `22m → 5m`**, **incidents `4 → 0`**) so PMs **trust funding the next debt bet**!"],
    ["Pragmatic debt (deliberate)", "Taking a **documented shortcut** to validate an uncertain MVP — *smart*, **only** if bounded & tracked!"]
  ],
  like: [
    "Paying down high-APR credit card debt vs repainting a garage you rarely enter",
    "Never empty your bank account repainting the shed while paying 29% interest on your kitchen roof!",
    [
      ["High-interest hot debt", "**29% APR credit card** — hits your velocity & customers **every single sprint** → pay FIRST!"],
      ["Cold working legacy", "An **ugly spare storage room** you visit once a year — **leave it alone!**"],
      ["Business translation", "Saying *'fixing this roof stops **$12k/mo** leaks'*, NOT *'the shingles aren't aesthetically modern!'*"]
    ]
  ],
  flow: [
    "**1. Quantify impact in business terms:** slower delivery (**+days/feature**), **outages/MTTR**, **revenue/LCP**, **security risk**, **dev churn**",
    "**2. Score `Interest × Hotspot × Effort`:** fix **hot, high-interest, small/medium** items; **explicitly IGNORE cold working legacy!**",
    "**3. Match the funding model:** tiny → **Boy Scout** | roadmap blocker → **bundle w/ feature** | steady → **15–20% budget** | huge → **business-cased project**",
    "**4. Ship in small safe slices:** feature flags, tests, zero 3-month feature freeze!",
    "**5. Report the ROI back to PM:** *'Saved 8 eng-hrs/wk & dropped checkout errors 60%'* → **earns trust for next time!**"
  ],
  who: ["Hot > Cold code", "Business language", "No feature freeze!", "4 funding models", "Show ROI after"],
  read: "**Never pitch 'clean code' — pitch speed, reliability, and revenue!** Fix **hot high-interest debt**, **leave cold code alone**, and **report the before/after win**!",
  explain: [
    "Product managers don't hate engineering health — they hate **opaque blank-check requests** like *'We need 6 weeks to refactor tech debt!'* Translate every debt item straight into **business outcomes**: *'Because our checkout form has no shared state schema, every promo launch takes **2 weeks instead of 3 days** and caused **3 P1 bugs last quarter**.'* Pair the pain with a **smallest safe option** (not a 6-month rewrite!).",
    "**Filter ruthlessly with Hotspot × Interest:** combine **Git commit frequency** (hot files touched weekly!) with **incident/bug counts**. Ugly code nobody has touched in 3 years (**low-interest cold debt**) has **near-zero ROI** — leave it alone! High-churn files causing repeated regressions, slow CI, LCP regressions, or security vulns jump straight to the top of your **tiny 5–10 item Debt Ledger**.",
    "**Match the paydown mechanism to the size:** tiny cleanups ride inside normal PRs (**Boy Scout Rule**); debt blocking an upcoming Q2 feature gets **bundled right into that feature estimate** (natural PM alignment!); continuous maintenance runs inside a **steady 15–20% reliability budget**; and only truly huge business-critical bets earn a **standalone RFC + milestone project**. Finally, **close the loop with before/after metrics** — nothing unlocks future tech-debt funding faster than proving the last one paid off!"
  ],
  steps: [
    [
      "Stop saying *'tech debt'* — name the **concrete cost**",
      "Replace *'messy state'* with **'adds ~4 extra eng-days per pricing experiment & caused 2 checkout P1s in Q3'**.",
      "PMs and execs prioritize **risk, speed, and money** — give them real numbers they can weigh against features!"
    ],
    [
      "Find **high-interest hotspots** (and ignore cold ugly code!)",
      "Cross-check **most-changed files (git log)** × **bug/incident count** × **team friction**. Explicitly park untouched working legacy in *'Won't Fix (Low ROI)'*.",
      "Proves mature staff judgment — you optimize **business impact**, not perfectionism."
    ],
    [
      "Keep a **short prioritized Debt Ledger** (5–10 items, not 300!)",
      "Track `{ debt, businessPain, hotspotFreq, roughEffort, proposedSlice, owner }` — review briefly every quarter during planning.",
      "300 stale Jira tickets bury the 5 fixes that actually move the needle."
    ],
    [
      "Pick the **right funding model** (avoid big-bang freezes!)",
      "**Boy Scout** (minutes/PR) | **Piggyback on feature** (direct blocker) | **15–20% steady tax** (upgrades, flakiness, deps) | **Standalone project** (proven high ROI only).",
      "Never ask for a 1-quarter total feature freeze unless the house is literally on fire."
    ],
    [
      "Slice paydowns into **shippable, reversible bets**",
      "Deliver measurable value in **1–2 week slices** behind flags/tests — show progress early instead of disappearing into a branch for a month.",
      "De-risks the investment and keeps stakeholder confidence high."
    ],
    [
      "Measure & **broadcast before/after ROI**",
      "Share 3 crisp bullets with PM/leadership: *'Deploy time `18m → 4m`, P1s `3 → 0`, new checkout promo shipped in `2 days` vs `9`!'*",
      "Turns skeptical PMs into enthusiastic champions of future engineering health."
    ]
  ],
  detail: {
    gives: "Sustainable feature velocity, fewer outages, stronger PM trust, and zero wasted rewrites of harmless legacy code.",
    not: "Deliberately taking **tracked shortcut debt** to test an unproven MVP is often **smart** — the mistake is leaving it **invisible and permanent**!"
  },
  tables: [
    {
      at: 4,
      title: "Choosing the right debt-paydown model",
      head: ["Debt size / urgency", "Funding model", "Example"],
      rows: [
        ["Tiny local friction", "**Boy Scout Rule**", "Rename confusing prop / add 1 missing type in touched PR"],
        ["Blocks next roadmap feature", "**Bundle w/ feature**", "Refactor coupon validator during new Promo launch"],
        ["Ongoing health & deps", "**15–20% steady capacity**", "Node/React upgrades, flaky tests, CI speed, a11y debt"],
        ["Systemic / high-risk drag", "**Standalone RFC project**", "Killing broken monolith bundler (`22m → 4m` CI)"]
      ],
      note: "**Cold ugly code nobody touches?** → **Leave it alone!** (Document *why* so nobody wastes a sprint on it.)"
    }
  ],
  more: {
    2: {
      how: "Score debt items objectively by **`Interest (churn × pain) / Effort`** — spot winners immediately!",
      lang: "js",
      code: "function debtRoi({ weeklyTouches, quarterlyIncidents, devDays }) {\n  const annualCost = weeklyTouches * 4 + quarterlyIncidents * 20;\n  return Number((annualCost / devDays).toFixed(1));\n}\nconsole.log('hot checkout:', debtRoi({ weeklyTouches: 8, quarterlyIncidents: 3, devDays: 5 }));\nconsole.log('cold admin:', debtRoi({ weeklyTouches: 0.2, quarterlyIncidents: 0, devDays: 15 }));",
      out: "hot checkout: 18.4\ncold admin: 0.1",
      see: "Hot checkout scores **`18.4`** (**fix now!**); cold untouched admin scores **`0.1`** (**leave alone!**)!",
      trade: "Simple relative scoring turns emotional arguments into calm quarterly trade-off talks."
    }
  },
  staff: [
    "**PM is NOT your enemy — you both want faster shipping!** Frame paydowns as **'unlocking Q3 velocity'**, not *'engineering vs product'*!",
    "**Never silently sneak a 2-week refactor into a 2-day feature ticket!** That destroys trust fast — be **transparent** about bundled cleanup and agree on the trade-off openly!",
    "**Track deliberate MVP shortcuts explicitly** (*`'TODO(debt): hardcoded list, revisit at >1k users — Owner: Ada'`*) so smart experiments don't rot silently.",
    "**Watch the 'broken window' threshold:** keep a tiny **zero-tolerance baseline** on flaky CI tests & critical security vulns — those compound faster than normal code ugliness."
  ],
  deeper: {
    titles: [
      "**Hot high-interest debt** vs **cold working legacy** (leave alone!)",
      "Translating technical pain into **PM / exec business outcomes**",
      "The **4 funding models** (Boy Scout, bundle, 15–20%, standalone)",
      "Closing the loop with **before/after ROI metrics**"
    ],
    next: ["staff-rfc-design-doc", "staff-estimating-roadmapping", "migration"]
  },
  practice: {
    title: "How to pitch debt & win",
    after: 1,
    points: [
      ["Quantify carry cost", "Extra days/feature, incidents/quarter, conversion/LCP, security risk."],
      ["Pick the right fight", "Pay **hot high-interest** debt; proudly **skip cold working legacy**!"],
      ["Prove the win", "Ship small slices, **never ask for a blind freeze**, share **before/after ROI**!"]
    ]
  },
  senior: {
    layers: {
      title: "Tech-debt communication translation",
      head: ["Engineering complaint (ignored)", "Business framing (funded!)"],
      rows: [
        ["'Our bundler is ancient!'", "'CI takes 22m → costs ~12 eng-days/mo & slows hotfixes!'"],
        ["'Tests are messy!'", "'30% flaky CI caused 2 missed regressions & blocked Friday releases.'"],
        ["'Checkout needs a rewrite'", "'Promo launches take 10 days vs 2; a 2-wk slice cuts risk 60%.'"],
        ["'Old admin looks ugly'", "'Untouched in 2 yrs, 0 bugs → **explicitly defer!**'"]
      ],
      note: "Always offer **2 options** (small targeted fix vs bigger investment) — **never an ultimatum!**"
    },
    groups: [
      [
        "Non-obvious trust killer",
        [
          ["Hidden gold-plating", "Padding a 2-day ticket into 2 weeks to secretly rewrite unrelated code **shatters PM trust** — negotiate scope openly!"]
        ]
      ]
    ],
    measure: [
      "**Share after every paydown:** change in **PR cycle time**, **incident count**, **CI wall-clock time**, **build/LCP speed**, or **feature turnaround days**."
    ],
    code: {
      lang: "text",
      src: "Pitch template:\n  Pain:     Checkout promo edits take 9 days (vs 2) + 2 P1s in Q3\n  Proposal: 1.5-week targeted slice behind flag (NOT full rewrite!)\n  Win:      Next 4 promos ship in ~2 days; 0 regression P1s",
      see: "Clear cost, bounded bet, measurable payoff — **PMs say yes to this!**"
    },
    add: "Senior engineers **translate debt into velocity/risk/revenue**, prioritize **hot high-interest files & deliberately skip cold code**, match **4 funding models (avoiding blind freezes!)**, avoid **hidden gold-plating**, and **report before/after ROI** to build lasting PM trust."
  },
  sources: [
    ["Martin Fowler: Technical Debt Quadrant", "https://martinfowler.com/bliki/TechnicalDebtQuadrant.html"],
    ["Adam Tornhill: Your Code as a Crime Scene (Hotspots)", "https://pragprog.com/titles/atcrime2/your-code-as-a-crime-scene-second-edition/"]
  ],
  code: `// Quick debt prioritization matrix (Hotspot x Pain vs Effort)
const items = [
  { name: "Flaky checkout E2E", hot: 5, pain: 5, effort: 2 },
  { name: "Legacy admin styling", hot: 1, pain: 1, effort: 4 },
  { name: "Slow 22m CI bundler", hot: 5, pain: 4, effort: 3 },
];

const ranked = items
  .map(i => ({ ...i, roi: Number(((i.hot * i.pain) / i.effort).toFixed(1)) }))
  .sort((a, b) => b.roi - a.roi);

console.log(ranked.map(r => \`\${r.name}: ROI \${r.roi}\`).join("\\n"));`,
  walk: [
    "Ranks **flaky checkout E2E** (`12.5`) and **slow CI** (`6.7`) right at the top.",
    "Pushes **legacy admin styling** (`0.3`) cleanly into *'Explicitly defer — low ROI'*!",
    "Use objective ROI numbers to collaborate calmly with PMs during quarterly planning.",
    "Always close completed items by sharing **before/after measured wins**!"
  ],
  blocks: {
    main: ["js", "Hotspot × Pain / Effort tech-debt ranker"],
    intro: "And remember the **exact 4 quadrants of Technical Debt** (Martin Fowler):",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Not all tech debt is bad! (Prudent vs Reckless)",
        src: "Prudent + Deliberate:    'Ship MVP now, clean up if validated'  -> SMART (track it!)\nReckless + Deliberate:   'Skip tests, no time'                    -> DANGEROUS\nPrudent + Inadvertent:   'Now we know how to design it better'    -> NORMAL learning\nReckless + Inadvertent:  'What is a layer/boundary?'              -> Needs mentoring!",
        notes: [
          "Good Staff engineers **know when taking prudent debt *is* the right business move**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "churn", label: "Weekly file churn (1=cold, 5=hot)", min: 1, max: 5, value: 5 },
      { id: "pain", label: "Customer / velocity pain (1=low, 5=outages)", min: 1, max: 5, value: 4 },
      { id: "effort", label: "Fix effort (1=small, 5=huge rewrite)", min: 1, max: 5, value: 2 }
    ],
    run: v => {
      const roi = (v.churn * v.pain) / v.effort;
      if (roi >= 6) return `<b style='color:#4ade80'>HIGH ROI (${roi.toFixed(1)}): PAY FIRST!</b> Bundle w/ next feature or dedicated 1–2 wk slice + share before/after metrics!`;
      if (roi >= 2.5) return `<b style='color:#60a5fa'>MEDIUM ROI (${roi.toFixed(1)}):</b> Fund via steady <b>15–20% health allocation</b> or incremental slices!`;
      return `<b style='color:#fbbf24'>LOW ROI (${roi.toFixed(1)}): LEAVE IT ALONE!</b> Cold / high-effort code rarely repays rewrite cost — document &amp; move on!`;
    }
  },
  exercises: [
    [
      "An ugly admin panel written in jQuery 6 years ago hasn't had a bug or feature request in 2 years. Should you rewrite it in React?",
      "What's the interest rate?",
      "Cold code = 0 ROI.",
      "**No!** Working **low-interest cold debt** costs almost nothing today — spending 3 weeks rewriting it wastes capacity better spent on hot high-interest code!"
    ],
    [
      "Why do PMs almost always reject *'We need to pause all features for Q2 to clean up tech debt'*?",
      "What's missing from that pitch?",
      "Cost, options & slices.",
      "No **quantified business cost**, no **bounded incremental slice**, and zero roadmap delivery! Pitch **small targeted ROI wins** or **15–20% steady capacity**."
    ],
    [
      "What happens if you secretly turn a 2-day ticket into a 2-week refactor without telling PM?",
      "Consider long-term relationship.",
      "Trust erosion.",
      "It **destroys PM trust** in engineering estimates — making it *harder* to fund real debt later! Be transparent and agree on bundled scope openly."
    ]
  ],
  myths: [
    ["Good engineers push to eliminate 100% of tech debt.", "False — **zero debt is often over-engineering!** Pay **high-interest hot debt**; leave cold code alone."],
    ["Ask for a 1-quarter feature freeze to fix everything at once.", "False — almost always stalls or gets rejected; pay down **incrementally**."],
    ["Pitch debt as 'modern best practices' and 'cleaner code'.", "False — translate into **feature speed, outages, LCP/revenue, security, and onboarding**!"],
    ["Taking any shortcut to ship faster is unprofessional.", "False — **prudent, deliberate, tracked debt** to validate an MVP is often smart!"],
    ["Keep a giant backlog of 300 tech-debt tickets.", "False — keep a crisp **5–10 item Debt Ledger** tied to real hotspots."]
  ],
  mistakes: [
    "Rewriting untouched working legacy code just because it's old.",
    "Hiding refactors inside unrelated feature tickets without PM visibility.",
    "Forgetting to share **before/after ROI numbers** after completing a paydown.",
    "Never tracking deliberate MVP shortcuts (they quietly become permanent!)."
  ],
  say: "I approach tech debt as an investment portfolio, not a crusade for perfect code. First, I separate high-interest debt in hot, frequently changed files causing outages, slow PRs, or customer pain from cold, ugly legacy code that works fine and rarely changes — proudly leaving cold code alone. Second, I never pitch 'cleaner code' or ask for a blind quarterly feature freeze; I translate debt into business language like extra engineering days per feature, P1 incidents, LCP conversion loss, or security risk, keeping a crisp 5-to-10-item debt ledger. Third, I pick the lightest funding model that fits: Boy Scout cleanups in normal PRs, bundling direct blockers into upcoming feature estimates, reserving a steady 15 to 20 percent allocation for ongoing health and upgrades, and proposing standalone projects only for proven high-ROI slices delivered incrementally. Finally, I never hide secret refactors inside small tickets, and I always report concrete before-and-after metrics back to PM so funding the next paydown gets easier.",
  follow: [
    "I also mention deliberate prudent debt from Fowler's quadrant — sometimes taking a small, documented shortcut to validate an uncertain product bet is genuinely the smartest engineering choice, as long as we track it and set a revisit trigger.",
    ["How do you find **tech-debt hotspots** objectively?", "Combine **git commit frequency** (most-changed files) with **bug/incident counts** and **PR cycle time** — cold untouched files drop to the bottom!"],
    ["What is the **Boy Scout Rule**?", "Leave the code you already touched **just slightly cleaner** inside normal PRs — zero giant risky rewrites."],
    ["Why **report before/after ROI** to leadership?", "Numbers like *'CI dropped 22m → 4m'* or *'promo launches went 9 days → 2 days'* prove debt investment pays off and unlock future funding!"],
    ["When IS a **standalone tech-debt project** justified?", "When systemic drag (broken build, unsupported framework security EOL, severe LCP/reliability hit) exceeds what 15–20% or feature bundling can solve!"]
  ],
  check: [
    ["Should you rewrite an **untouched, bug-free 6-year-old file** just because it uses old syntax?", "**NO** — low-interest **cold debt** has near-zero ROI; focus on **hot high-interest** files!"],
    ["What language gets **tech debt funded** by product & business leaders?", "**Business outcomes**: feature delivery speed, outages/MTTR, LCP/conversion, security risk, onboarding!"]
  ],
  quiz: [
    ["Name **3 practical ways to fund** tech-debt paydown (without a full freeze).", "**Boy Scout Rule**, **bundling w/ roadmap features**, **15–20% steady capacity** (+ selective high-ROI projects)!"],
    ["What makes a tech-debt item **high-interest**?", "Lives in a **hot frequently-edited file** causing repeated bugs, slow PRs, or outages!"],
    ["Why shouldn't you **sneak a 2-week refactor** into a 2-day ticket?", "**Destroys PM trust** in engineering estimates — negotiate bundled scope transparently!"],
    ["What should you share **after** finishing a funded debt project?", "**Concrete before/after ROI metrics** (CI time, incident drop, feature turnaround)!"]
  ],
  keys: [
    "**Hot > Cold:** pay **high-interest hotspots** (`git churn × pain`); **skip cold working code**!",
    "**Speak business:** days/feature, incidents, LCP/revenue, security — **never 'clean code'!**",
    "**Match funding model:** Boy Scout | bundle w/ feature | **15–20% steady** | bounded ROI project (**no freeze!**).",
    "**Build trust:** be transparent (no hidden rewrites!) + **broadcast before/after ROI metrics**!"
  ],
  moreKeys: [
    "Keep a **5–10 item Debt Ledger**, not 300 stale Jira tickets.",
    "Prudent, deliberate, **tracked** MVP debt can be smart!"
  ],
  rule: "Pay down the leaks that slow you down every week, leave the ugly shed alone, and always show the receipt afterward.",
  portal: {
    good: [
      "Prioritize **hot high-interest debt** (`churn × pain / effort`); **skip cold working legacy**. Translate into **speed, outages, revenue**!",
      "Use **Boy Scout**, **feature bundling**, **15–20% capacity**, or bounded slices (no freeze!). Always report **before/after ROI**!"
    ],
    code: {
      lang: "js",
      tags: ["staff", "prioritization", "communication"],
      src: "const roi = (weeklyChurn * businessPain) / effortDays; // fix hot, skip cold!"
    }
  }
});
