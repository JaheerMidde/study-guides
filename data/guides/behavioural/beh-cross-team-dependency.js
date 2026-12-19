registerGuide("beh-cross-team-dependency", {
  id: "beh-cross-team-dependency",
  track: "behavioural",
  order: 7,
  level: "Medium",
  title: "Tell me about a cross-team dependency that was blocking you",
  concepts: ["behavioural", "leadership", "planning", "communication"],
  goal: "You will be able to show **proactive, low-friction cross-team execution** when blocked by another squad — **decoupling early with agreed API contracts + MSW mocks, pitching shared value (never just complaining!), keeping lightweight weekly checkpoints, stepping in to unblock pragmatically, and escalating *priorities* only when needed!**",
  expects: "Ownership & collaboration test! Interviewers immediately penalize candidates who say *'We were blocked so we just waited 3 weeks!'* Strong answers show **bias for action** (contract-first mocking, vertical slice), **empathy for the other team's roadmap**, **willingness to contribute a PR**, and **transparent shared milestones**!",
  ask: [
    "Tell me about a time a **cross-team dependency** was **blocking your project**.",
    "How do you **keep your frontend team moving** while waiting on a **backend / design / platform team**?",
    "When and how do you **escalate** a stalled dependency?"
  ],
  words: [
    ["Contract-first decoupling", "Agreeing on the **OpenAPI/JSON schema early** so frontend builds against **typed MSW mocks** in parallel — zero idle waiting!"],
    ["Unblock vs Wait mindset", "Never sit passively in `'BLOCKED'` status — actively ship UI, tests, error states, and flags behind the agreed contract!"],
    ["Offer to help / PR", "Asking *'Can I write the tiny endpoint / doc / test PR if you review it?'* — fastest blocker-breaker in engineering!"],
    ["Mutual incentive framing", "Understanding the blocking team's OKRs so you align **shared win & exact scope** (trimming your ask to the smallest endpoint!)."],
    ["Minimal ask (MVP contract)", "Cutting a giant 10-field wishlist down to **1 tiny read-only endpoint** the other team can finish in 2 days instead of 2 weeks!"],
    ["Shared milestone & Slack sync", "One short shared thread/checkpoint (with named DRIs on **both** teams!) — zero surprise Week-5 surprises!"],
    ["Integration buffer", "Scheduling **real-endpoint swap early** (never the afternoon before launch!) so contract mismatches surface with room to spare."],
    ["Feature-flag fallback", "Keeping the dependent widget behind a **flag / graceful degraded UI** so the core launch still ships if Team B slips!"],
    ["Escalate *priorities*, not *people*", "Bringing **both EMs/PMs** together calmly with exact impact + 2 options (*'Need X by Tue or we ship w/o Y'*)."],
    ["DRI (Directly Responsible Individual)", "Naming **1 exact owner** on each side (not `'Team Backend'`) so asks never bounce into a void!"],
    ["Paper trail (written contract)", "Confirming agreed schema, error codes, and target date in **1 short doc/ticket** — kills memory drift!"],
    ["Respect their constraints", "Remembering the other team isn't ignoring you for fun — they have their own deadlines & on-call fires!"]
  ],
  like: [
    "Building a house while waiting for the city to connect the water main",
    "Don't leave the carpenters sitting in the driveway for 3 weeks — **use a temporary tank and keep framing the walls!**",
    [
      ["Contract + MSW mock", "Agreeing on the **exact pipe diameter (`OpenAPI`)** so you finish plumbing & testing **in parallel**!"],
      ["Minimal ask / help PR", "Asking only for the **1 main valve today** (not landscaping!) — or helping dig the trench if they review!"],
      ["Feature-flag fallback", "Ready to **open the living room** on time even if the backyard fountain arrives a week later!"]
    ]
  ],
  flow: [
    "**1. Understand their constraint (`1:1`):** chat w/ their DRI — **shrink your ask** to the smallest MVP contract!",
    "**2. Lock contract & decouple:** write **OpenAPI/JSON schema** + build UI, error states & tests against **MSW mocks** in parallel (**never idle!**)",
    "**3. Offer pragmatic leverage:** *'Want me to draft the PR / test / config while you review?'* + **1 short weekly sync**",
    "**4. De-risk launch:** integrate real API **early** + put dependent slice behind a **feature flag** (graceful launch fallback!)",
    "**5. Escalate *only* if stalled:** calm **EM/PM priority trade-off** (*both sides in the room!*) → **shipped cleanly, strong relationship!**"
  ],
  who: ["Never sit idle!", "Contract + MSW", "Shrink the ask", "Offer a helper PR", "Flag fallback"],
  read: "**Never stay passively blocked** — **agree on the contract, mock in parallel, shrink the ask, offer to help directly, gate with a flag, and escalate *priorities* calmly only when stuck!**",
  explain: [
    "When a candidate answers *'Backend was behind, so our Jira ticket stayed Blocked for 3 weeks until they finished'*, interviewers quietly mark **low ownership**. Strong engineers **refuse passive waiting** — they treat cross-team dependencies as a **joint engineering & planning problem**!",
    "**Do 4 smart moves immediately:** **(1) Shrink the ask** — walk over to the blocking team's DRI, ask about *their* constraints, and pare your wishlist down to the **smallest MVP endpoint** they can actually deliver! **(2) Agree on the contract first** (OpenAPI / JSON / error codes in writing) and build your entire UI, loading/empty/error states, and RTL tests in parallel with **typed MSW mocks**! **(3) Offer to cross the fence** — sometimes offering *'I can open the PR if you review it'* cuts a 3-week wait down to 2 days! **(4) Add a launch fallback** (feature flag / partial launch) and **swap off mocks early** before launch week.",
    "**When it still slips despite good-faith partnership**, **escalate priorities — never people!** Put both EMs/PMs together with the exact impact and 2 crisp options (*'If Endpoint X ships after May 10, Option A launches core flow behind a flag; Option B slips pilot 1 week'*). Close your story showing **both shipped results and healthy cross-team trust**!"
  ],
  steps: [
    [
      "Find **1 named DRI** on the blocking team (never `'Team X'`)",
      "Ask warmly about their current sprint/on-call constraints so you understand *why* it's blocked — not just demanding dates.",
      "Turns cold ticket-pinging into real human problem-solving."
    ],
    [
      "**Shrink the ask** to the smallest MVP contract",
      "Drop nice-to-have fields, batch filters, or V2 sorting — agree on **exact request, response, error codes & target date** in writing (`OpenAPI` / doc).",
      "A 2-day endpoint gets scheduled fast; a 3-week wishlist gets pushed to Q4!"
    ],
    [
      "**Decouple & build in parallel** (`MSW` mocks!)",
      "Build full UI, loading/empty/`500`/`401` states, a11y, and RTL tests against **typed MSW handlers** matching the agreed contract.",
      "Keeps your team moving at 100% velocity instead of sitting idle."
    ],
    [
      "Offer **pragmatic help** across the boundary",
      "Where appropriate, offer to **pair, write the endpoint/migration PR, or author docs** with the owning team reviewing.",
      "Often unblocks weeks of queue time in 48 hours while building huge goodwill!"
    ],
    [
      "Integrate **early** + guard launch w/ a **feature flag**",
      "Swap from MSW to real staging API **at least 1 week before launch** to catch drift; gate the slice behind a flag so core flows still launch safely.",
      "Kills Friday-night integration surprises!"
    ],
    [
      "Escalate **priorities transparently** (only if stalled)",
      "Bring **both teams' EMs/PMs** together with clear impact + **Option A (flag fallback) vs Option B (trade roadmap slot)** — zero blaming!",
      "Gets executive tie-breaking cleanly without burning peer relationships."
    ]
  ],
  detail: {
    gives: "Zero idle waiting, fast parallel execution, calm launch-day safety, and stronger cross-team partnerships.",
    not: "Offering to submit a PR into another team's repo works **only with their consent & review** — never cowboy-merge someone else's service!"
  },
  tables: [
    {
      at: 3,
      title: "Passive blocking vs Proactive Staff unblocking",
      head: ["Passive ('Blocked!') ❌", "**Proactive Unblocking ✅**"],
      rows: [
        ["Leave ticket `'Blocked'` in Jira for 3 wks", "**Contract-first** + build UI against **typed MSW mocks**"],
        ["Send giant 10-feature API wishlist", "**Shrink ask** to smallest 2-day MVP endpoint"],
        ["Ping `#backend` vaguely every Friday", "Name **1 DRI**, 1 written contract, 1 short check-in"],
        ["Complain to VP *'Team B is slow!'*", "Invite **both EMs/PMs** to align **priorities w/ 2 options**"],
        ["Swap off mocks on launch morning", "**Integrate early** + **feature-flag fallback**"]
      ],
      note: "Don't forget to **keep a contract check / early staging swap** so mocks never drift silently!"
    }
  ],
  more: {
    2: {
      how: "Compare a **bloated blocking ask** vs a **shrunk MVP contract** teams actually approve fast:",
      lang: "js",
      code: "const shrinkAsk = fields => ({ requested: fields.length, fastPath: fields.slice(0, 3) });\nconsole.log('shrunk:', shrinkAsk(['id', 'title', 'price', 'analytics', 'recs', 'history', 'badges', 'abScore']));",
      out: "shrunk: { requested: 8, fastPath: [ 'id', 'title', 'price' ] }",
      see: "Trimming 8 wishlist fields down to the **3 launch-critical fields** turns a 3-week block into a **2-day endpoint**!",
      trade: "Document the remaining 5 fields cleanly as a V2 Fast-Follow."
    }
  },
  staff: [
    "**Don't forget the other team's perspective!** Always ask *'What's competing with our ask in your sprint?'* — empathy unlocks compromises instantly.",
    "**Never cowboy-PR into another team's repo uninvited!** Ask politely: *'Would it save you time if I opened a draft PR following your conventions for you to review?'*",
    "**Watch for hidden non-code dependencies too:** **legal copy review, security sign-off, design assets, translations, partner sandbox keys** — map ALL of them in Week 1!",
    "**Close the loop afterward:** drop a quick thank-you shout-out in their team channel — makes your *next* dependency 3× faster!"
  ],
  deeper: {
    titles: [
      "**Contract-first + typed MSW mocking** (zero idle time!)",
      "**Shrinking the ask** to a 2-day MVP endpoint + written DRI contract",
      "Offering **consensual helper PRs** vs cowboy-merging",
      "Escalating **priorities jointly** + **feature-flag fallback**"
    ],
    next: ["beh-disagree-and-commit", "staff-estimating-roadmapping", "mock-network-msw"]
  },
  practice: {
    title: "Cross-team blocker checklist",
    after: 1,
    points: [
      ["Shrink & lock contract", "1 named **DRI**, minimal MVP schema in writing, **empathy for their sprint**."],
      ["Keep building", "**Typed MSW mocks** in parallel + offer a **draft helper PR**."],
      ["De-risk & escalate", "Early real-API swap + **flag fallback**; align **both EMs on priorities** if stuck!"]
    ]
  },
  senior: {
    layers: {
      title: "Dependency unblocking ladder (lowest → highest friction)",
      head: ["Rung", "Action", "Result"],
      rows: [
        ["**1. Shrink ask**", "Cut to minimal MVP contract w/ DRI", "Fits in their current sprint!"],
        ["**2. Parallelize**", "Build UI + tests w/ **typed MSW mocks**", "**0 idle frontend days**"],
        ["**3. Help directly**", "Offer consensual draft PR + tests", "Cuts queue time drastically"],
        ["**4. De-risk launch**", "Early real swap + **feature flag fallback**", "Core launch still ships!"],
        ["**5. Align priorities**", "Joint EM/PM chat w/ **2 options**", "Zero blame, crisp decision"]
      ],
      note: "Map **non-code** blockers too (Legal, Security, Design, i18n, Partner keys) in Week 1!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Integrating real API on launch week", "Mocks drift silently — always **swap to real staging API early** (at least 1 wk ahead)!"]
        ]
      ]
    ],
    measure: [
      "**Track:** frontend idle days avoided (via MSW), integration bugs caught early, and final on-time launch status."
    ],
    code: {
      lang: "text",
      src: "Blocked Playbook:\n  1. Chat 1:1 w/ DRI (constraints?) -> shrink ask to MVP\n  2. Freeze OpenAPI schema -> build in parallel via MSW\n  3. Offer draft helper PR (w/ their review!) if queued\n  4. Early staging swap + feature flag fallback\n  5. Joint EM priority trade-off only if still stalled!",
      see: "Proactive, empathetic, low-ego execution!"
    },
    add: "Senior engineers **never sit passively blocked** — they **find 1 DRI, shrink the ask to MVP, lock a written contract, build in parallel w/ typed MSW mocks, offer consensual draft PRs, integrate early behind a flag fallback, and escalate *priorities jointly* (plus thank peers afterward!)**."
  },
  sources: [
    ["Atlassian Team Playbook: Managing Dependencies", "https://www.atlassian.com/team-playbook"],
    ["MSW Docs: Contract-First Frontend Development", "https://mswjs.io/docs/"]
  ],
  code: `// Simple dependency-risk tracker surfacing hidden blockers early!
function depStatus(deps) {
  return deps.map(d => ({
    name: d.name,
    action: !d.hasContract ? "Freeze schema FIRST"
      : !d.hasMock ? "Add MSW mock to parallelize"
      : d.daysToDeadline <= 7 && !d.integrated ? "INTEGRATE REAL API NOW!"
      : "On track",
  }));
}

console.log(depStatus([
  { name: "Pricing API", hasContract: true, hasMock: true, daysToDeadline: 5, integrated: false },
  { name: "Legal copy", hasContract: false, hasMock: false, daysToDeadline: 20, integrated: false },
]));`,
  walk: [
    "Flags **missing contracts** (`Legal copy`) immediately — non-code blockers bite just as hard as APIs!",
    "Triggers **`INTEGRATE REAL API NOW!`** when launch is `<= 7` days out and still running on mocks.",
    "Pair with a **feature-flag fallback** so core value still ships if one secondary dependency slips.",
    "Remember to give credit publicly once the blocking team unblocks you!"
  ],
  blocks: {
    main: ["js", "Cross-team dependency health check"],
    intro: "And remember the **exact gracious message** offering to help *without* stepping on toes:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Respectful offer to unblock a busy peer team",
        src: "'I know your sprint is packed with the billing migration — would it save you\ntime if I drafted the tiny 3-field GET endpoint PR following your repo's\nconventions so you only need to review it?'",
        notes: [
          "Respects ownership while saving weeks of queue wait!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mocked", label: "Contract + MSW mock? (0=sit idle, 1=parallel)", min: 0, max: 1, value: 1 },
      { id: "shrunk", label: "Ask size (0=8-field wishlist, 1=minimal 3-field MVP)", min: 0, max: 1, value: 1 },
      { id: "flag", label: "Feature-flag fallback ready? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.mocked) return "<b style='color:#f87171'>IDLE WAIT!</b> Freeze the OpenAPI/JSON contract &amp; build UI/tests in parallel using <b>typed MSW mocks!</b>";
      if (!v.shrunk) return "<b style='color:#fbbf24'>STALLED IN QUEUE:</b> Trim your wishlist to the <b>minimal MVP contract</b> they can fit in 2 days!";
      return v.flag
        ? "<b style='color:#4ade80'>PROACTIVE LAUNCH-READY:</b> Zero idle time, fast MVP unblock, early integration swap, safe flag fallback!"
        : "<b style='color:#60a5fa'>GOOD — ADD SAFETY NET:</b> Gate dependent slice behind a <b>feature flag</b> so core launch ships even if they slip!";
    }
  },
  exercises: [
    [
      "Why is telling an interviewer *'Backend was busy so our sprint stayed Blocked for 3 weeks'* a **weak answer**?",
      "What did *you* fail to do?",
      "Decouple & act.",
      "Shows passive ownership! Freeze a **contract**, build UI/error states/tests against **typed MSW mocks**, **shrink the ask**, or offer a **draft PR**!"
    ],
    [
      "Why shouldn't you silently open and push changes into another team's repo with zero warning?",
      "Respect their ownership.",
      "Ask first!",
      "Always **ask their DRI first** (*'Would a draft PR save you time?'*) and follow *their* conventions & review — zero cowboy merges!"
    ],
    [
      "When you *do* have to escalate a stalled dependency, who should be in the room?",
      "Behind their back or together?",
      "Jointly!",
      "**Both teams' EMs/PMs together** — calmly aligning **priorities & 2 options** (ship w/ flag fallback vs trade roadmap slot), zero blaming!"
    ]
  ],
  myths: [
    ["If another team is late, wait politely until their PR merges.", "False — **contract-first + MSW mocks** keep you shipping at full speed!"],
    ["Send every team your full V1+V2 wishlist so they build it once.", "False — **shrink to the smallest MVP** so it actually fits inside their sprint!"],
    ["Ping `#backend-help` broadly every few days.", "False — assign **1 named DRI** on each side and confirm the contract in writing!"],
    ["Escalate straight to your VP behind the blocking team's back.", "False — **escalate priorities jointly** with both teams aligned — never burn trust!"],
    ["Only track *code* dependencies (APIs).", "False — **Legal, Security, Design, i18n & Partner keys** often block launches longest!"]
  ],
  mistakes: [
    "Sitting on `'Blocked'` without MSW mocks or a written contract.",
    "Swapping from mocks to real backend API on launch morning.",
    "No feature-flag fallback for secondary cross-team pieces.",
    "Forgetting to thank the partner team publicly once unblocked."
  ],
  say: "When a cross-team dependency blocks my project, I refuse to just leave the ticket sitting in Blocked — I treat it as a joint unblocking problem. First, I find one named DRI on the other team and learn their real constraints, shrinking my ask from a full wishlist down to the smallest MVP contract they can realistically fit. We lock that request, response, and error schema in writing so my frontend team immediately builds the full UI, loading and error states, and RTL tests in parallel using typed MSW mocks — zero idle waiting. If their queue is still tight, I politely offer to open a draft helper PR following their conventions for them to review, and we keep one concise weekly checkpoint. I make sure we swap off mocks to the real staging API at least a week before launch and gate the slice behind a feature flag so the core product can still ship if needed. If it genuinely stalls, I escalate priorities jointly with both EMs and PMs offering two concrete options — never blaming people — and always thank the partner team publicly afterward.",
  follow: [
    "I also map non-code dependencies like Legal copy, Security review, Design assets, and third-party sandbox keys in week one — because those quietly slip launches just as often as backend APIs.",
    ["Why **swap off MSW mocks at least 1 week early**?", "Gives safe time to catch subtle **auth, CORS, field-name, or pagination drift** before launch day!"],
    ["How do you phrase a **helper PR offer** respectfully?", "Validate their busy sprint and ask *'Would it save time if I drafted this small PR following your conventions for you to review?'*."],
    ["Why **put the dependent slice behind a feature flag**?", "Guarantees the **rest of the launch ships on time** even if the external dependency slips a week!"],
    ["Difference between **blaming escalation** and **priority alignment**?", "Blaming attacks *people*; priority alignment brings **both EMs together** around **exact impact + Option A/B**!"]
  ],
  check: [
    ["How do you keep a frontend team **100% productive** while waiting on a backend API?", "Freeze the **schema contract in writing** and build full UI + tests against **typed MSW mocks** in parallel!"],
    ["How do you **escalate** a genuinely stalled dependency without burning trust?", "Bring **both teams' EMs/PMs together** framing **priority trade-offs + 2 concrete options** (never blame people!)."]
  ],
  quiz: [
    ["What's the **fastest way** to get a huge blocking API ask scheduled sooner?", "**Shrink the ask** to the **smallest MVP contract** they can deliver in days instead of weeks!"],
    ["Why name **1 exact DRI** instead of tagging `'Team Backend'`?", "Eliminates bystander effect — **one clear owner** keeps commitments crisp!"],
    ["When should you **swap off MSW mocks** onto the real staging API?", "**Early** (at least **1 week before launch**) — never launch morning!"],
    ["Name **2 non-code dependencies** that frequently block frontend launches.", "**Legal copy, Security review, Design assets, i18n translations, or Partner sandbox keys**!"]
  ],
  keys: [
    "**Never sit idle:** find **1 DRI**, **shrink ask to MVP**, freeze **written contract**, build w/ **MSW mocks**!",
    "**Offer pragmatic help:** consensual **draft PR** + short shared checkpoint.",
    "**De-risk launch:** swap off mocks **early** + **feature-flag fallback**!",
    "**Escalate priorities jointly** (never blame!) + **thank peers publicly** afterward."
  ],
  moreKeys: [
    "Track non-code blockers (Legal, Security, Design, i18n, keys) from Week 1!",
    "Document deferred wishlist fields cleanly as V2 Fast-Follow."
  ],
  rule: "Freeze the contract, mock in parallel, shrink the ask, offer a hand, and escalate priorities — never people.",
  portal: {
    good: [
      "Never stay passively blocked: **1 DRI**, **shrink ask to MVP**, **written contract + typed MSW mocks**, consensual **draft PR**.",
      "Swap to real API **early**, **feature-flag fallback**, escalate **priorities jointly** (never blame!), map non-code blockers too!"
    ],
    code: {
      lang: "text",
      tags: ["behavioural", "leadership", "planning"],
      src: "1 DRI + Shrink MVP -> OpenAPI + MSW parallel -> Draft PR -> Early swap + Flag"
    }
  }
});
