registerGuide("beh-failed-missed-deadline", {
  id: "beh-failed-missed-deadline",
  track: "behavioural",
  order: 4,
  level: "Medium",
  title: "Tell me about a time you failed or missed a deadline",
  concepts: ["behavioural", "communication", "leadership"],
  goal: "You will be able to tell an **honest, high-trust failure / missed-deadline story** that **actually boosts your candidacy** — **picking a real mistake (zero humble-brags!), taking clear ownership with zero blaming, showing fast mitigation & early comms, and proving a *lasting behavioral or systemic change* afterward!**",
  expects: "Character & self-awareness test! Interviewers immediately spot **fake humble-brags** (*'I worked too hard!'*) and **blame-shifters** (*'Backend ruined it!'*). Great answers own a **real consequential mistake**, recover calmly, **never deflect blame**, and prove **you built a habit/system so it never happened again**!",
  ask: [
    "Tell me about a **time you failed** or made a **big mistake**.",
    "Tell me about a **time you missed a deadline**.",
    "What **changed** in how you work **because of that failure**?"
  ],
  words: [
    ["Real failure (no humble-brag)", "A **genuine misjudgment, bad estimate, broken release, or missed commitment** — NOT *'I cared too much and worked late!'*."],
    ["Clear ownership (no excuses)", "Saying **`'I missed X because I assumed Y instead of checking'`** — **zero** blaming PM, backend, or QA!"],
    ["Fast containment / recovery", "What *you* did right after realizing it: **flagged early, rolled back, cut scope transparently, apologized cleanly**."],
    ["Early warning rule", "For missed deadlines: showing you **raised the flag as soon as risk appeared** with options (never hid it until launch day!)."],
    ["Systemic / behavioral change", "The **real payoff** of the question: a **concrete habit, checklist, spike, or CI check** you STILL use today!"],
    ["Appropriate blast radius", "Real enough to sting (`missed Q2 milestone by 2 wks`, `shipped regression`), **not** unrecovered catastrophic negligence (`lost company DB & didn't care`)."],
    ["No scapegoating", "Even if another team slipped too, focus **100% on *your* missed check, assumption, or communication**!"],
    ["Hindsight clarity", "Naming the **exact false assumption** cleanly (*'I estimated off happy path and skipped a spike on legacy auth'*)."],
    ["Proof the fix stuck", "Naming a **later project** where the new habit **prevented the exact same miss!**"],
    ["Emotional composure", "Calm, matter-of-fact tone — no guilt spiral, no defensiveness, no laughing it off."],
    ["Accountability > perfection", "Interviewers know every senior dev breaks prod or slips a date — they hire people who **learn fast & own it**!"],
    ["Avoid repeat patterns", "Don't tell a failure that directly contradicts a core job requirement without clear lasting proof of turnaround."]
  ],
  like: [
    "Showing how a flat tire taught you to always carry a spare and check tread before a road trip",
    "Never say *'My worst flaw is I drive too safely!'* — tell the real flat tire story and show the spare in your trunk today!",
    [
      ["Real mistake + ownership", "*'I assumed the bridge was open without checking — **my call, my miss**.'*"],
      ["Calm recovery", "Flagging base camp **early**, taking the safe detour, keeping everyone informed."],
      ["Permanent fix", "**Adding a 1-day route check** that saved our next 3 launches!"]
    ]
  ],
  flow: [
    "**1. Own it straight away (1 line):** *'I missed a launch date / shipped a bad bug when I [exact real mistake].'*",
    "**2. Quick context (`20s`):** stakes + **the false assumption *I* made** (ZERO blaming others!)",
    "**3. Recovery (`40s`):** flagged early / mitigated fast / offered honest **scope-vs-date options** / stayed accountable",
    "**4. Permanent change (`40s` — THE GOLD!):** concrete **habit or automated guardrail** I built + **later proof it worked!**"
  ],
  who: ["Real miss (no fake!)", "100% own it", "Zero blame", "Fast recovery", "Lasting fix + proof"],
  read: "**Pick a real mistake, own your part with zero excuses, show calm recovery, and prove the exact habit or guardrail that prevents repeats today!**",
  explain: [
    "Every experienced engineer has missed a date, mis-scoped an API, or shipped a painful bug. So when interviewers ask about failure, **they aren't hunting for perfection — they're testing honesty, accountability, and learning velocity!** Two traps fail immediately: **(1) fake humble-brags** (*'I care too much'*) and **(2) blame-shifting** (*'My PM kept changing scope and Backend was late'*).",
    "**Pick a real, bounded failure from your own work** — e.g., *underestimating hidden frontend integration work and slipping a target by 2 weeks*, *shipping an unflagged refactor causing a bug*, or *trusting an assumed API shape without a spike*. State **`'I made the mistake of…'`** cleanly in the first 20 seconds!",
    "**Spend most of your closing energy on Recovery + Permanent Change:** show *how* you owned communication (**flagged early with concrete options**, mitigated users first), **what specific systemic habit or guardrail you changed** (time-boxed spikes, explicit assumptions, contract tests, feature flags, mid-sprint checkpoints), and **one brief sentence proving it worked on a later project**!"
  ],
  steps: [
    [
      "Pick a **real, meaningful mistake** (zero humble-brags!)",
      "Good: **missed estimate by 2 wks**, **skipped spike & hit integration cliff**, **shipped unflagged breaking change**, **didn't surface risk early enough**.",
      "Shows genuine self-awareness and confidence — safe enough to hold real responsibility."
    ],
    [
      "Own **100% of *your* part** (zero scapegoating!)",
      "Even if external deps shifted, focus on **what *you* missed**: *'I didn't verify the contract in Week 1 and waited too long to escalate yellow status.'*",
      "Deflecting blame onto PM/Backend/QA is an instant red flag in any interview!"
    ],
    [
      "Show **fast, calm recovery**",
      "Mitigated customer impact first (rollback/flag) or went straight to stakeholders with **honest impact + options (cut V2 vs shift date)** + apologized plainly.",
      "Proves you stay steady and trustworthy when things go sideways."
    ],
    [
      "Name the **exact root assumption** you got wrong",
      "Example: *'I estimated happy-path UI and assumed the legacy endpoint handled pagination — skipping a 1-day spike.'*",
      "Precision proves you actually analyzed the mistake instead of shrugging."
    ],
    [
      "Install a **concrete, lasting habit or guardrail**",
      "Not *'I try harder now'* — name **1 specific tool/habit** (*'1–2 day discovery spikes, written assumptions, OpenAPI checks, feature flags, Friday RAG updates'*).",
      "Systems beat willpower — proves this mistake **permanently leveled you up**!"
    ],
    [
      "Prove the **new habit worked later!**",
      "Add 1 line: *'On our next Q4 launch, that exact Week-1 spike caught a similar gap 5 weeks early and we hit the date cleanly.'*",
      "Turns a past failure into one of the **strongest growth stories** in your whole interview!"
    ]
  ],
  detail: {
    gives: "High interviewer trust — proves emotional maturity, zero-ego accountability, and real learning velocity.",
    not: "Don't pick an **unaddressed flaw** or a story where you **still seem bitter** about someone else!"
  },
  tables: [
    {
      at: 2,
      title: "Failure answers that fail vs failure answers that win",
      head: ["Avoid ❌", "**Strong ✅**"],
      rows: [
        ["'Honestly I'm a perfectionist / work too hard.'", "**Real miss** (e.g. skipped spike, slipped launch by 2 wks)"],
        ["'Backend screwed up the API so we missed.'", "'**I** didn't confirm the API contract in Week 1 & flagged late.'"],
        ["'I learned to be more careful.'", "'I now run **1–2d spikes + contract checks + weekly RAG status**.'"],
        ["*(no follow-through)*", "'On the **next launch**, that habit caught a blocker **4 wks early!**'"]
      ],
      note: "The **final row (proof the fix stuck!)** is what closes the loop brilliantly."
    }
  ],
  more: {
    5: {
      how: "Score your failure story for **the 4 trust signals** interviewers listen for:",
      lang: "js",
      code: "function auditFailureStory(s) {\n  const flags = [];\n  if (s.isHumbleBrag) flags.push('Fake humble-brag — pick a real mistake!');\n  if (s.blamesOthers) flags.push('Blames others — focus 100% on YOUR part!');\n  if (!s.systemicChange) flags.push('Add a concrete habit/guardrail, not just \"try harder\"');\n  if (!s.laterProof) flags.push('Add 1 sentence showing the change worked later!');\n  return flags.length ? flags : ['HIGH-TRUST FAILURE STORY!'];\n}\nconsole.log(auditFailureStory({ isHumbleBrag: false, blamesOthers: false, systemicChange: true, laterProof: true }));",
      out: "[ 'HIGH-TRUST FAILURE STORY!' ]",
      see: "Real miss + full ownership + **concrete guardrail** + **proof it stuck** = instant credibility!",
      trade: "Stay calm and concise — own it cleanly without over-apologizing for 3 minutes."
    }
  },
  staff: [
    "**Don't pick a tiny trivial typo** (*'Once I misspelled a button label'*) — it feels evasive! Pick something **real enough to sting** (a slipped milestone, broken release, bad scoping call, or ignored warning sign).",
    "**Skip the guilt spiral!** Own the error clearly, explain recovery & the lasting change, and sound **proud of how much sharper it made you**.",
    "**For Staff roles, extra points if your fix helped the *whole team*!** E.g., turning your personal missed estimate into a **team RFC pre-flight template** or **shared Playwright contract gate**!",
    "**Never recycle a 'failure' that secretly blames your boss** — even if your boss *was* unreasonable, own **your** communication or pushback gap!"
  ],
  deeper: {
    titles: [
      "Avoiding **humble-brags** & **subtle blame-shifting**",
      "Framing a **missed deadline** with early options & ownership",
      "Replacing *'I'll be more careful'* with a **permanent habit/guardrail**",
      "Adding the **'Next project proof'** closing sentence"
    ],
    next: ["star", "beh-conflict-peer-senior", "staff-incident-blameless-postmortem"]
  },
  practice: {
    title: "4-beat failure formula",
    after: 1,
    points: [
      ["Real + Own it", "Genuine mistake (**no humble-brag**), **zero blaming others**."],
      ["Recover calmly", "Mitigate/flag early + honest **options** + clean apology."],
      ["Fix + Prove it", "**Concrete guardrail/habit** + **later win proving it stuck**!"]
    ]
  },
  senior: {
    layers: {
      title: "High-trust failure anatomy",
      head: ["Beat", "Goal", "Litmus check"],
      rows: [
        ["**1. Real mistake**", "Authentic stakes", "Did it actually sting? (Not a humble-brag!)"],
        ["**2. Ownership**", "Zero deflection", "Could a teammate read this & nod fairly?"],
        ["**3. Recovery**", "Mature composure", "Did you protect users / flag stakeholders early?"],
        ["**4. Systemic fix**", "Lasting habit/tool", "Concrete guardrail (NOT `'try harder'`)!"],
        ["**5. Proof**", "Growth verified", "1 later example where it **stopped a repeat!**"]
      ],
      note: "Staff bonus: your fix upgraded the **whole team's** process, not just yours!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Still sounding defensive", "Adding *'to be fair, the specs were really bad'* undoes all your ownership — drop the *'to be fair'*!"]
        ]
      ]
    ],
    measure: [
      "**Self-test:** remove every phrase starting with *'to be fair…'* or *'they didn't…'* from your story!"
    ],
    code: {
      lang: "text",
      src: "Own:      'I missed our target by 2 weeks because I skipped a Week-1 API spike.'\nRecover:  'As soon as I spotted it, I flagged yellow w/ Option A (cut V2) vs B.'\nFix:      'Now I run 1–2d spikes + written assumptions + weekly RAG status.'\nProof:    'On our next launch, that caught a schema gap 5 weeks early!'",
      see: "Zero excuses, real maturity, unmistakable growth!"
    },
    add: "Strong answers pick a **real mistake (never a humble-brag)**, drop every `'to be fair'` **blame deflection**, show **calm fast recovery + early options**, build a **concrete lasting guardrail (NOT 'try harder')**, and **close with 1 later project proving it worked**."
  },
  sources: [
    ["Harvard Business Review: How to Talk About Your Failures in an Interview", "https://hbr.org/"],
    ["Google SRE: Blameless Postmortem Culture", "https://sre.google/sre-book/postmortem-culture/"]
  ],
  code: `// Quick phrasing scrubber: catch sneaky blame-deflection words!
function checkOwnership(text) {
  const leaks = [];
  if (/to be fair|they never|not my fault|backend ruined|pm kept/i.test(text)) {
    leaks.push("BLAME LEAK: drop deflection & focus purely on YOUR choice/check!");
  }
  if (/perfectionist|work too hard|care too much/i.test(text)) {
    leaks.push("HUMBLE-BRAG: pick a real mistake that actually stung!");
  }
  return leaks.length ? leaks : ["CLEAN FULL OWNERSHIP!"];
}

console.log(checkOwnership("To be fair, backend never sent the schema, so I missed it."));
console.log(checkOwnership("I assumed the schema matched without verifying it in Week 1."));`,
  walk: [
    "Removes subtle deflection phrases (`'to be fair'`, `'they never'`) that silently sink failure stories.",
    "Always focus on **what *you* could have checked, flagged, or scoped differently**.",
    "Follow recovery with a **permanent guardrail** (spike, contract check, flag, weekly status).",
    "Finish with **one line proving that guardrail worked on a later project!**"
  ],
  blocks: {
    main: ["js", "Failure-story ownership & humble-brag detector"],
    intro: "Compare the **exact tone difference** when another team *also* contributed:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Taking accountability without throwing peers under the bus",
        src: "BAD:  'The API team slipped 2 weeks so our launch failed.'\nGOOD: 'The API dependency shifted late — and my miss was not building a contract\n       check and fallback mock in Week 1 or flagging risk until Week 5.'",
        notes: [
          "Instant Senior/Staff trust signal — **zero bitterness, 100% agency!**"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "real", label: "Real mistake? (0=humble-brag, 1=genuine miss)", min: 0, max: 1, value: 1 },
      { id: "own", label: "Zero blame deflection? (0=blames others, 1=100% owned)", min: 0, max: 1, value: 1 },
      { id: "proof", label: "Shows lasting guardrail + later proof? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.real) return "<b style='color:#f87171'>INSTANT EYE-ROLL:</b> Drop the humble-brag! Pick a real miss (bad estimate, unflagged bug, skipped spike)!";
      if (!v.own) return "<b style='color:#f87171'>RED FLAG:</b> Sounds defensive / blame-shifting — drop <i>'to be fair'</i> &amp; own <b>your</b> missed check/comms!";
      return v.proof
        ? "<b style='color:#4ade80'>HIGH-TRUST HIRE SIGNAL!</b> Honest ownership + calm recovery + permanent fix + proof it stuck!"
        : "<b style='color:#fbbf24'>ADD THE PAYOFF:</b> End w/ the <b>concrete guardrail</b> you built + 1 later win where it prevented a repeat!";
    }
  },
  exercises: [
    [
      "Why do interviewers dislike *'My biggest failure is I'm a perfectionist who takes on too much'*?",
      "What does it signal?",
      "Dodging honesty.",
      "Reads as **evasive and low self-awareness**! A real, modest mistake owned cleanly builds **10× more trust**."
    ],
    [
      "Rewrite: *'To be fair, PM changed requirements mid-sprint so we missed the date.'*",
      "Focus on *your* agency.",
      "Drop `'to be fair'`!",
      "*'Mid-sprint changes hit us, and **my miss** was saying yes to the extra scope without immediately proposing what to drop — so we slipped. Now I always confirm Iron Triangle trade-offs in writing right away.'*"
    ],
    [
      "Why is adding **'On the next project…'** at the end so powerful?",
      "What does it prove?",
      "Learning stuck!",
      "Turns a vague promise (*'I learned a lot'*) into **hard evidence** that the mistake **permanently improved your engineering**!"
    ]
  ],
  myths: [
    ["Hide real mistakes — tell a tiny typo or humble-brag instead.", "False — interviewers see right through it! Pick a **real, meaningful miss** you recovered from."],
    ["Explaining how other teams also messed up makes you look fairer.", "False — sounds like **blame-shifting**! Own **100% of your part** calmly."],
    ["Ending with `'I learned to be more careful'` is enough.", "False — name a **concrete habit, spike, test, or process guardrail**!"],
    ["Never tell a story where a launch actually slipped.", "False — owning a slip + **early recovery + permanent fix** impresses Senior/Staff interviewers!"],
    ["Spend 3 minutes apologizing to show humility.", "False — calm, factual, **matter-of-fact accountability** feels dramatically stronger."]
  ],
  mistakes: [
    "Saying `'to be fair…'` or blaming PM, Backend, or QA.",
    "Choosing a trivial fake failure with zero real stakes.",
    "Skipping what changed permanently afterward.",
    "Sounding emotional or bitter about a past project."
  ],
  say: "Earlier in my career, I caused us to slip a Q2 frontend milestone by two weeks because I estimated purely off the happy-path UI and skipped verifying a legacy API contract up front. By week four, we discovered pagination and error shapes didn't match our mocks, forcing late rework. My miss was clear: I assumed instead of spiking in week one, and I stayed optimistic too long before raising a yellow flag. As soon as the gap hit, I owned it directly with our PM and stakeholders — bringing two clear options: cut a secondary CSV export to fast-follow or move the full launch by two weeks — and we agreed on cutting V2 scope to ship the core safely. Afterward, I changed how I run projects: I always kick off with a one-to-two-day discovery spike on the riskiest dependency, write down explicit assumptions with OpenAPI contract checks, and send concise weekly RAG updates. On our very next major launch, that exact spike caught a schema gap five weeks early, and we shipped on time with zero surprises.",
  follow: [
    "Even when I tell a story involving other teams shifting dates, I keep the spotlight squarely on the check, assumption, or communication I owned — because that's the part I control next time.",
    ["What if I get asked about a **production bug I personally caused**?", "Follow the **exact same 4 beats**: real bug → **fast mitigation/rollback** → zero excuses → **automated test/canary guardrail added** + proof it prevented repeats!"],
    ["Should I mention **how stakeholders reacted**?", "Briefly, yes — honest early comms almost always show stakeholders appreciated transparency (*'they thanked us for flagging early with options'*)."],
    ["Why avoid **'to be fair'** phrases?", "They subtly undo accountability and sound like you're still defending yourself instead of extracting the lesson."],
    ["What if I don't want to hurt myself by picking *too huge* a disaster?", "Choose a **moderate, real sting** (2-wk slip, avoidable SEV2, bad scoping call) — **real enough to matter**, **fully recovered**, **permanently fixed**!"]
  ],
  check: [
    ["What two traps **instantly ruin** a failure / missed-deadline story?", "**Fake humble-brags** (*'I care too much'*) and **blame-shifting** (*'Backend / PM ruined it'*)!"],
    ["What ending **turns a failure story into a strong hire signal**?", "A **concrete lasting habit/guardrail** (spike, CI gate, flag) **+ 1 later project proving it worked**!"]
  ],
  quiz: [
    ["What should you do **immediately** upon realizing a deadline is slipping?", "**Flag it early** with transparent impact and **2–3 concrete options** (cut V2 vs move date)!"],
    ["Why drop phrases like **`'to be fair, specs changed'`**?", "They sound **defensive & blame-shifting** — own **your** missed scope negotiation instead!"],
    ["What replaces the weak lesson **`'I try to be more careful now'`**?", "A **specific repeatable system** (1–2d spike, contract check, feature flag, weekly RAG)!"],
    ["What tone works best when recounting a real mistake?", "**Calm, factual, zero-ego accountability** — proud of how much stronger the fix made you!"]
  ],
  keys: [
    "**Real miss (no humble-brag!)** + **100% ownership** (drop every `'to be fair'`!).",
    "**Calm recovery:** mitigate/rollback or **flag early w/ concrete options**.",
    "**Concrete guardrail** — spike, test, flag, contract check (**never `'try harder'`!**).",
    "**Proof it stuck:** 1 later sentence showing the fix **prevented a repeat**!"
  ],
  moreKeys: [
    "Staff bonus: turn your lesson into a **team-wide guardrail or template**.",
    "Never tell a failure story with zero recovery or lingering bitterness."
  ],
  rule: "Own the real mistake without a single excuse, show how you recovered calmly, and prove the guardrail you built stopped it from happening again.",
  portal: {
    good: [
      "Pick a **real miss** (zero humble-brags!), **own 100%** (no `'to be fair'` / blame!), recover calmly w/ **early options**.",
      "End with a **concrete lasting guardrail** (spike, CI check, flag) + **1 later project proving it worked!**"
    ],
    code: {
      lang: "text",
      tags: ["behavioural", "communication", "leadership"],
      src: "Real miss -> 100% Own -> Early recovery(options) -> Guardrail -> Proof it stuck!"
    }
  }
});
