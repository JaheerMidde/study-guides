registerGuide("migration", {
  id: "migration",
  track: "staff",
  order: 6,
  level: "Hard",
  title: "How would you lead a large migration?",
  concepts: ["staff", "architecture", "migration", "leadership"],
  goal: "You will be able to **lead a large frontend migration end-to-end without stopping product delivery** — **proving the business pain with numbers, running a production pilot slice, automating with codemods + Golden Path, enforcing a ratchet, tracking burn-down, and *actually deleting the old system*!**",
  expects: "Signature Staff-level leadership question! Interviewers check **BOTH tech & people**: *why now* (metrics!), **avoiding big-bang freezes**, **incremental Strangler Fig + pilot slice**, **making the new way easier (`codemods`, templates, docs)**, **handling stalled halfway migrations (the #1 real-world failure!)**, and **finishing by deleting the old path**!",
  ask: [
    "How would you **lead a large migration** (e.g., JS→TS, Pages→App Router, Webpack→Vite, CRA→Next, design system v2→v3)?",
    "How do you keep **product teams moving forward** instead of resisting the migration?",
    "What do you do when a migration **stalls at 60% complete** for 6 months?"
  ],
  words: [
    ["Incremental migration (Strangler Fig)", "Replacing a legacy system **one small reversible slice at a time** while product features keep shipping daily!"],
    ["Big-bang rewrite trap", "Freezing features for 6–12 months to rewrite everything — almost always slips, misses edge cases, or gets cancelled!"],
    ["Baseline metric", "Hard before-number (**CI `24m`, LCP `4.1s`, 8 outages/yr**) proving *why* the migration exists and *when* it succeeded."],
    ["Pilot slice", "First **small, real, low-risk slice shipped ALL the way to production** — exposes hidden surprises while cheap!"],
    ["Golden Path & Codemods", "Starter templates, **AST codemods (`jscodeshift`)**, clear migration docs, and CI checks making the new way **easier than the old**!"],
    ["Ratchet ('stop the bleeding')", "ESLint/CI rule blocking **brand-new usage of the old pattern** while allowlisting existing legacy files."],
    ["Rollout & Rollback lever", "Feature flags / edge routing allowing instant **`< 60s` revert** back to the old path if production metrics dip."],
    ["The 60% stall trap", "Migrations stall in the **long messy tail** after early adopters finish and interest moves on — requires **executive milestone, dedicated sweep, or ownership**!"],
    ["Dual-maintenance tax", "Running **old + new systems side by side** costs *more* than either alone — finish and **delete the old path!**"],
    ["Burn-down dashboard", "Live automated count (`legacy files: 412 → 188 → 0`) giving visibility without shaming teams!"],
    ["Decommission / Delete step", "Removing the old library, CI config, dead flags, and compat shims — **a migration is NOT done until the old code is deleted!**"],
    ["Executive / EM sponsor", "Aligned sponsor securing final tail capacity when product roadmaps try to leave the last 20% rotting forever."]
  ],
  like: [
    "Renovating a busy hotel that stays open every night",
    "Never kick out every guest for a year — and never leave the scaffolding up forever after repainting!",
    [
      ["Pilot slice", "Renovating **one quiet corner room first** to discover surprises while cheap."],
      ["Incremental + rollback", "One floor at a time — keeping **old room keys working** until the new locks pass inspection!"],
      ["Deleting the old path", "**Taking down the scaffolding!** Many teams celebrate at 80% and live inside two hotels forever."]
    ]
  ],
  flow: [
    "**1. Prove the pain & get alignment:** baseline metrics (**speed, bugs, cost, EOL**) + crisp **RFC** + **non-big-bang plan**",
    "**2. Pilot ONE real slice to prod:** small, low-risk, reversible (**feature flag / edge switch**) — learn & document every trap!",
    "**3. Scale w/ DX leverage:** **AST codemods**, Golden Path templates, **peer champions**, **office hours**, & **ratchet (block new old-code!)**",
    "**4. Track burn-down & fight the 60% stall:** automated progress chart + handle final gnarly tail explicitly (**dedicated sweep / EM OKR!**)",
    "**5. Delete the old system:** remove old deps, configs, shims, & celebrate **before/after ROI!**"
  ],
  who: ["Metrics + RFC", "1 prod pilot", "Codemods + ratchet", "Beat the 60% stall", "Delete old path!"],
  read: "**Prove the pain in numbers, ship one pilot slice to prod, automate the middle with codemods & a ratchet, and *never* declare victory until the old system is deleted!**",
  explain: [
    "Most large migrations fail in one of **two classic ways**: **(1) Big-bang rewrite** — freezing product delivery for 9 months until leadership loses patience and cancels it, or **(2) Stopping at 60–80% complete** — leaving teams paying the **dual-maintenance tax** of two frameworks, two build configs, and two mental models forever! Great Staff engineers avoid both by designing migrations around **small reversible slices + clear exit criteria**.",
    "**Execute in 5 disciplined phases:** **(1) Baseline & RFC** — quantify *why now* (EOL security risk, CI `24m`, LCP `4.2s`, onboarding pain) and define *done*. **(2) Pilot ONE real slice all the way to production** behind a rollback flag/seam — exposing real surprises (SSR, auth, Safari, analytics!) while blast radius is tiny. **(3) Make the new path effortless** — build **codemods** (automating 80% of edits!), starter guides, office hours, peer champions, and a **ratchet blocking new old-pattern code**.",
    "**(4) Beat the dreaded 60% stall** — once easy early adopters finish, only the scary edge cases remain! Keep a live **burn-down counter**, surface the remaining dual-maintenance cost honestly to EMs/PMs, reserve a **dedicated sweep** (or pair platform engineers directly on the gnarly tail), and celebrate milestones. **(5) Finish the job:** uninstall the old package, delete legacy configs/flags, verify final before/after metrics, and broadcast the ROI!"
  ],
  steps: [
    [
      "Prove the problem with **hard baseline numbers** + short RFC",
      "Measure current pain (build mins, bundle KB, incident count, security EOL date). Write a 2–4 page **RFC** defining explicit **Done criteria**.",
      "A shiny new framework is **never** a goal by itself — tie it to real outcomes!"
    ],
    [
      "Ship **1 low-risk pilot slice all the way to production**",
      "Never stop at a localhost demo — take one real route/package through **CI, SSR, auth, telemetry, rollout & rollback**.",
      "Real prod surprises surface while fixing them costs hours instead of months."
    ],
    [
      "Make the new way **easier than the old** (DX leverage)",
      "Provide **AST codemods (`jscodeshift` / `ts-morph`)**, templates, clear recipes, and short drop-in **office hours**.",
      "Teams move enthusiastically when migration feels like a gift instead of homework!"
    ],
    [
      "Turn on a **ratchet** & automated **burn-down dashboard**",
      "Block **new files/imports** using the old pattern immediately; publish an automated weekly count (`412 → 188 → 0`).",
      "Freezes old-system growth on Day 1 without blocking active product sprints!"
    ],
    [
      "Plan for the **60% stall** (the gnarly final tail!)",
      "Expect the last 20% to hold the hardest edge cases. Staff a small **tiger-team sweep**, convert holdouts 1:1, and get **EM OKR backing** to finish.",
      "Prevents living with **two systems for the next 3 years**!"
    ],
    [
      "**Delete the old path** & broadcast **before/after ROI**",
      "Remove legacy deps, dead flags, ESLint allowlists, and docs; confirm metrics improved (`CI 24m → 4m`, `0` incidents); thank participating teams publicly!",
      "A migration is **ONLY complete** once the old code is gone from `package.json`!"
    ]
  ],
  detail: {
    gives: "Zero-freeze modernization, fast safe rollback at every step, clean team adoption, and zero zombie dual-maintenance.",
    not: "Don't migrate **just to be modern** — if the existing stack is fast, supported, and healthy, **skip the migration**!"
  },
  tables: [
    {
      at: 4,
      title: "Why migrations fail vs how Staff engineers finish them",
      head: ["Trap", "Symptom", "Fix"],
      rows: [
        ["**No baseline metric**", "Nobody agrees if it worked", "Measure **before** starting (CI, LCP, bugs, EOL)"],
        ["**Big-bang freeze**", "Stalls / cancelled after 6 months", "**Incremental pilot → vertical slices**"],
        ["**Manual grunt work**", "Product teams ignore migration", "**AST codemods + starter PRs + office hours**"],
        ["**No ratchet**", "New old-code grows faster than cleanup!", "CI blocks **new** legacy usage on Day 1"],
        ["**Stopping at 75%**", "Two frameworks forever (**dual tax!**)", "Dedicated tail sweep + **DELETE old dep!**"]
      ],
      note: "The hardest part of almost every migration isn't Phase 1 — it's **deleting the last 20%**!"
    }
  ],
  more: {
    4: {
      how: "Model a **migration ratchet + burn-down check** tracking legacy usage down to **`0`**:",
      lang: "js",
      code: "function migrationStatus(currentCount, previousCount) {\n  if (currentCount > previousCount) return 'FAIL: new legacy usage added (ratchet!)';\n  if (currentCount === 0) return 'DONE: safe to uninstall old dependency!';\n  return \`OK: burned down \${previousCount - currentCount} (\${currentCount} left)\`;\n}\nconsole.log(migrationStatus(42, 40));\nconsole.log(migrationStatus(35, 40));\nconsole.log(migrationStatus(0, 5));",
      out: "FAIL: new legacy usage added (ratchet!)\nOK: burned down 5 (35 left)\nDONE: safe to uninstall old dependency!",
      see: "One tiny CI gate guarantees legacy count **can ONLY move downward** — until **`0` unlocks deletion!**",
      trade: "Pair with a quick escape-hatch comment/flag only for genuine P0 hotfixes!"
    }
  },
  staff: [
    "**Don't forget the rollback lever on *every* slice!** Keep the old route/flag alive until each slice soaks cleanly in prod — **never delete the bridge before checking the new road holds traffic**.",
    "**Avoid mixing migrations with feature redesigns!** Migrating **Webpack→Vite AND React 17→19 AND new UI design** at once triples debug surface — **change one axis at a time!**",
    "**Codemods convert the boring 80%, humans solve the weird 20%:** don't waste 3 weeks perfecting a codemod for 4 edge files — automate the common case and hand-migrate the last 4!",
    "**Keep the final deletion PR on the roadmap *from Day 1*:** assign an explicit owner & milestone for removing the old package so leadership remembers it's part of *done*!"
  ],
  deeper: {
    titles: [
      "**Pilot slice → Codemods → Ratchet → Tail Sweep → Delete**",
      "Why **changing 2 things at once** (rewrite + redesign) explodes risk",
      "Unsticking a migration **stalled at 60–80%**",
      "Knowing when **NOT to migrate** at all!"
    ],
    next: ["staff-influence-without-authority", "staff-rfc-design-doc", "migrate-monolith-to-mfe"]
  },
  practice: {
    title: "5-phase migration roadmap",
    after: 1,
    points: [
      ["Baseline & Pilot", "Hard numbers + RFC → ship **1 real slice to prod** w/ rollback."],
      ["Automate & Ratchet", "**Codemods**, Golden Path, **block new legacy code** (burn-down!)."],
      ["Beat stall & Delete", "Staff the **final 20% tail** → **uninstall old dep** → share ROI!"]
    ]
  },
  senior: {
    layers: {
      title: "Large migration lifecycle",
      head: ["Phase", "Deliverable", "Exit gate"],
      rows: [
        ["1. Frame", "Baseline metrics + short RFC", "Aligned *why now* & *done*"],
        ["2. Pilot", "1 real prod slice + rollback flag", "Prod parity verified (LCP/errors)"],
        ["3. Scale", "Codemods, docs, champions, **ratchet**", "0 new legacy usage added"],
        ["4. Tail (60→100%)", "Burn-down + dedicated sweep / OKR", "Legacy count **`= 0`**"],
        ["5. Finish", "**Delete old deps/configs/flags**", "Before/after ROI published!"]
      ],
      note: "Rule: **change ONE axis at a time** — don't bundle a visual redesign into an infra migration!"
    },
    groups: [
      [
        "Non-obvious failure mode",
        [
          ["Migration stalled at 70%", "Two active systems cost **more than either alone** — escalate the *carrying cost* calmly to get a **dedicated final sweep** to delete the old path!"]
        ]
      ]
    ],
    measure: [
      "**Track:** automated **legacy burn-down count**, new-regression rate on migrated slices, rollback count, and **final before/after ROI** (CI/LCP/bugs)."
    ],
    code: {
      lang: "text",
      src: "Phase 1: Measure pain (CI 24m) & write RFC\nPhase 2: Pilot 1 real slice to prod (w/ instant rollback)\nPhase 3: Codemods + Golden Path + Ratchet (block new old-code)\nPhase 4: Burn down last 20% tail (EM-backed sweep)\nPhase 5: DELETE old package & share ROI (CI 4m!)",
      see: "Complete playbook from **problem statement → scaffolding removed**!"
    },
    add: "Senior engineers **prove pain with metrics before starting**, avoid **big-bang freezes & multi-axis redesigns**, **pilot 1 real prod slice with rollback**, automate with **codemods + ratchet + burn-down**, explicitly **unstuck the 60% stall**, and **define Done as deleting the old system**."
  },
  sources: [
    ["Martin Fowler: Strangler Fig Application", "https://martinfowler.com/bliki/StranglerFigApplication.html"],
    ["Will Larson: Migrations (An Elegant Puzzle / StaffEng)", "https://lethain.com/migrations/"]
  ],
  code: `// Focused codemod-vs-manual ROI helper + ratchet guard
function planMigration(totalFiles, patternCoveragePct) {
  const automated = Math.round(totalFiles * patternCoveragePct);
  const manual = totalFiles - automated;
  return {
    automated,
    manual,
    strategy: patternCoveragePct >= 0.6 ? "Write codemod for bulk + hand-fix tail" : "Migrate manually slice-by-slice",
  };
}

console.log(planMigration(400, 0.8));
console.log(planMigration(25, 0.3));`,
  walk: [
    "At **400 files / 80% uniform pattern**, a codemod handles **320 files** in minutes while humans handle the weird 80!",
    "At **25 files**, writing a clever AST codemod wastes more time than simply migrating slice by slice.",
    "Always pair with a **ratchet CI rule** so remaining count moves strictly downward.",
    "Finish by **deleting the old dependency** and verifying zero stale imports remain!"
  ],
  blocks: {
    main: ["js", "Codemod vs manual migration planner"],
    intro: "And remember the **Golden Rule of Scope during Migrations**:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "One axis at a time (cuts debug time by 5x!)",
        src: "BAD:  Webpack->Vite + React 17->19 + Tailwind rewrite + redesign ALL AT ONCE\nGOOD: Ship Webpack->Vite parity FIRST -> soak -> THEN React 18 -> 19!",
        notes: [
          "When something breaks in prod, you immediately know **which single change caused it**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pct", label: "Current migration progress %", min: 0, max: 100, step: 10, value: 60 },
      { id: "ratchet", label: "Ratchet ON (block new legacy)? (0=off, 1=on)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.pct === 100) return "<b style='color:#4ade80'>100% READY TO FINISH:</b> <b>Delete old packages, configs, flags &amp; allowlists</b> → publish before/after ROI!";
      if (!v.ratchet) return `<b style='color:#f87171'>LEAKING BUCKET (${v.pct}%):</b> New PRs keep adding legacy code faster than you migrate — turn on a <b>CI ratchet!</b>`;
      return v.pct >= 60 && v.pct < 90
        ? `<b style='color:#fbbf24'>60–80% STALL ZONE (${v.pct}%):</b> Easy wins done — run a <b>dedicated tail sweep</b> &amp; align EM capacity to finish deleting old path!`
        : `<b style='color:#60a5fa'>HEALTHY RAMP (${v.pct}%):</b> Ratchet holding, burn-down shrinking — keep slices small &amp; reversible!`;
    }
  },
  exercises: [
    [
      "Why is a migration **NOT finished** when `90%` of files use the new framework?",
      "What costs continue while that last `10%` lingers?",
      "Dual-maintenance tax.",
      "You still pay for **two builds, two deps, larger bundles, confusing onboarding, and security patches** on *both* systems! Done = **old path deleted**."
    ],
    [
      "Your team's JS→TS migration stalled at **65% for 6 months**. How do you unstick it?",
      "Name 3 concrete levers.",
      "Ratchet + sweep + sponsor.",
      "1. **Ratchet** (block new JS files). 2. Quantify the **carrying cost** to EMs. 3. Run a **dedicated tail sweep / pairing sprint** (+ codemods) to hit `0` and delete old configs!"
    ],
    [
      "Why shouldn't you combine **a framework upgrade AND a full UI redesign** inside one migration?",
      "What happens when a checkout bug hits production?",
      "Debugging ambiguity.",
      "You can't tell whether the bug came from the **new framework** or the **new design** — **migrate 1 axis at a time with parity checks**!"
    ]
  ],
  myths: [
    ["A big-bang feature freeze is the fastest way to migrate.", "False — routinely slips, misses subtle prod edges, and gets cancelled! Go **incremental**."],
    ["Migration is done once new features use the new tool (ignore the old 20%).", "False — **dual-maintenance costs more than either system alone**! Finish & delete."],
    ["Perfect a codemod to automate 100.0% of every file.", "False — automate the **easy ~80%**, hand-migrate the weird **20%** cleanly!"],
    ["Bundle the UI redesign with the tech migration to save time.", "False — **one axis at a time** keeps diffs reviewable and rollbacks safe."],
    ["Start migrating right away just because the old tool feels dated.", "False — quantify **real pain first** (EOL, speed, bugs, hiring) — sometimes *don't* migrate!"]
  ],
  mistakes: [
    "No baseline metric to prove success afterward.",
    "Stopping the pilot at `localhost` instead of taking 1 real slice to production.",
    "No CI ratchet (new PRs quietly undo progress!).",
    "Never scheduling the final deletion PR on the roadmap."
  ],
  say: "To lead a large migration without halting product delivery, I run five disciplined phases. First, I quantify the real business pain with baseline metrics — build minutes, bundle size, outage count, or security EOL — and write a short RFC defining explicit done criteria. Second, I avoid big-bang freezes and multi-axis redesigns by piloting one small, real slice all the way to production behind a reversible flag or routing seam to catch surprises while they're cheap. Third, I lower switching cost with AST codemods for the bulk 80 percent, Golden Path templates, office hours, and a CI ratchet blocking any brand-new legacy usage while tracking an automated burn-down chart. Fourth, I actively plan for the classic 60-to-80-percent stall — surfacing the ongoing dual-maintenance cost to EMs and running a dedicated sweep for the gnarly tail. Finally, I never declare victory until the old packages, configs, and flags are deleted and before-and-after ROI metrics are shared back with the org.",
  follow: [
    "I always remind myself that the hardest part of most migrations isn't the pilot — it's keeping momentum through the final 20 percent so teams don't live with two competing systems forever.",
    ["Why take the **pilot all the way to production**?", "Local demos hide **SSR, CDN caching, auth, analytics, and Safari edge cases** — prod proves the seam is truly safe!"],
    ["How do you handle **a team adding new legacy code mid-migration**?", "Enable a **CI ratchet** allowlisting only existing files so every **new** file uses the new standard automatically."],
    ["What if a **codemod fails on 15% weird edge files**?", "Totally normal! Automate the clean **~80%** and pair/hand-migrate the tricky tail rather than spending weeks perfecting the script."],
    ["When is a **migration truly DONE**?", "When **`0` legacy usages remain**, the **old dependency/config is deleted**, and **before/after ROI** is published!"]
  ],
  check: [
    ["When is a **large migration** actually **done**?", "ONLY when the **old system/dependency/config is completely deleted** (stopping at 80% leaves dual-maintenance cost!)!"],
    ["What CI mechanism stops **new legacy code** from creeping back in mid-migration?", "A **ratchet** (allowlist old files; block any **new** usage of the legacy pattern)!"]
  ],
  quiz: [
    ["What should **Phase 2** prove before scaling a migration to 10 teams?", "**1 small real pilot slice shipped ALL the way to production** (with instant rollback!)."],
    ["What is the **'60% stall trap'**?", "Momentum fades after early adopters finish, leaving the **hardest tail rotting in dual-maintenance** for years!"],
    ["Why avoid bundling a **UI redesign** inside a **framework migration**?", "Changing **one axis at a time** keeps regressions easy to isolate and roll back!"],
    ["How much of a migration should an **AST codemod** usually aim to automate?", "The clean bulk (**~70–85%**) — hand-migrate the weird tail cleanly!"]
  ],
  keys: [
    "**Baseline metrics + RFC** first (skip migrating healthy code!).",
    "**1 real prod pilot slice** + rollback — **change 1 axis at a time** (no big-bang freeze!).",
    "**Automate & lock:** **codemods** (~80%), Golden Path, **CI ratchet**, automated burn-down.",
    "**Finish strong:** beat the **60% stall** w/ dedicated sweep → **DELETE old system** → share ROI!"
  ],
  moreKeys: [
    "Put the **final deletion milestone** on the roadmap from Day 1.",
    "Celebrate teams hitting 100% publicly rather than shaming holdouts."
  ],
  rule: "Prove the pain, pilot one slice in prod, automate the middle, and don't stop until the scaffolding is down.",
  portal: {
    good: [
      "5 phases: **Baseline metrics + RFC** → **1 prod pilot** (rollback!) → **Codemods + ratchet** → **unstuck 60% stall** → **DELETE old path**!",
      "Avoid big-bang freezes & multi-axis redesigns; always publish **before/after ROI**!"
    ],
    code: {
      lang: "text",
      tags: ["staff", "architecture", "migration"],
      src: "Measure -> Pilot(prod) -> Codemod + Ratchet -> Tail sweep -> DELETE old dep!"
    }
  }
});
