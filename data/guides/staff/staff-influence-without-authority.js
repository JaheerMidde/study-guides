registerGuide("staff-influence-without-authority", {
  id: "staff-influence-without-authority",
  track: "staff",
  order: 4,
  level: "Hard",
  title: "Influence across teams without authority: standards, migrations and adoption",
  concepts: ["staff", "leadership", "communication", "dx"],
  goal: "You will be able to **drive adoption of standards, libraries, and migrations across teams you don't manage** — **starting by listening to their pain, making the right path the easiest path (golden paths + codemods!), winning 1 credible pilot team as proof, aligning incentives with EMs/PMs, and avoiding 'ivory-tower mandates'!**",
  expects: "Signature Staff-engineer interview question! Interviewers listen for **zero 'I just told them to use it'** energy — instead showing **empathy for other teams' deadlines, golden-path DX (`1-command` setup!), pilot proof with metrics, champions inside peer teams, executive sponsorship only as last-resort alignment, and crisp exit criteria**!",
  ask: [
    "How do you **influence multiple teams to adopt a new standard or tool** when **none of them report to you**?",
    "Why do **mandates and lint announcements** usually fail across engineering orgs?",
    "What do you do when **one team refuses to adopt**?"
  ],
  words: [
    ["Golden Path (Paved Road)", "Making the **recommended way the *fastest, easiest* way** (templates, defaults, CI, monitoring wired free!) — people choose it gladly!"],
    ["Ivory-tower architecture", "Mandating tools from an isolated platform room **without solving real product-team pain** — breeds resentment & workarounds!"],
    ["Early adopters / Pilot team", "1–2 respected teams willing to try the standard first — turning theory into **hard proof + happy advocates**!"],
    ["Peer champions", "Respected engineers *inside* each adopting team who advocate & answer local questions (scales way beyond 1 Staff dev!)."],
    ["Empathy / Listening tour", "Starting with 1:1 chats asking *'What hurts most in your deploy/UI flow today?'* **before** pitching your solution."],
    ["Friction removal (codemods)", "Doing the tedious migration grunt work yourself (scaffolds, **codemods**, docs, migration PRs) so teams say *yes* easily!"],
    ["Incentive alignment", "Connecting adoption straight to **what that team's EM & PM already care about** (fewer pages, faster launches, hiring)!"],
    ["Ratchet (stop the bleeding)", "Enforcing the standard on **new files/PRs only** while leaving old code untouched until touched — zero surprise roadblocks!"],
    ["Opt-out escape hatch", "Letting teams skip the Golden Path *if* they have a real constraint (while owning their own maintenance!) — preserves trust!"],
    ["Social proof (metrics)", "Publishing concrete pilot wins (*'Team Checkout cut CI 18m → 4m & zero a11y P1s'*) — pulls other teams in naturally!"],
    ["Executive alignment", "Getting **shared OKRs / leadership backing** *after* consensus & proof — aligning competing Q3 priorities calmly (not weaponizing authority!)."],
    ["Adoption curve", "Innovators (pilot) → Early majority (easy win!) → Late majority (codemod + support) → Holdouts (1:1 understand real blocker!)."]
  ],
  like: [
    "Building a smooth paved highway next to a muddy dirt trail",
    "Never put up a 'No Dirt Road!' sign before actually paving the highway!",
    [
      ["Listening tour", "Asking drivers **where the potholes ruin their tires** before grabbing a shovel."],
      ["Golden Path + codemods", "**Paving the road smoothly** with free lighting, drainage & rest stops — drivers *choose* it!"],
      ["Pilot team proof", "Letting **one delivery fleet** shave 20 minutes off their route so the other 5 fleets *ask* for the map!"]
    ]
  ],
  flow: [
    "**1. Listen first (zero pitch!):** 1:1 tour asking teams what slows *them* down & co-designing constraints",
    "**2. Solve a real pain w/ a Golden Path:** starter template, CI, defaults, docs — **10× easier than DIY**!",
    "**3. Prove it on 1 respected Pilot team:** pair closely, fix sharp edges, capture **real before/after metrics**!",
    "**4. Lower switching cost:** ship **codemods**, office hours, starter PRs, and **peer champions** inside each team",
    "**5. Align incentives & ratchet:** enforce on **new code only** (stop bleeding!), escalate **only priority conflicts** via shared OKRs!"
  ],
  who: ["Listen first", "Golden Path DX", "1 pilot + proof", "Codemods + champions", "Ratchet new code"],
  read: "**Influence comes from making *their* life measurably better, not quoting best practices** — **listen → build the easy Golden Path → prove on 1 pilot → lower switching cost → ratchet new code!**",
  explain: [
    "**Why do cross-team mandates fail?** Because every product team is already drowning under their own Q3 OKRs — dropping a Slack message saying *'Everyone must switch to Tool X by Friday!'* reads as **unfunded extra work from an ivory tower**. Teams silently stall, build half-baked exceptions, or resent the platform group!",
    "Real influence without authority works like **product adoption**: **(1) Start with a listening tour** — ask each team's tech lead & EM what hurts *them*, so your solution actually fixes their pain and carries their fingerprints! **(2) Build the Golden Path** — make doing the right thing *easier* than doing it wrong (pre-configured template, CI, observability, a11y built in!). **(3) Prove it on 1–2 respected Pilot teams** — embed lightly, sand off rough edges, and publish **hard before/after metrics** (*social proof!*).",
    "**(4) Remove switching friction aggressively:** don't hand teams a 10-page migration doc and walk away — ship **automated codemods**, open their **first starter PR**, hold calm **office hours**, and nurture **local champions** inside peer squads. **(5) When one team still refuses**, get curious before escalating: *usually* they have a **hidden constraint, deadline collision, or real edge case your standard missed**! Fix the gap or align timeline priorities transparently with their EM/PM — and enforce standards gently with a **ratchet (new code only)**!"
  ],
  steps: [
    [
      "Run a **listening tour** before writing the proposal",
      "Ask 5 peer tech leads/EMs: *'What costs your team the most time/pages each week?'* Credit their ideas visibly inside the RFC!",
      "People **back what they helped shape** — destroys 'not invented here' resistance immediately."
    ],
    [
      "Build a **Golden Path** (easier than rolling their own!)",
      "Ship working defaults: template repo, TypeScript config, tests, telemetry, docs, and one-command setup — **not** just a slide deck of rules!",
      "Adoption skyrockets when choosing the standard **saves** a team 2 days."
    ],
    [
      "Win **1 credible Pilot team** & publish hard proof",
      "Pair directly with a respected product squad on a real production slice; share concrete numbers (*'LCP `-1.4s`', 'CI `19m → 4m`', '0 a11y P1s'*).",
      "Nothing converts skeptical peers faster than **another product team's real win**!"
    ],
    [
      "Lower switching cost (**codemods, starter PRs, office hours**)",
      "Automate 80% of tedious edits with AST **codemods**; send the first PR yourself; run short drop-in **office hours** + keep a crisp FAQ.",
      "Turns a scary '2-week rewrite' into a calm '20-minute review'!"
    ],
    [
      "Invest in **local champions** & a **ratchet**",
      "Grow 1 advocate inside each team (scales better than one Staff hero!). Enforce lint/CI **only on new/modified code** first (*stop the bleeding!*).",
      "Stops new debt immediately without blowing up everyone's active sprint."
    ],
    [
      "Handle **holdouts with curiosity**, then **align priorities**",
      "Ask *why* they're resisting — often it's a real missing feature or Q3 launch crunch! Adapt the standard OR negotiate timeline openly with EM/PM via **shared OKRs**.",
      "Preserves trust and leaves **escape hatches** when a genuine exception exists."
    ]
  ],
  detail: {
    gives: "Lasting voluntary adoption across 5–20 teams, cleaner org-wide standards, and high cross-team trust without pulling rank.",
    not: "Influence without authority is **NOT** manipulation or endless politics — it's **genuine product thinking applied to internal teams**!"
  },
  tables: [
    {
      at: 3,
      title: "Why mandates stall vs why Golden Paths spread",
      head: ["Dimension", "Ivory-tower Mandate ❌", "**Golden Path Influence ✅**"],
      rows: [
        ["Starting move", "Announce rule in `#engineering`", "**1:1 listening tour** + co-design"],
        ["Proof", "'Industry best practice'", "**1 Pilot team's before/after metrics**"],
        ["Switching cost", "Team does 100% grunt work", "**Codemods + starter PR + office hours**"],
        ["Rollout rule", "Big-bang deadline for all", "**Ratchet (new code first)** + escape hatch"],
        ["Holdout response", "Escalate to VP immediately", "**Curiosity first** → align OKR priorities"]
      ],
      note: "Always offer an **explicit opt-out** (*'Off the paved road means owning your own maintenance!'*) — keeps trust rock solid!"
    }
  ],
  more: {
    4: {
      how: "Model a **gentle ratchet check** (stops *new* violations without blocking legacy files during adoption!):",
      lang: "js",
      code: "function checkRatchet(changedFiles, violationsByFile, legacyAllowlist) {\n  return changedFiles.filter(f => violationsByFile[f] > 0 && !legacyAllowlist.has(f));\n}\nconsole.log('blocking new:', checkRatchet(\n  ['src/old-page.tsx', 'src/new-card.tsx'],\n  { 'src/old-page.tsx': 3, 'src/new-card.tsx': 1 },\n  new Set(['src/old-page.tsx'])\n));",
      out: "blocking new: [ 'src/new-card.tsx' ]",
      see: "**`old-page.tsx`** doesn't block today's hotfix, while **`new-card.tsx`** immediately adopts the new standard!",
      trade: "Pair with a **burn-down dashboard** so legacy allowlist shrinks cleanly quarter by quarter."
    }
  },
  staff: [
    "**Don't call a reluctant team 'stubborn' — 80% of holdouts found a REAL gap or deadline clash!** Listening first regularly turns your loudest skeptic into your strongest champion!",
    "**Keep the Golden Path *boring and supported*:** if a platform library breaks twice and has slow Slack support, teams abandon it fast — **DX reliability IS your authority!**",
    "**Make adoption visible (friendly scoreboards, NOT shaming!):** show `% migrated` & celebrate teams crossing 100% publicly — never name-and-shame lagging teams in exec chats!",
    "**Know when leadership alignment *is* right:** when two teams agree the migration matters yet genuinely lack Q3 bandwidth, calmly help their EMs/VPs trade **1 explicit roadmap item** for it!"
  ],
  deeper: {
    titles: [
      "Building a **Golden Path (Paved Road)** people *want* to use",
      "Using **1 Pilot team + hard metrics** as social proof",
      "**Codemods, starter PRs & peer champions** to slash switching cost",
      "Turning **holdouts into co-designers** (curiosity before escalation!)"
    ],
    next: ["staff-rfc-design-doc", "migration", "staff-mentoring-code-review"]
  },
  practice: {
    title: "5-step influence playbook",
    after: 1,
    points: [
      ["Listen + Co-design", "1:1 chats first — solve **their** real pain & credit their feedback."],
      ["Prove + Lower cost", "**1 Pilot team + metrics**, **Golden Path**, **codemods + starter PR**."],
      ["Ratchet + Align", "Enforce on **new code only**; get curious about holdouts before OKR escalation!"]
    ]
  },
  senior: {
    layers: {
      title: "Cross-team adoption playbook",
      head: ["Phase", "Action", "Key unlock"],
      rows: [
        ["1. Listen", "1:1s w/ peer TLs/EMs", "Co-ownership & real requirements"],
        ["2. Pave", "Working Golden Path + defaults", "Right way = **easiest way**"],
        ["3. Prove", "1 Pilot team + **real metrics**", "Credible social proof"],
        ["4. Scale", "**Codemods**, starter PR, champions", "Tiny switching cost"],
        ["5. Finish", "**Ratchet** + OKR alignment", "Zero zombie dual-maintenance"]
      ],
      note: "Keep a **transparent opt-out escape hatch** — prevents resentment when genuine constraints exist!"
    },
    groups: [
      [
        "Non-obvious escalation rule",
        [
          ["Escalate **priorities**, never **people**", "Go to leadership saying *'Team B agrees this matters, we just need to swap 1 Q3 item'*, **NOT** *'Team B won't obey!'*"]
        ]
      ]
    ],
    measure: [
      "**Track:** `% new code` on Golden Path, pilot before/after KPIs, codemod automation %, migration burn-down, and developer satisfaction score."
    ],
    code: {
      lang: "text",
      src: "When a team says NO:\n  1. Ask privately: 'Deadline clash, missing capability, or unclear ROI?'\n  2. Fix missing capability (or trim scope to a ratchet!)\n  3. If pure priority conflict -> align EMs/PMs on ONE traded item!",
      see: "Zero ego, zero blame, steady org-wide adoption!"
    },
    add: "Senior engineers **never mandate from an ivory tower** — they **run listening tours, co-design Golden Paths, prove value on 1 pilot w/ metrics, remove switching friction via codemods & starter PRs, grow local champions, ratchet new code, handle holdouts with curiosity, and escalate *priorities* (never people!)**."
  },
  sources: [
    ["Will Larson: Staff Engineer — Creating Alignment & Driving Migrations", "https://staffeng.com/"],
    ["Charity Majors / Spotify Engineering: Golden Paths (Paved Roads)", "https://engineering.atspotify.com/2020/08/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem/"]
  ],
  code: `// Simple adoption-curve readiness tracker (celebrate progress, never shame!)
function adoptionSummary(teams) {
  const done = teams.filter(t => t.pct >= 100).length;
  const active = teams.filter(t => t.pct > 0 && t.pct < 100).length;
  const blocked = teams.filter(t => t.blockedReason).map(t => \`\${t.name}: \${t.blockedReason}\`);
  return { done, active, total: teams.length, blocked };
}

console.log(adoptionSummary([
  { name: "Checkout", pct: 100 },
  { name: "Search", pct: 65 },
  { name: "Billing", pct: 0, blockedReason: "PCI audit freeze until May" },
]));`,
  walk: [
    "Highlights **completed champions (`Checkout`)** for social proof instead of shaming lagging teams.",
    "Surfaces **`Billing`'s real constraint** (`PCI audit freeze`) so you adjust the timeline empathetically!",
    "Keep a single visible burn-down chart tied to **real metrics** (not just vanity `%`!).",
    "Celebrate completion and **delete the old path** so teams don't drift back."
  ],
  blocks: {
    main: ["js", "Non-shaming cross-team adoption tracker"],
    intro: "Compare how you **frame a holdout team** to leadership:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Blame escalation (destroys trust!) vs Priority alignment (wins!)",
        src: "BAD:  'Team Billing refuses to adopt our new standard — make them do it!'\nGOOD: 'Team Billing supports the standard after their May PCI audit; we need\n       to confirm whether it slots into June or waits for Q3.'",
        notes: [
          "You gain **allies**, not quiet saboteurs!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "dx", label: "Golden Path DX (0=10-page doc only, 1=codemod + template)", min: 0, max: 1, value: 1 },
      { id: "pilot", label: "Pilot proof metrics? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "ratchet", label: "Enforce on (0=all legacy day 1, 1=new code ratchet)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.dx) return "<b style='color:#f87171'>STALLS OUT!</b> A mandate doc with high switching cost triggers silent workarounds — build <b>codemods + templates!</b>";
      if (!v.pilot) return "<b style='color:#fbbf24'>SLOW ADOPTION:</b> Peer teams wait to see proof — partner with <b>1 respected pilot team first!</b>";
      return v.ratchet
        ? "<b style='color:#4ade80'>HIGH ORGANIC ADOPTION!</b> Proven pilot, easy Golden Path, gentle ratchet on new code — teams pull it in willingly!"
        : "<b style='color:#fbbf24'>FRICTION WARNING:</b> Blocking legacy files on Day 1 derails sprints — <b>ratchet new code only first!</b>";
    }
  },
  exercises: [
    [
      "Why do **engineering mandates** sent from a platform team usually stall or create workarounds?",
      "Who pays the migration cost?",
      "Unfunded friction.",
      "Teams already have full OKRs — a mandate dumps **unfunded effort** with no proof it solves *their* pain! Build a **Golden Path + pilot proof + codemods** first."
    ],
    [
      "One respected team still **refuses** to adopt your new testing tool. What is your **very first** step?",
      "Escalate to VP right away?",
      "1:1 curiosity.",
      "Sit down **1:1 and listen**! Most holdouts have a **real missing capability, deadline crunch, or valid edge case** — solving it often turns them into your best champion!"
    ],
    [
      "How does a **ratchet** help drive adoption smoothly across 10 busy teams?",
      "What files must follow the new rule today?",
      "New code only.",
      "Allowlist existing legacy files so **active PRs stay unblocked**, while **every *new* file/module** must use the standard immediately — stops new debt effortlessly!"
    ]
  ],
  myths: [
    ["With a strong VP mandate, teams adopt cleanly without friction.", "False — produces **malicious compliance** & resentment! **Earn adoption** via real value + low DX cost."],
    ["Publish the RFC alone and let teams figure out their own migration.", "False — **codemods, starter PRs, and office hours** are what actually move the needle!"],
    ["Holdouts are just lazy or resistant to change.", "False — **80% of the time they hit a real constraint or edge case** your design missed!"],
    ["Ban all opt-outs from the Golden Path.", "False — a transparent **escape hatch** (with owned maintenance) protects trust & innovation."],
    ["A Staff engineer should personally review every single migration PR.", "False — cultivate **local champions** inside peer teams so adoption scales without becoming a bottleneck!"]
  ],
  mistakes: [
    "Designing standards in an isolated platform room with zero product-team input.",
    "Naming-and-shaming lagging teams on exec dashboards.",
    "Escalating *people* instead of calmly aligning *priorities & OKRs*.",
    "Abandoning the Golden Path once shipped (poor docs/support kills trust!)."
  ],
  say: "When I need teams who don't report to me to adopt a standard or migration, I never start with a mandate or an announcement — I treat adoption like a product. First, I run a 1:1 listening tour with peer tech leads and EMs to learn what actually slows them down, co-designing constraints so their fingerprints are on the proposal. Second, I build a Golden Path that makes the right way the easiest way — working templates, defaults, CI, and telemetry built in. Third, I partner with one or two respected pilot teams on a real slice, fix every rough edge, and publish hard before-and-after metrics as social proof. Fourth, I lower switching cost aggressively with automated codemods, starter PRs, office hours, and local peer champions inside each squad — enforcing the rule as a ratchet on new code first so active sprints aren't blocked. When a team still pushes back, I get curious 1:1 before ever escalating — and if it's purely a bandwidth clash, I align priorities calmly with their EM and PM around shared OKRs rather than blaming people.",
  follow: [
    "I also keep an honest opt-out escape hatch: teams with a genuine constraint can step off the paved road as long as the trade-off is explicit and they own maintenance — which ironically keeps voluntary adoption high.",
    ["What is a **Golden Path / Paved Road**?", "An opinionated, **well-supported default** where CI, observability, security, and templates come pre-wired so choosing the standard **saves time immediately**!"],
    ["Why grow **local peer champions**?", "One Staff engineer can't answer 10 teams' daily questions — champions give each squad local ownership and feedback back to you."],
    ["Difference between **escalating people** vs **escalating priorities**?", "'Make Team B obey' creates enemies; *'Team B agrees it matters after May — which item should we trade?'* solves the real constraint constructively!"],
    ["How do you know adoption is **actually working**?", "Teams **voluntarily ask** to onboard, new code follows the ratchet cleanly, and **before/after metrics** (speed, bugs, pages) genuinely improved!"]
  ],
  check: [
    ["What is a **Golden Path (Paved Road)**?", "Making the **recommended standard the *fastest, easiest* default** (templates, defaults, CI & docs wired free)!"],
    ["When one team pushes back on adoption, what do you do **FIRST**?", "Have a **curious 1:1 conversation** to uncover hidden constraints, missing capabilities, or deadline clashes — **never** escalate blindly!"]
  ],
  quiz: [
    ["How do you slash **switching cost** so busy teams say *yes* to a migration?", "Ship **automated codemods**, open their **first starter PR**, and host short **office hours**!"],
    ["What proves your standard **works in real life** before asking 8 more teams?", "**1–2 respected Pilot teams** publishing concrete **before/after metrics**!"],
    ["What stops legacy files from **blocking active sprints** while still stopping new debt?", "A **ratchet** (enforce the new rule strictly on **new/changed code** first!)."],
    ["What should you **escalate to leadership** when bandwidth truly conflicts?", "**Priorities / OKR trade-offs** (*not* blaming teammates!)."]
  ],
  keys: [
    "**Listen first & co-design** — zero ivory-tower announcements; people back what they helped shape.",
    "**Golden Path DX + 1 Pilot team** — make the right way *easier* + prove it w/ **real metrics**!",
    "**Crush switching cost:** **codemods**, starter PRs, office hours, **local peer champions**, **new-code ratchet**.",
    "**Respect holdouts:** curiosity 1:1 first, escape hatch, **align priorities (never blame people!)**."
  ],
  moreKeys: [
    "DX reliability IS your authority — fast support keeps teams on the paved road.",
    "Celebrate completed teams publicly; never shame lagging squads."
  ],
  rule: "Pave the road before closing the dirt trail, prove it with one pilot, and carry the heavy boxes yourself.",
  portal: {
    good: [
      "Treat adoption like a product: **listen 1:1 → build Golden Path → prove on 1 Pilot w/ metrics → codemods & champions**!",
      "**Ratchet new code**, get curious about holdouts before escalating **priorities (never people!)**, keep an opt-out escape hatch."
    ],
    code: {
      lang: "text",
      tags: ["staff", "leadership", "dx"],
      src: "Listen -> Golden Path -> 1 Pilot (metrics) -> Codemods/Champions -> Ratchet"
    }
  }
});
