registerGuide("staff-incident-blameless-postmortem", {
  id: "staff-incident-blameless-postmortem",
  track: "staff",
  order: 7,
  level: "Hard",
  title: "Lead an incident and write a blameless postmortem",
  concepts: ["staff", "reliability", "observability", "leadership"],
  goal: "You will be able to **calmly lead a production incident (`SEV1/SEV2`) from alert → mitigation → communication → blameless postmortem** — prioritizing **stop the bleeding FIRST (rollback/flag > debug!)**, delegating clear **IC/Comms/Ops roles**, writing **factual timelines**, and turning **systemic root causes into owned preventive action items!**",
  expects: "Classic Staff reliability & leadership question! Interviewers immediately check **mitigate FIRST, investigate later**, **explicit Incident Commander (IC) vs Comms vs Debugger roles**, **honest calm stakeholder updates**, **truly *blameless* systems thinking (never 'Bob should be more careful!' — fix the guardrail!)**, and **prioritized action items with owners & deadlines**!",
  ask: [
    "Walk through how you **lead a live `SEV1` frontend production incident**.",
    "What goes into a great **blameless postmortem**?",
    "Why is **'tell engineers to be more careful'** a bad action item?"
  ],
  words: [
    ["Mitigate first", "**#1 incident rule:** restore user service ASAP (**rollback, flip flag, disable widget**) *before* hunting the exact root-cause line of code!"],
    ["Incident Commander (IC)", "Single calm leader **coordinating roles, decisions, and updates** — does **NOT** dive deep into debugging code themselves!"],
    ["Comms Lead", "Posts concise, scheduled **status updates** (internal + customers) every 15–30 min so debuggers aren't interrupted!"],
    ["Time-boxed triage", "Checking **what changed recently** (deploys, flags, CDN, 3rd-party SDKs, APIs) in parallel — avoiding rabbit holes!"],
    ["Blast radius & severity", "Quantifying *who* is hurt (`100% checkout` = `SEV1` vs `5% Safari dark-mode` = `SEV3`) to drive right urgency."],
    ["Blameless culture", "Assuming good intent and fixing **broken systems/guardrails** — because blaming people makes teams **hide future incidents**!"],
    ["Contributing factors (not 1 root cause)", "Real outages rarely have *one* villain — usually a **chain** (missing test + bad deploy + missing alert + slow rollback)!"],
    ["Five Whys", "Asking *'why?'* repeatedly to move past surface errors (*'bad PR'*) down to **systemic gaps** (*'no contract test / no canary!'*)."],
    ["Timeline (UTC, facts only)", "Exact timestamped sequence (`14:02 deploy`, `14:05 alert`, `14:11 rollback`, `14:14 recovered`) — zero blame or hindsight bias!"],
    ["MTTD & MTTR", "**MTTD** (Mean Time to Detect) and **MTTR** (Mean Time to Recover) — track both to prove resilience improved!"],
    ["Action items (SMART)", "Concrete preventive fixes with **Priority (`P0`/`P1`), Owner, and Due Date** — *'Add canary 404 gate by May 15 — Ada'*!"],
    ["Psychological safety", "The real payoff of blamelessness: fast honest reporting, accurate timelines, and stronger systems after every outage."]
  ],
  like: [
    "Fire captain putting out the flames *before* inspecting the wiring!",
    "Never stand in a burning kitchen arguing whose toast started it while smoke fills the house!",
    [
      ["Mitigate first (`rollback`)", "**Shut off the gas & grab the extinguisher** *first* — inspect the stove *after* everyone is safe!"],
      ["IC + Comms + Ops roles", "**One captain calling shots**, one person calling the family/neighbors (**updates!**), crew fighting the fire (**no 12 people shouting!**)."],
      ["Blameless postmortem", "Installing **smoke alarms & safer wiring** instead of hanging a *'Be careful!'* sign!"]
    ]
  ],
  flow: [
    "**1. Acknowledge & size blast radius (`0–2 min`):** assign **IC** + **Comms** + **Investigators**; declare `SEV1/SEV2`; open **one dedicated incident channel**",
    "**2. STOP THE BLEEDING FIRST (`2–10 min`):** check *recent changes* → **rollback remote / flip kill-switch / disable broken widget!**",
    "**3. Communicate calmly every 15–30 min:** *Impact + Mitigation in progress + Next update time* (protects debuggers from 50 Slack pings!)",
    "**4. Verify recovery:** watch **error rate, `404`s, checkout conversion, LCP** return to baseline → mark **RESOLVED**",
    "**5. Blameless postmortem (within 48h):** factual **UTC timeline** → **contributing factors (`5 Whys`)** → **P0/P1 owned action items** w/ due dates!"
  ],
  who: ["Mitigate FIRST!", "IC ≠ Debugger", "Calm 15m updates", "No 'be careful!'", "Owned P0/P1 fixes"],
  read: "**Restore service before debugging**, keep **one calm IC coordinating roles**, **fix systems (never people!)**, and ship **concrete owned guardrails** after every incident!",
  explain: [
    "During a live **`SEV1`**, adrenaline pushes engineers to stare at stack traces for 40 minutes trying to be clever — **DON'T!** **Rule #1 is Mitigate First:** check *what changed in the last hour* (deploy, feature flag, manifest flip, 3rd-party SDK, backend rollout) and **revert, roll back, or flip the kill-switch immediately**! Root-cause investigation happens comfortably *after* customers are healthy again.",
    "**Structure beats chaos:** assign **3 clear hats** immediately — **(1) Incident Commander (IC)** keeping the clock, decisions, and handoffs calm (**never** deep-debugging the stack trace themselves!), **(2) Comms Lead** posting concise scheduled updates every 15–30 min (`Impact · Status · Next update`) so execs/support stop pinging engineers, and **(3) Investigators/Scribe** checking hypotheses in parallel and capturing timestamps live!",
    "**Write the blameless postmortem within 48 hours** while memories are fresh: include **Impact**, **MTTD/MTTR**, **factual UTC Timeline**, **What went well / got lucky**, **Contributing factors (`5 Whys`)**, and **concrete, owned Action Items (`Owner + Priority + Due date`)**. Ban useless *'Engineers should double-check PRs'* — **replace human willpower with systemic guardrails** (Playwright smoke gate, canary auto-rollback, CSP, contract test)!"
  ],
  steps: [
    [
      "Declare severity, open **1 channel**, assign **IC / Comms / Ops**",
      "Keep all discussion in one incident room/thread. The **IC coordinates & time-boxes**; **Comms** updates stakeholders; **Ops** checks logs/deploys.",
      "Eliminates chaotic 20-person dogpiles where nobody knows who owns rollback or customer updates."
    ],
    [
      "**Mitigate FIRST** (rollback / kill-switch / fallback > hotfix!)",
      "Check last 1–2 hrs of **deploys, manifest flips, feature flags, CDN changes, and 3rd-party scripts**. Roll back to last-known-good **immediately**!",
      "A 30-second rollback beats a clever 45-minute hotfix every single time."
    ],
    [
      "Post **calm, scheduled updates** (every 15–30 min)",
      "Format: **Impact** (who & %), **Current Action**, **ETA/Next Update Time** (never promise a fake fix time — promise the next *update* time!).",
      "Shields active investigators from exec/support interruptions and builds trust."
    ],
    [
      "Confirm **true recovery** (don't close prematurely!)",
      "Wait for **metrics** (error rate, `404`s, checkout conversion, p95 latency) to settle cleanly back to baseline — **save evidence/logs before clearing!**",
      "Avoids the classic embarrassment of closing the incident 10 minutes before it flares back up."
    ],
    [
      "Run a **blameless postmortem within 48 hours**",
      "Record **UTC Timeline**, **MTTD/MTTR**, **What went well**, **Where we got lucky**, and **Contributing factors (`5 Whys`)** — zero blame or hindsight judgment!",
      "People report near-misses and mistakes *immediately* when they know postmortems fix systems, not scapegoats."
    ],
    [
      "Ship **systemic, owned action items** (ban `'be careful!'`)",
      "Every fix gets **`P0/P1`, Owner, Due Date**, and **link to Jira/Linear** (reviewed weekly until closed!). Example: *'Add canary chunk-404 auto-rollback — Ada — May 20.'*",
      "Turns one painful outage into permanent organizational resilience."
    ]
  ],
  detail: {
    gives: "Dramatically shorter MTTR, calm stakeholder confidence, honest learning, and fewer repeat outages.",
    not: "**Blameless ≠ unaccountable!** Everyone is accountable for **honest reporting, learning, and delivering assigned preventive fixes** — just never shamed for honest human error!"
  },
  tables: [
    {
      at: 5,
      title: "Bad blame-y action items vs Strong systemic guardrails",
      head: ["Bad (relies on willpower ❌)", "**Strong (changes the system! ✅)**"],
      rows: [
        ["'Be more careful reviewing checkout PRs'", "Add **Playwright checkout smoke + canary auto-rollback**"],
        ["'Don't deploy on Fridays'", "Decouple deploys w/ **feature flags + 1-click `< 60s` rollback**"],
        ["'Remember to check env vars'", "Fail **CI build immediately** if required env var missing"],
        ["'Catch errors faster next time'", "Route **`SEV1` chunk `404` alert** straight to team PagerDuty"]
      ],
      note: "Whenever an action item starts with *'Remind devs…'* or *'Be more careful…'*, **rewrite it into an automated check!**"
    }
  ],
  more: {
    3: {
      how: "Compare a **calm, executive-ready `SEV1` status update** vs a noisy Slack panic:",
      lang: "js",
      code: "function formatIncidentUpdate({ sev, impact, action, nextUpdateMins }) {\n  return \`[\${sev}] Impact: \${impact} | Action: \${action} | Next update: in \${nextUpdateMins} min\`;\n}\nconsole.log(formatIncidentUpdate({\n  sev: 'SEV1',\n  impact: '~25% mobile checkout failing with ChunkLoadError',\n  action: 'Rolling back manifest pointer v42 -> v41',\n  nextUpdateMins: 15,\n}));",
      out: "[SEV1] Impact: ~25% mobile checkout failing with ChunkLoadError | Action: Rolling back manifest pointer v42 -> v41 | Next update: in 15 min",
      see: "Clear blast radius, concrete action, **promised update time** (not a fake guessed ETA!).",
      trade: "Consistent 15-min cadence keeps VPs calm and **out of your debuggers' thread**!"
    }
  },
  staff: [
    "**Don't promise a fix ETA during an unknown incident — promise the next *update* time!** (*'Next update in 15 min'* keeps credibility intact if mitigation takes longer.)",
    "**Capture `'Where we got lucky'` in postmortems!** Example: *'It happened at 3 AM Sunday so only 200 users were hit — at noon Tuesday it would cost $50k.'* Reveals hidden P0 risks!",
    "**Don't forget a short postmortem *follow-through review*:** un-tracked postmortem docs are theater — review open `P0/P1` action items weekly in eng ops until closed!",
    "**Respect IC handoffs during long incidents:** after **2–4 hours**, rotate the IC & debuggers deliberately — tired engineers make compounding mistakes (like running the wrong rollback command!)."
  ],
  deeper: {
    titles: [
      "**Mitigate FIRST** (rollback/flag > live debugging!)",
      "The **3 Incident Roles** (IC, Comms Lead, Investigators/Scribe)",
      "Why **blameless postmortems** prevent hidden outages & repeat bugs",
      "Turning **`5 Whys`** into **automated guardrails** (never `'be careful!'`)"
    ],
    next: ["migration", "staff-rfc-design-doc", "mfe-independent-deploys-canaries"]
  },
  practice: {
    title: "Live `SEV1` quick card",
    after: 1,
    points: [
      ["Roles + Mitigate FIRST", "1 **IC** (no deep debug!), 1 **Comms**, **rollback / kill-switch ASAP!**"],
      ["Calm cadence", "Update every **15–30 min**: Impact · Action · **Next update time**."],
      ["Blameless + systemic", "48h UTC timeline → **`5 Whys`** → **owned automated guardrails** (no `'be careful!'`)."]
    ]
  },
  senior: {
    layers: {
      title: "Incident roles & responsibilities",
      head: ["Role", "Owns", "Does NOT do"],
      rows: [
        ["**Incident Commander (IC)**", "Coordination, time-boxing, decisions, handoffs", "Deep-dive code debugging!"],
        ["**Comms Lead**", "15–30m updates to execs/support/status page", "Edit prod configs"],
        ["**Investigators (Ops)**", "Check deploys/logs, run rollback/flag", "Answer 20 exec DMs"],
        ["**Scribe**", "Live UTC timeline & links", "Drive incident decisions"]
      ],
      note: "Rotate roles every **2–4 hours** on long incidents — fatigue causes secondary outages!"
    },
    groups: [
      [
        "Non-obvious postmortem section",
        [
          ["'Where we got lucky'", "Surfaces silent near-miss risks (*'happened during low traffic'*) before they strike at peak!"]
        ]
      ]
    ],
    measure: [
      "**Track:** **MTTD** (detection), **MTTR** (recovery), repeat-incident rate, and **`% postmortem P0/P1 items closed on time`**!"
    ],
    code: {
      lang: "text",
      src: "Blameless Postmortem Skeleton:\n  Summary + Severity + Impact (users, $, duration)\n  MTTD / MTTR\n  Timeline (UTC, facts only — zero blame!)\n  Contributing factors (5 Whys) + Where we got lucky\n  Action items: [P0/P1] Concrete fix | Owner | Due date | Ticket",
      see: "Fast to read, focused on **systemic learning & owned prevention**!"
    },
    add: "Senior engineers **mitigate FIRST (rollback/flag > hotfix)**, separate **IC / Comms / Ops / Scribe** (rotating on long incidents!), **promise update times (not fake fix ETAs)**, run **truly blameless 48h postmortems** (incl. *'where we got lucky'*), and convert **`5 Whys`** into **automated guardrails with owners & dates**."
  },
  sources: [
    ["Google SRE Book: Managing Incidents & Postmortem Culture", "https://sre.google/sre-book/postmortem-culture/"],
    ["PagerDuty: Incident Response Documentation", "https://response.pagerduty.com/"]
  ],
  code: `// Simple incident metrics calculator (MTTD & MTTR in minutes)
function incidentMetrics({ startedMin, detectedMin, mitigatedMin }) {
  return {
    mttdMin: detectedMin - startedMin,
    mttrMin: mitigatedMin - detectedMin,
    totalImpactMin: mitigatedMin - startedMin,
  };
}

console.log(incidentMetrics({ startedMin: 0, detectedMin: 4, mitigatedMin: 15 }));`,
  walk: [
    "**MTTD (`4m`)** tells you how quickly alerting caught the outage — lower it with better SLO/synthetic alerts!",
    "**MTTR (`11m`)** tells you how quickly the team restored users — lower it with **1-click rollback & kill-switches**!",
    "Keep **total impact**, **MTTD**, and **MTTR** right at the top of every postmortem.",
    "Track **postmortem action-item completion** weekly so lessons actually stick!"
  ],
  blocks: {
    main: ["js", "Incident MTTD & MTTR tracker"],
    intro: "And remember the **exact `5 Whys` drill** moving past human blame into real fixes:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "5 Whys turning a typo into a permanent guardrail",
        src: "1. Why did checkout crash?          -> Missing API field in JS\n2. Why did it reach 100% users?     -> No canary rollback gate\n3. Why did tests stay green?        -> MSW mock had old field name\n4. Why did mock drift silently?     -> No OpenAPI/Zod contract check\nFIX: Add OpenAPI codegen + 5% canary error auto-rollback (NOT 'be careful!')",
        notes: [
          "Notice zero names appear — **the system gets permanently smarter!**"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "phase", label: "Phase (0=active SEV1, 1=mitigated, 2=postmortem)", min: 0, max: 2, value: 0 },
      { id: "hasRollback", label: "Rollback / kill-switch available? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.phase === 0) return v.hasRollback
        ? "<b style='color:#4ade80'>MITIGATE FIRST:</b> IC coordinates, Comms updates every 15m, Ops flips <b>rollback/kill-switch NOW</b> (debug AFTER recovery!)!"
        : "<b style='color:#f87171'>SLOW RECOVERY RISK:</b> Disable broken feature/route via edge flag; add 1-click rollback as <b>P0 postmortem action!</b>";
      if (v.phase === 1) return "<b style='color:#60a5fa'>VERIFY RECOVERY:</b> Watch error rate, <code>404</code>s, conversion &amp; latency settle; capture logs; announce RESOLVED!";
      return "<b style='color:#a78bfa'>BLAMELESS POSTMORTEM (48h):</b> Factual UTC timeline, <code>5 Whys</code>, <i>'where we got lucky'</i>, owned P0/P1 automated guardrails!";
    }
  },
  exercises: [
    [
      "Checkout throws `TypeError` for 30% of users right after a deploy. Do you open a debugger to find the root cause or roll back first?",
      "What is Rule #1 of incident response?",
      "Mitigate FIRST!",
      "**Roll back / flip the kill-switch FIRST** to restore users in seconds! Investigate the exact root cause *calmly after* recovery."
    ],
    [
      "Why shouldn't the **Incident Commander (IC)** also be the main person SSH'ing or digging through stack traces?",
      "What gets dropped when one person debugs?",
      "Coordination & comms.",
      "Deep debugging causes **tunnel vision** — nobody tracks the clock, coordinates parallel checks, sends stakeholder updates, or rotates tired responders!"
    ],
    [
      "A postmortem concludes: *'Action item: Developers must remember to test checkout before merging.'* Why should you reject that?",
      "Will reminders survive a busy Friday 6 months later?",
      "System > willpower.",
      "Relies on human memory instead of systems! Replace with an **automated guardrail**: e.g., **Playwright checkout CI check + canary auto-rollback** with an owner & due date."
    ]
  ],
  myths: [
    ["Always find the exact root cause before rolling back.", "False — **mitigate FIRST**, debug later! Every minute of `SEV1` burns real users & revenue."],
    ["Blameless postmortems mean zero accountability.", "False — people are fully accountable for **honest reporting & closing assigned fixes**, just never shamed for honest mistakes!"],
    ["Give execs an optimistic ETA like *'fixed in 10 minutes'*.", "False — promise **when the next *update* arrives** (*'update in 15 min'*), never a guessed fix time!"],
    ["Action items like *'be more careful'* prevent repeat outages.", "False — fix **systems, tests, alerts, & automation**, never human willpower!"],
    ["Skip postmortems on 'near misses' or fast rollbacks.", "False — near misses reveal the exact cracks that cause **next month's `SEV1`**!"]
  ],
  mistakes: [
    "20 engineers debugging in 4 different Slack channels simultaneously.",
    "Forgetting to save logs/screenshots before rolling back or wiping state.",
    "Leaving `P0/P1` postmortem action items un-owned with no deadline.",
    "Keeping the same exhausted IC on shift for 10 hours straight."
  ],
  say: "During a live SEV1 incident, my number-one rule is to mitigate first and debug later. Within the first two minutes I declare severity, open one dedicated channel, and assign clear hats: Incident Commander to coordinate decisions without diving into code, Comms Lead to post calm updates every 15 to 30 minutes promising the next update time rather than a guessed fix ETA, Investigators checking recent deploys, flags, and third-party scripts in parallel, and a Scribe capturing timestamps. As soon as we see a likely recent change, we roll back or flip a kill-switch to restore users fast, confirm recovery in real metrics like error rate, 404s, and conversion, and rotate roles if an incident runs long. Within 48 hours I run a blameless postmortem with a factual UTC timeline, MTTD and MTTR, where we got lucky, and 5 Whys contributing factors — turning them into P0 and P1 automated guardrails with owners and due dates, never vague advice like 'be more careful'.",
  follow: [
    "I always remind teams that blameless doesn't mean unaccountable — it means fixing broken systems safely so people flag mistakes fast instead of hiding them, while still reviewing action items weekly until closed.",
    ["What is the difference between **MTTD** and **MTTR**?", "**MTTD** = Mean Time to **Detect** (improved by better alerts/SLOs); **MTTR** = Mean Time to **Recover** (improved by fast rollback & kill-switches!)."],
    ["Why include **'Where we got lucky'** in a postmortem?", "Highlights hidden fragile risks (*'only hit at 3 AM Sunday'*) before they hit during peak traffic!"],
    ["What should **every `SEV1` status update** contain?", "**Severity + Impact (who/%) + Current action + Next update time**."],
    ["Why rotate **IC and investigators** every 2–4 hours?", "Fatigue causes **compounding secondary mistakes** (like rolling back the wrong service or misreading logs)!"]
  ],
  check: [
    ["During an active `SEV1`, what comes FIRST: **root-cause debugging** or **mitigating impact (rollback/flag)**?", "**Mitigate FIRST** — restore users immediately, investigate calmly afterward!"],
    ["What makes a postmortem **action item** actually work?", "A **systemic/automated guardrail** (not `'be more careful!'`) with **Priority, Owner, and Due Date**!"]
  ],
  quiz: [
    ["Should the **Incident Commander (IC)** dive deep into fixing the code?", "**No** — IC coordinates roles, decisions, clock, and handoffs (avoid tunnel vision!)."],
    ["What should you **promise stakeholders** during an active unknown outage?", "When the **next *update*** will arrive (e.g. *'in 15 min'*) — NOT a guessed fix ETA!"],
    ["Why keep postmortems **strictly blameless**?", "Psychological safety gets **fast honest reporting** and fixes **systemic flaws** instead of creating scapegoats!"],
    ["Which 2 metrics measure how fast you **spot** and **recover from** outages?", "**MTTD** (detect) and **MTTR** (recover)!"]
  ],
  keys: [
    "**Mitigate FIRST:** check recent changes → **rollback / kill-switch ASAP** (debug after recovery!).",
    "**Clear roles:** **IC** (coordinates, no deep debug!), **Comms** (15–30m updates), **Ops**, **Scribe** — rotate every 2–4h!",
    "**Calm comms:** Impact + Action + **next *update* time** (no fake fix ETAs!).",
    "**Blameless 48h postmortem:** UTC timeline, **MTTD/MTTR**, *'got lucky'*, **`5 Whys`** → **owned P0/P1 guardrails**!"
  ],
  moreKeys: [
    "Track postmortem action items weekly until closed — docs alone don't stop repeats.",
    "Save key logs/traces before resetting or redeploying."
  ],
  rule: "Put out the fire first, keep one calm captain in charge, and fix the wiring — never the person.",
  portal: {
    good: [
      "Mitigate FIRST (**rollback/kill-switch** > debug!), separate **IC / Comms / Ops / Scribe**, calm 15–30m updates (next update time!).",
      "**Blameless 48h postmortem:** UTC timeline, MTTD/MTTR, `5 Whys`, *'got lucky'*, **owned automated P0/P1 guardrails**!"
    ],
    code: {
      lang: "text",
      tags: ["staff", "reliability", "leadership"],
      src: "[SEV1] Impact: 25% checkout | Action: Rollback v42->v41 | Next update: 15m"
    }
  }
});
