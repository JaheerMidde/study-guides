registerGuide("beh-disagree-and-commit", {
  id: "beh-disagree-and-commit",
  track: "behavioural",
  order: 6,
  level: "Medium",
  title: "Tell me about a time you disagreed with a decision and then committed to it",
  concepts: ["behavioural", "leadership", "communication"],
  goal: "You will be able to deliver a **textbook 'Disagree and Commit' story** — **voicing your principled objection clearly with data (no silent nodding!), accepting the Decision Owner's call gracefully, executing 100% wholeheartedly (NO passive-aggressive sabotage or 'I told you so'!), and reflecting honestly on what happened!**",
  expects: "Senior/Staff maturity check! Interviewers test **two rare traits together**: **(1) Backbone** (you didn't stay silent — you brought real evidence/risks!) and **(2) Trust & Humility** (once decided, you stopped re-litigating, backed the plan **100% in front of the team**, and judged the outcome honestly!).",
  ask: [
    "Tell me about a time you **disagreed with a decision** — and **committed to it** anyway.",
    "How do you avoid **sabotaging a plan** you didn't agree with?",
    "When should you **commit** vs **NOT commit** (escalate further)?"
  ],
  words: [
    ["Disagree and Commit", "Voicing concerns honestly with data **before** the call, then **supporting the final decision 100%** once made!"],
    ["Backbone (part 1)", "Speaking up respectfully with concrete risk/trade-offs — **not** staying quiet and complaining later in DMs!"],
    ["Full commitment (part 2)", "Backing the chosen plan **publicly and in execution** — making it *succeed*, never secretly waiting for it to fail!"],
    ["Zero 'I told you so'", "Even if your risk materialized later, focusing calmly on **fixing it & learning** — never gloating!"],
    ["Two-way door framing", "Recognizing **reversible decisions** deserve fast commit + a **review metric / checkpoint** (e.g. revisit in 30 days!)."],
    ["Mitigating your concern", "Smart move: committing to the decision **while adding 1 small safeguard** (flag, monitoring, rollback) covering the risk you flagged!"],
    ["Passive-aggressive compliance", "The anti-pattern: saying `'Fine, whatever'` → slowing delivery → whining to peers behind the lead's back!"],
    ["Red-line boundary (when NOT)", "Never 'disagree and commit' on **ethics, illegal acts, blatant security breaches, or severe user harm** — escalate properly!"],
    ["Decision Owner clarity", "Respecting *who* holds accountability for the call (PM on product bet, TL on architecture, Exec on company strategy)."],
    ["Honest outcome", "Great stories work **either way**: either *they were right* (humble lesson!) **OR** your risk appeared (helped fix it cleanly with zero gloating!)."],
    ["Stop re-litigating", "Once decided, **not** dragging the exact same argument back up in 4 consecutive meetings!"],
    ["Public unity, private candor", "Debating candidly inside the RFC/room — presenting a **united front** to junior devs & partners afterward."]
  ],
  like: [
    "Co-piloting a plane once the captain calls the flight path",
    "Speak up clearly during the pre-flight weather check — once in the air, **fly the chosen route together!**",
    [
      ["Disagree (pre-flight)", "Pointing calmly to the **radar storm cell** + proposing Route B."],
      ["Commit (in the air)", "Backing **Route A 100%**, keeping radio watch for the storm you flagged (**small safeguard!**)."],
      ["Zero 'I told you so'", "Whether Route A lands smoothly or hits bumps, **never sulking in the cockpit!**"]
    ]
  ],
  flow: [
    "**1. Context + stakes (`20s`):** meaningful decision (product bet, timeline, library, architecture) — **reversible / non-ethical!**",
    "**2. Disagree constructively (`30s`):** voiced concern **once, calmly, with data/risks** + proposed alternative to the Decision Owner",
    "**3. Decision made + Commit (`35s`):** stopped re-litigating → backed it **publicly** → built it **wholeheartedly** + added **1 small metric/safeguard**",
    "**4. Outcome + Lesson (`35s`):** honest result (ZERO `'I told you so'`!) — **what I learned about trusting different lenses!**"
  ],
  who: ["Voice w/ data", "Stop re-litigating", "Back 100% publicly", "Add 1 safeguard", "Zero 'I told you so'"],
  read: "**Speak up honestly once, then make the chosen plan succeed as if it were your own** — add one **light safeguard** if needed, and **never gloat afterward!**",
  explain: [
    "Many engineers nail **only half** of *Disagree and Commit*. Half stay **silent** (zero backbone — nod in the meeting, complain afterward!). The other half keep **re-opening the argument every week** (zero commitment — demoralizing the team!). Interviewers test **both halves together**: did you raise real evidence respectfully, *and* once the Decision Owner decided, did you **put 100% of your energy into making it succeed**?",
    "**Two details make a Disagree-and-Commit story truly shine:** **(1) Smart mitigation** — committing to the plan while calmly wiring **one small tripwire/safeguard** (e.g., *'I'll ship Option A 100% — let's put a canary flag + LCP dashboard on it so we spot any dip early'*). **(2) Public unity** — never rolling your eyes to junior devs saying *'Leadership forced this dumb plan'*! Present the decision fairly with its *why*.",
    "**Both endings work brilliantly:** if **the decision succeeded**, owning *'They saw the bigger business picture I missed!'* shows massive humility; if **your flagged risk actually appeared**, responding **without a single `'I told you so'`** — calmly helping pivot using the metric you wired — looks pure Staff-grade! (And briefly note the **red line**: never commit to **unethical, illegal, or severe security/safety** decisions!)"
  ],
  steps: [
    [
      "Pick a **real, meaningful, non-ethical disagreement**",
      "Shipping a simpler MVP, picking a vendor/tool, deferring a refactor, prioritizing speed over polish for a key launch.",
      "Big enough to test real ego — safe enough that committing was genuinely professional!"
    ],
    [
      "Show **Backbone**: voice concerns **clearly with data**",
      "Lay out concrete risks, trade-offs, and your proposed alternative cleanly (in the RFC / design chat) — **no whining, no ultimatums**.",
      "Proves you aren't a passive yes-person."
    ],
    [
      "Accept the **Decision Owner's call** & **stop re-litigating**",
      "Once heard and decided, say explicitly: *'I see your priority — I still have concern X, and I'm committed to making this succeed.'*",
      "Explicit commitment removes lingering ambiguity and earns huge trust!"
    ],
    [
      "Commit **100% in public AND in code**",
      "Present the plan respectfully to your team (zero eye-rolling!), write your best code, and **actively help unblock it** — never slow-walk it!",
      "Kills passive-aggressive compliance completely."
    ],
    [
      "Add **1 lightweight safeguard** (metric / checkpoint / flag)",
      "Track the exact risk you flagged (e.g. **30-day review metric**, feature flag, rollback) calmly *without* blocking launch.",
      "Turns raw disagreement into **smart, measurable risk management**!"
    ],
    [
      "Share the **honest outcome + Lesson** (zero gloating!)",
      "Whether it succeeded (humbled by their business lens!) or needed a pivot (calmly fixed w/ zero `'I told you so'`!), extract **1 real leadership takeaway**.",
      "Demonstrates rare emotional maturity and strategic perspective."
    ]
  ],
  detail: {
    gives: "Proves you can debate fiercely *and* execute loyally — trusted by both peers and executives.",
    not: "Disagree-and-commit **never** applies to **fraud, illegal acts, severe security leaks, or user harm** — escalate those properly!"
  },
  tables: [
    {
      at: 3,
      title: "The 3 ways engineers handle losing a decision",
      head: ["Behavior", "What it looks like", "Interview score"],
      rows: [
        ["**Silent compliance**", "Says nothing, complains in DMs later", "Low (no backbone + gossip)"],
        ["**Passive sabotage**", "Re-litigates weekly, tells team *'dumb idea'*", "**Reject! (toxic!)**"],
        ["**Disagree & Commit ✅**", "Voiced risks w/ data → **100% execution + safeguard**", "**Strong Hire ✅**"]
      ],
      note: "Say the sentence aloud: *'I've shared my concern — now I'm fully committed to making this work!'*"
    }
  ],
  more: {
    5: {
      how: "Compare **two winning endings** — notice **neither** says *'I told you so!'*:",
      lang: "js",
      code: "const endings = {\n  theyWereRight: 'Their bet drove +18% signups — taught me to weigh market timing alongside purity.',\n  riskAppeared:  'Latency ticked up; our flag caught it Day 2 & we tuned it calmly (zero \"told you so!\").',\n};\nconsole.log('both strong:', Object.keys(endings).length);",
      out: "both strong: 2",
      see: "**Both** outcomes radiate huge maturity when handled with humility and zero ego!",
      trade: "Remember to pick a **real** disagreement — not a trivial cosmetic preference."
    }
  },
  staff: [
    "**Don't forget the exact magic words!** Saying *`'I still worry about X, AND I'm fully committed to making this succeed'`* relieves enormous tension in real leadership rooms!",
    "**Never complain downward!** Telling junior engineers *'PM made us ship this awful shortcut'* destroys team morale — explain the **business constraint fairly** instead!",
    "**Know your red line:** distinguish **judgment calls / two-way doors** (commit!) from **ethics, law, or severe security/safety risk** (escalate firmly, document risk, refuse harm!).",
    "**Make the 30-day review objective:** if you added a checkpoint metric, evaluate it **fairly** — even hoping the chosen path beats your guess!"
  ],
  deeper: {
    titles: [
      "**Both halves**: Backbone (voice w/ data) + Trust (100% execution!)",
      "Adding **1 smart safeguard / 30-day metric** instead of stalling",
      "**Public unity** (never complain downward to junior devs!)",
      "The **red line**: when **NOT** to disagree and commit"
    ],
    next: ["beh-conflict-peer-senior", "beh-cross-team-dependency", "star"]
  },
  practice: {
    title: "Disagree & Commit checklist",
    after: 1,
    points: [
      ["Voice clearly once", "Data + risk + alternative — **zero silent nodding**."],
      ["Commit 100% publicly", "Stop re-litigating, **no downward complaining**, add **1 light safeguard**!"],
      ["Zero gloating", "Honest outcome (**humbled OR calm fix**) + **ethics/security red line**!"]
    ]
  },
  senior: {
    layers: {
      title: "Disagree-and-Commit anatomy",
      head: ["Phase", "Exact behavior"],
      rows: [
        ["**Pre-decision**", "Raise risk/data respectfully + propose alternative"],
        ["**Decision point**", "Say explicitly: *'I'm committed to making this work.'*"],
        ["**Execution**", "100% effort, **public unity**, **+1 light metric/flag**"],
        ["**Aftermath**", "Zero `'I told you so'`; learn from whichever side proved right!"],
        ["**Red line**", "Never commit to **illegal, unethical, or severe security harm**"]
      ],
      note: "Picking a story where **the other decision actually won** is an underrated humility flex!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Complaining downward to juniors", "Saying *'Well, leadership forced this!'* poisons team ownership — always frame the **real business constraint fairly**!"]
        ]
      ]
    ],
    measure: [
      "**Self-test:** did you make the plan you disagreed with **genuinely stronger** in execution?"
    ],
    code: {
      lang: "text",
      src: "'I disagree on [specific risk], because [data]. If we still go with [Option A],\nI'll commit 100% — let's just put a [flag / 30-day metric] on it so we learn fast!'",
      see: "Direct, respectful, decisive, and **zero ego**!"
    },
    add: "Strong answers prove **both backbone (data-backed objection) AND loyalty (100% execution, public unity, stop re-litigating)**, wire **1 lightweight safeguard/review metric**, end with **zero `'I told you so'` (bonus if *they* were right!)**, and explicitly recognize the **ethics/security red line**."
  },
  sources: [
    ["Amazon Leadership Principles: Have Backbone; Disagree and Commit", "https://www.aboutamazon.com/about-us/leadership-principles"]
  ],
  code: `// Quick sanity check: does your story cover BOTH halves?
function auditDisagreeCommit(s) {
  const missing = [];
  if (!s.voicedWithData) missing.push("Show speaking up clearly w/ data (backbone!)");
  if (!s.fullExecution) missing.push("Show 100% public & coding support after decision");
  if (s.saidToldYouSo) missing.push("Remove gloating — stay calm & learning-focused!");
  if (!s.respectsRedLine) missing.push("Verify this wasn't an ethics/security violation!");
  return missing.length ? missing : ["TEXTBOOK DISAGREE & COMMIT!"];
}

console.log(auditDisagreeCommit({
  voicedWithData: true, fullExecution: true, saidToldYouSo: false, respectsRedLine: true,
}));`,
  walk: [
    "Verifies both **backbone** (`voicedWithData`) and **loyalty** (`fullExecution`).",
    "Flags gloating (`saidToldYouSo`) immediately — biggest hidden trap!",
    "Checks the **red line** (don't blindly commit to serious security/ethical harm).",
    "Bonus: add **1 small safeguard/flag** you wired while executing 100%!"
  ],
  blocks: {
    main: ["js", "Disagree & Commit self-audit"],
    intro: "Remember the **clean distinction** separating when to commit vs escalate:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "When to Commit vs When NOT to Commit",
        src: "COMMIT:        Product bets, architecture trade-offs, tooling, scope cuts (reversible/judgment calls)\nDO NOT COMMIT: Fraud, illegal actions, severe security/PII breaches, blatant user harm!",
        notes: [
          "Stating that boundary naturally shows real Principal/Staff integrity!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "spoke", label: "Voiced concern w/ data? (0=silent, 1=clear)", min: 0, max: 1, value: 1 },
      { id: "backed", label: "After decision (0=complained/slow, 1=100% backed + flag)", min: 0, max: 1, value: 1 },
      { id: "gloat", label: "Risk hit later -> 'I told you so'? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (!v.spoke) return "<b style='color:#fbbf24'>MISSING BACKBONE:</b> Staying silent isn't committing — voice concrete risks clearly <b>before</b> the call!";
      if (!v.backed) return "<b style='color:#f87171'>RED FLAG (SABOTAGE):</b> Complaining downward or slow-walking destroys team trust!";
      return v.gloat
        ? "<b style='color:#f87171'>EGO LEAK:</b> Never say <i>'I told you so!'</i> — pivot calmly using the safeguard/metric you wired!"
        : "<b style='color:#4ade80'>STRONG HIRE SIGNAL!</b> Principled objection + wholehearted execution + calm safeguard + zero ego!";
    }
  },
  exercises: [
    [
      "Why isn't *'I disagreed silently, stayed quiet, and did what they told me'* a **good** Disagree & Commit story?",
      "Which half is missing?",
      "Backbone!",
      "It skips the **honest disagreement**! Good engineers raise real data-backed risks *before* the decision, then commit wholeheartedly once decided."
    ],
    [
      "Your warned risk **actually breaks 2 weeks after launch**. What do you say in the meeting?",
      "Say *'See? I warned everyone!'*?",
      "Zero gloating.",
      "**Never!** Focus 100% on **calm recovery & learning** using the flag/metric you set up — zero `'I told you so'`!"
    ],
    [
      "Name **1 situation** where you should **NOT** disagree and commit.",
      "Think beyond tech preferences.",
      "Red line.",
      "**Illegal acts, fraud, severe security/PII breaches, or blatant customer harm** — escalate firmly through proper channels!"
    ]
  ],
  myths: [
    ["Disagree & Commit means blindly agreeing with leadership.", "False — requires **honest data-backed pushback *before* the call**!"],
    ["Keep bringing up your objection every sprint until they cave.", "False — once decided, **stop re-litigating** and execute 100%!"],
    ["Tell junior devs *'I didn't want this either, blame PM'* to bond.", "False — **complaining downward** destroys morale & ownership!"],
    ["Only tell a story where **your** warning turned out right.", "False — stories where **their bet won** (teaching you a bigger lens!) are *even stronger*!"],
    ["Disagree & Commit applies even to serious security/legal violations.", "False — **ethics, law, and severe harm** are hard red lines!"]
  ],
  mistakes: [
    "Picking a petty disagreement nobody cared about.",
    "Sounding bitter or smug while telling the outcome.",
    "Skipping the concrete safeguard/checkpoint you added.",
    "Forgetting to keep presenting a united front to the team."
  ],
  say: "Ahead of a major enterprise launch, our PM and lead decided to ship a tight customer-facing dashboard using polling every 10 seconds instead of building Server-Sent Events first. I disagreed initially because I worried polling would increase backend load and feel sluggish, and I brought a quick load estimate plus an SSE prototype timeline to the design chat. Our PM explained the real constraint: the enterprise pilot deadline couldn't slip, and SSE infra wasn't battle-tested yet — so polling was the right two-way door for v1. Once the call was made, I said clearly that I'd commit 100 percent to making it succeed, backed it publicly to the team without complaining, and proposed two light safeguards: pause polling when document.hidden and track API load plus a 30-day revisit trigger. We hit the deadline smoothly, signed the pilot, and saw polling load stayed completely flat under 30 percent capacity — teaching me to weigh time-to-market just as heavily as technical elegance!",
  follow: [
    "And I always note there's a clear red line: disagree-and-commit works for judgment calls and reversible bets, never for ethics, legal compliance, or serious security risks.",
    ["Why is **showing their bet actually won** such a strong twist?", "Proves **zero ego and real business growth** — you genuinely learned to see through someone else's lens!"],
    ["How do you handle **a team member still grumbling** after the decision?", "Listen briefly privately, validate the concern, restate the **real constraint**, and keep everyone focused on executing + watching the review metric."],
    ["Why add **1 small safeguard** (flag / metric / pause) when committing?", "Lets you **move fast immediately** while objectively measuring the risk you flagged!"],
    ["What phrase signals **clean commitment** in a room?", "*'I still have concern X, and I've been heard — I'm fully committed to making this succeed!'*"]
  ],
  check: [
    ["What **2 traits** does *Disagree and Commit* test simultaneously?", "**Backbone** (speak up w/ data before) **AND** **trust/loyalty** (execute 100% after, no sabotage)!"],
    ["Should you **ever** say *'I told you so'* if your flagged risk happens later?", "**NO** — focus calmly on fixing & learning using your safeguard/metric!"]
  ],
  quiz: [
    ["What's a smart move when committing to a plan you still worry about?", "Add **1 lightweight safeguard** (feature flag, monitoring metric, or 30-day review)!"],
    ["Should you tell junior engineers *'PM forced this bad plan'*?", "**No** — keep **public unity** and explain the real business constraint fairly!"],
    ["When should you **NOT** disagree and commit?", "**Ethics, illegal acts, severe security/PII leaks, or major user harm**!"],
    ["What happens if you keep re-opening the debate every single week?", "Stalls execution & erodes trust — **stop re-litigating** once decided!"]
  ],
  keys: [
    "**Part 1 — Backbone:** voice concrete risk/data + alternative **respectfully once**.",
    "**Part 2 — Commit 100%:** stop re-litigating, **public unity**, **+1 light safeguard/metric**!",
    "**Zero `'I told you so'`:** either ending works (**extra humility** when *their* bet won!).",
    "**Red line:** never commit to **unethical, illegal, or severe security harm**."
  ],
  moreKeys: [
    "Explicitly say: *'I'm fully committed to making this succeed!'*",
    "Don't complain downward to teammates after the room decides."
  ],
  rule: "Debate with data, commit with your whole heart, watch one smart metric, and leave your ego at the door.",
  portal: {
    good: [
      "Both halves: **Backbone** (raise risk w/ data once) + **100% Commit** (public unity, stop re-litigating, **+1 light safeguard/metric**!).",
      "Zero `'I told you so'` (bonus when *they* were right!). Hard **red line** on ethics, law & severe security harm."
    ],
    code: {
      lang: "text",
      tags: ["behavioural", "leadership", "communication"],
      src: "Voice w/ data -> Commit 100% -> +1 Safeguard -> Zero gloating (Red line: ethics/sec)"
    }
  }
});
