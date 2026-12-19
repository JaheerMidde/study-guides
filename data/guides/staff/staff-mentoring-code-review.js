registerGuide("staff-mentoring-code-review", {
  id: "staff-mentoring-code-review",
  track: "staff",
  order: 3,
  level: "Medium",
  title: "Mentoring, code review and behavioural interview stories",
  concepts: ["staff", "communication", "mentoring", "leadership"],
  goal: "You will be able to **multiply team capability through kind, high-leverage mentoring and crisp code reviews** — mastering **teaching the *why* (not just fixing PRs yourself!), Conventional Comments (`blocking`/`nit`/`praise`), pairing vs lecturing, creating safe growth stretch, and framing mentoring stories with *concrete teammate growth*!**",
  expects: "Core Senior/Staff leadership question! Interviewers check **empathy + high standards** (not arrogant gatekeeping, not rubber-stamping!), **automating style nits so humans review architecture & edge cases**, **coaching someone to find the answer rather than grabbing the keyboard**, and **real STAR stories showing lasting impact**!",
  ask: [
    "How do you run **great code reviews** that raise quality **without slowing the team down or demoralizing people**?",
    "How do you **mentor a junior or struggling teammate** effectively?",
    "How do you turn mentoring/review work into strong **behavioural interview stories**?"
  ],
  words: [
    ["Conventional Comments", "Labeling PR feedback clearly: **`blocking:`**, **`suggestion:`**, **`question:`**, **`nit:`**, **`praise:`** — kills ambiguity & tension!"],
    ["Automate the boring stuff", "Let **Prettier, ESLint, TypeScript & CI** catch formatting/imports — humans review **logic, edge cases, a11y, security & maintainability**!"],
    ["Comment on the code, not the person", "Say *'This loop could OOM on 10k rows'* — **never** *'You forgot to handle big arrays'*!"],
    ["Explain the **why** (+ link)", "Give the mental model (*why* it matters) once so the author **learns it for life**, instead of just saying *'change line 14'*!"],
    ["Don't grab the keyboard", "When mentoring, **ask guiding questions & pair** instead of silently rewriting their PR — teaches independence, not dependency!"],
    ["Psychological safety", "Making it safe to say *'I don't know'* or *'I broke this'* — without safety, people hide bugs & stop growing!"],
    ["Sponge vs Multiplier", "Doing all the hard tickets yourself = hero/bottleneck; **coaching 4 devs to own hard tickets** = **Staff Multiplier**!"],
    ["Stretch with safety net", "Giving a slightly bigger scoped project paired with **early design check-in + clear success criteria** (not throwing them in blind!)."],
    ["1-on-1 feedback fast", "Give sensitive or extensive feedback **in a 5-min call/pair** rather than leaving **25 sharp PR comments**!"],
    ["SLA on PR reviews", "Target **first review `< 24h` (ideally `< 4h`)** — slow reviews kill momentum and encourage giant PRs!"],
    ["Growth metric / outcome", "In interviews, measure mentoring by **what the mentee achieved independently** (*'now leads feature RFCs & owns checkout!'*)."],
    ["Small PR culture", "Encourage focused **`< 300-line` PRs** — tiny PRs get fast thorough reviews; 1,500-line PRs get lazy `'LGTM!'`!"]
  ],
  like: [
    "Teaching someone to cook instead of silently taking over their pan",
    "Taking the pan gets *tonight's* dinner out 5 minutes faster — leaving you cooking every night forever!",
    [
      ["PR nitpicking", "Standing behind the chef shouting about **napkin folds** while the soup burns! (**Automate lint!**)"],
      ["Coaching w/ *why*", "Explaining *'lower the heat so the garlic doesn't turn bitter'* — **sticks for life**!"],
      ["Pairing on big feedback", "Stepping in calmly for 5 minutes side-by-side instead of leaving **25 sticky notes** on their counter!"]
    ]
  ],
  flow: [
    "**Code Review:** automate lint/format → review **logic, edge cases, security, a11y & clarity** → label **`blocking` / `nit` / `praise`** → **fast `< 24h` SLA!**",
    "**Mentoring:** diagnose *why* someone is stuck (**skill gap? unclear spec? context? confidence?**) → **ask guiding questions** → **pair, don't rewrite!**",
    "**Growth loop:** give a **scoped stretch task** w/ early design check-in → celebrate wins publicly, coach privately → **step back so they own it!**",
    "**Interview story (STAR):** short context → **your specific coaching action** → **concrete outcome** (*mentee shipped X solo, promoted, or review cycle dropped!*)"
  ],
  who: ["Automate style nits", "`blocking`/`nit`/`praise`", "Teach the *why*", "Don't take keyboard", "Show mentee growth"],
  read: "**Raise the bar AND lift the person** — automate formatting, explain the *why*, switch **big PR disagreements to a 5-min call**, and **measure mentoring by independent growth!**",
  explain: [
    "**Great code reviews balance speed, quality, and kindness.** First, **never waste human brainpower on formatting, import order, or missing semicolons** — automate those in ESLint/Prettier/TypeScript so reviewers focus on **correctness, edge cases, security, a11y, API design, and long-term simplicity**. Second, prefix every comment (**`blocking:`**, **`suggestion:`**, **`question:`**, **`nit:`**, **`praise:`**) so the author knows instantly what blocks merge vs what's optional! Third, comment on **the code (never the person)**, explain the ***why***, and if a PR passes ~10 back-and-forth comments, **jump on a 5-minute call** instead of fighting in text!",
    "**Effective mentoring starts with diagnosing the real blocker:** when someone struggles, don't assume laziness or low skill — ask if it's **missing context, ambiguous requirements, fear of asking, or a real technical gap**. **Resist taking over their keyboard/PR**; pair with guiding questions (*'What happens if this request fails twice?'*), give **small scoped stretch projects** with an early 15-minute design check-in, and **praise publicly while coaching privately**.",
    "**In behavioural interviews**, weak mentoring stories sound like *'I answered their Slack questions and reviewed PRs.'* Strong **Staff-level stories** name the **specific diagnosis**, the **coaching approach you chose (and why you didn't just fix it yourself!)**, and **measurable independence afterward**: e.g., *'Six weeks later they led their first RFC solo, and PR turnaround fell from 3 days to under 1 day.'*"
  ],
  steps: [
    [
      "Automate style & catch **human-level risks** in review",
      "Push formatting, types, and basic lint to CI. Focus review on **data flow, race conditions, error states, security, a11y, and test quality**.",
      "Eliminates petty bike-shedding and elevates every PR review to real engineering craft."
    ],
    [
      "Use **Conventional Comments** (`blocking:` / `nit:` / `praise:`)",
      "Always distinguish **must-fix correctness/security issues** from **optional polish** — and leave genuine **`praise:`** for clean solutions!",
      "Authors stop guessing whether a comment blocks shipping — approvals speed up dramatically."
    ],
    [
      "Keep PRs **small (`< 300 lines`)** & reviews **fast (`< 24h`)**",
      "Encourage stacked/vertical PRs. Call out big threads in a **5-min live pairing call** instead of 25 ping-pong comments.",
      "Text debates escalate tone; a 5-minute call resolves nuance kindly and teaches twice as fast!"
    ],
    [
      "Mentor by **diagnosing first & asking guiding questions**",
      "Check if a struggling teammate lacks **context, clear spec, time, or technical skill**. Coach them toward the answer instead of rewriting their PR.",
      "Builds lasting self-reliance instead of making *you* the team bottleneck."
    ],
    [
      "Assign **scoped stretch goals** with an early check-in",
      "Give one clearly bounded feature/RFC slightly beyond their comfort zone; check design at 20% done (cheap pivot!), then let them own delivery & demo!",
      "Fastest safe way to grow mid-level engineers into confident seniors."
    ],
    [
      "Frame **mentoring STAR stories** with **independent outcomes**",
      "Brief context → **diagnosis + coaching choice** (not hero coding!) → **lasting result** (independent ownership, faster delivery, fewer bugs, promotion).",
      "Shows Staff multiplier impact unmistakably in behavioural rounds!"
    ]
  ],
  detail: {
    gives: "Higher team quality, faster PR cycle times, strong psychological safety, and engineers who grow independent.",
    not: "Kind mentoring does **NOT** mean lowering the bar or rubber-stamping `'LGTM'` — **high standards + high kindness** go together!"
  },
  tables: [
    {
      at: 2,
      title: "Weak PR comment vs High-leverage Conventional Comment",
      head: ["Weak / demoralizing", "**High-leverage Conventional Comment**"],
      rows: [
        ["'Why didn't you handle errors?'", "**`blocking:`** If `/api/save` returns `500`, the spinner hangs forever. Could we catch & show the retry banner?"],
        ["'Rename this variable.'", "**`nit:`** `isPending` might read a bit clearer than `flag`, totally optional!"],
        ["*(silence on great code)*", "**`praise:`** Love how clean this pure helper made the 3 edge-case tests!"],
        ["*(20th comment arguing architecture)*", "*(Ping)* 'Mind hopping on a quick 5-min call to align on the state shape?'"]
      ],
      note: "Always critique **the code**, explain **the why**, and **protect tone** in text!"
    }
  ],
  more: {
    2: {
      how: "Score PR review feedback clarity — distinguish **actionable + labeled** from vague nitpicks:",
      lang: "js",
      code: "function checkComment(text) {\n  const hasLabel = /^(blocking|suggestion|question|nit|praise):/.test(text);\n  const blamesPerson = /\\byou (forgot|missed|broke|didn't)\\b/i.test(text);\n  return { hasLabel, blamesPerson, strong: hasLabel && !blamesPerson };\n}\nconsole.log(checkComment('You forgot to clean up the listener'));\nconsole.log(checkComment('blocking: Listener stays attached on unmount — add return () => off().'));",
      out: "{ hasLabel: false, blamesPerson: true, strong: false }\n{ hasLabel: true, blamesPerson: false, strong: true }",
      see: "Removing `'You forgot'` and adding **`blocking:` + the exact impact** instantly lowers friction and speeds fixes!",
      trade: "When you're in a rush, leave **`praise:`** on at least one genuinely strong choice too!"
    }
  },
  staff: [
    "**Don't be the 'PR hero' who silently commits fixes onto someone else's branch at midnight!** It feels fast today — yet steals their learning and signals distrust!",
    "**Don't conflate 'friendly' with 'zero critical feedback':** letting subtle bugs or missing tests slide to avoid awkwardness hurts *both* users *and* the author's growth!",
    "**Public praise, private critique:** celebrate shipped wins and smart solutions in team channels; handle repeated gaps privately with empathy and specific examples.",
    "**Prepare 2 mentoring STAR stories before interviews:** (1) helping a **struggling teammate** diagnose & turn around, and (2) **sponsoring/growing a strong peer** to lead an RFC or migration!"
  ],
  deeper: {
    titles: [
      "**Conventional Comments** (`blocking`, `suggestion`, `nit`, `praise`)",
      "Escaping **hero-coding** into **Staff Multiplier** coaching",
      "The **5-minute call rule** when PR threads exceed ~5–10 replies",
      "Strong **mentoring STAR stories** (measuring independent growth!)"
    ],
    next: ["staff-rfc-design-doc", "staff-influence-without-authority", "star"]
  },
  practice: {
    title: "Multiplier habits",
    after: 1,
    points: [
      ["Automate boring nits", "Lint/Prettier/TS check style; humans review **bugs, security, a11y & design**."],
      ["Label + explain *why*", "**`blocking:` / `nit:` / `praise:`** — critique code, jump on a **5-min call** fast!"],
      ["Coach, don't grab keys", "Diagnose real blocker, give **scoped stretch**, measure **independent growth**!"]
    ]
  },
  senior: {
    layers: {
      title: "High-leverage review & mentoring framework",
      head: ["Dimension", "Practice", "Result"],
      rows: [
        ["Style / format", "ESLint, Prettier, TS strict", "Zero petty human nitpicks"],
        ["PR comments", "`blocking:` / `nit:` / `praise:` + *why*", "Fast merges + lasting learning"],
        ["Big disagreements", "**5-min call / pair** (no text war!)", "Higher trust & nuance"],
        ["Struggling dev", "Diagnose context/spec/skill → pair", "Turnaround w/o blame"],
        ["Interview story", "STAR ending in **mentee independence**", "Clear Staff multiplier signal"]
      ],
      note: "**High standards + High psychological safety** is the sweet spot!"
    },
    groups: [
      [
        "Non-obvious mentoring insight",
        [
          ["Why **not** 'just fix it myself'?", "Fixing it once saves 1 hour today; coaching them saves **50 hours over the next year** — and builds real bench strength!"]
        ]
      ]
    ],
    measure: [
      "**Track:** median PR review turnaround (`< 24h`), PR size (`< 300 lines`), and **mentee milestones** (first solo RFC, incident lead, promotion, shipped project)."
    ],
    code: {
      lang: "text",
      src: "Mentoring STAR skeleton:\n  S/T: Teammate missing sprint estimates & getting 15+ PR comments\n  A:   1:1 diagnosis (ambiguous tickets + fear of asking) -> pair on 1st slice\n       + 20%-checkpoint design chat + Conventional Comments\n  R:   2 months later shipped solo feature w/ 0 regressions & mentors new hire!",
      see: "Specific diagnosis, **zero hero-coding**, measurable independent growth!"
    },
    add: "Senior engineers combine **high standards with psychological safety**, automate **style nits**, use **Conventional Comments (`blocking`/`nit`/`praise`) + 5-min call rule**, **diagnose root blockers before coaching**, resist **taking over the keyboard**, and frame **STAR stories around independent mentee outcomes**."
  },
  sources: [
    ["Conventional Comments Specification", "https://conventionalcomments.org/"],
    ["Google Engineering Practices: Code Review Guide", "https://google.github.io/eng-practices/review/"]
  ],
  code: `// Simple PR health check helper (keeps reviews fast & thorough!)
function reviewReadiness({ linesChanged, ciGreen, hasDescription, isSplit }) {
  const tips = [];
  if (!ciGreen) tips.push("Wait for CI/lint green before requesting human review");
  if (!hasDescription) tips.push("Add 2-line Why + How to test + screenshot");
  if (linesChanged > 400 && !isSplit) tips.push("Consider splitting PR (< 300 lines gets 3x better review!)");
  return tips.length ? tips : ["READY: fast, high-signal review!"];
}

console.log(reviewReadiness({ linesChanged: 180, ciGreen: true, hasDescription: true, isSplit: true }));
console.log(reviewReadiness({ linesChanged: 950, ciGreen: false, hasDescription: false, isSplit: false }));`,
  walk: [
    "Automated checks (**CI/lint/types**) run *before* pulling a human away from deep focus.",
    "Small focused PRs (`< 300 lines`) get **real bug catches** — giant PRs get rushed `'LGTM'` approvals!",
    "A 2-line **Why + Screenshot** cuts reviewer ramp-up time in half.",
    "In interviews, tie review & mentoring habits directly to **team velocity & growth outcomes**."
  ],
  blocks: {
    main: ["js", "PR review-readiness helper"],
    intro: "Compare the **exact 4 root causes** to diagnose *before* coaching a struggling teammate:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Diagnose before prescribing when someone struggles",
        src: "1. Missing context / unclear spec?   -> Clarify goals & acceptance criteria\n2. Fear of asking / low safety?      -> Pair warmly & normalize questions\n3. Technical skill gap?              -> Teach the WHY + small stretch task\n4. Overload / external blocker?      -> Trim WIP & clear dependencies!",
        notes: [
          "Jumping straight to lecturing wastes time if the real issue was **unclear specs**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "lines", label: "PR size (lines changed)", min: 50, max: 1200, step: 50, value: 250 },
      { id: "replies", label: "Back-and-forth comments on 1 thread", min: 1, max: 15, value: 2 }
    ],
    run: v => {
      if (v.replies >= 6) return `<b style='color:#fbbf24'>CALL RULE (${v.replies} replies)!</b> Stop typing — jump on a <b>5-min live pairing call</b> to align kindly &amp; summarize in 2 lines!`;
      return v.lines <= 350
        ? `<b style='color:#4ade80'>SWEET SPOT (${v.lines} lines):</b> Fast, thorough review focused on logic, edge cases, security &amp; a11y!`
        : `<b style='color:#f87171'>TOO BIG (${v.lines} lines):</b> High risk of rubber-stamp LGTM — split into focused vertical PRs!`;
    }
  },
  exercises: [
    [
      "Why is leaving **`'Why didn't you memoize this?'`** worse than **`'suggestion: This runs on every keystroke — consider useMemo if profiling shows lag.'`**?",
      "Check tone, clarity, and blocking status.",
      "Conventional + code-focused.",
      "First sounds **blaming and ambiguous**; second labels **`suggestion:`** (non-blocking!), focuses on **the code**, and explains **the why**!"
    ],
    [
      "A PR thread hits **12 tense back-and-forth comments**. What should a Staff engineer do?",
      "Keep typing comment #13?",
      "Live call!",
      "Stop debating in text — suggest a **quick 5-minute call/pairing chat**, resolve empathetically, and post a 2-line **summary decision** back on the PR!"
    ],
    [
      "In a behavioural interview, what's the #1 sign a **mentoring story** is weak vs Staff-level?",
      "Check who did the hard work & what happened next.",
      "Lasting independence.",
      "Weak: *'I fixed their PRs for them.'* Strong: *'I diagnosed the root gap, coached via pairing + stretch goal, and **2 months later they delivered solo**!'*"
    ]
  ],
  myths: [
    ["A tough code reviewer flags every style nit to maintain 'high standards'.", "False — **automate style in lint/CI** so humans focus on **correctness, security, & design**!"],
    ["Mentoring means taking over a struggling dev's PR to hit the deadline.", "False — teaches dependence and makes *you* the bottleneck! **Coach & pair** so they grow."],
    ["Being kind in review means approving weak code with `'LGTM!'`.", "False — **high kindness + high standards** go together; be clear on **`blocking:`** issues!"],
    ["Always keep PR debates in text so everything stays documented.", "False — switch heated threads to a **5-min call** and write a 2-line **written summary** afterward!"],
    ["Big 1,200-line PRs save time by batching everything together.", "False — slower review, worse bug detection, and painful merge conflicts!"]
  ],
  mistakes: [
    "Writing `'you forgot'` / `'you should'` instead of commenting on the code itself.",
    "Never leaving **`praise:`** comments when someone writes genuinely great code.",
    "Giving feedback publicly in a harsh tone instead of coaching privately.",
    "Telling vague interview stories with no concrete outcome for the mentee."
  ],
  say: "I treat code review and mentoring as ways to raise the quality bar and grow the team simultaneously — never hero-coding or gatekeeping. In code reviews, I push all formatting, types, and style rules to CI automation so humans spend attention on correctness, edge cases, security, accessibility, and clarity. I encourage small PRs under 300 lines with fast turnaround, label every comment with Conventional Comments like blocking, suggestion, nit, or praise, always critique the code rather than the person, and explain the why so lessons stick. Whenever a thread gets tense or passes a few back-and-forth replies, I switch to a five-minute call and summarize the outcome in two lines. For mentoring, I diagnose the real blocker first — context, unclear specs, psychological safety, or skill — then resist taking over the keyboard, pairing with guiding questions and scoped stretch goals with an early design check-in. In behavioural stories I highlight that diagnosis, coaching choice, and lasting independent growth afterward.",
  follow: [
    "I always remind myself to praise great choices publicly and deliver sensitive critique privately — psychological safety is what actually keeps quality high over time.",
    ["What are the **Conventional Comment labels**?", "**`blocking:`**, **`suggestion:`**, **`question:`**, **`nit:`**, and **`praise:`** (plus `todo:` / `thought:`)."],
    ["When should you **fix a PR bug yourself** vs **coach the author**?", "Only jump in during an active **P0 outage/release blocker** — otherwise coach so the author owns & learns it!"],
    ["What makes a **PR review SLA** important?", "Fast reviews (`< 24h`, ideally `< 4h`) keep flow high and stop devs from stacking giant risky PRs while waiting."],
    ["How do you measure **mentoring success** in interviews?", "By **what the mentee now does independently**: solo RFCs, smoother PRs, leading incidents, helping the next new hire!"]
  ],
  check: [
    ["What belongs in **CI lint/Prettier** vs **human code review**?", "CI handles **style/format/types**; humans review **logic, edge cases, security, a11y, and maintainability**!"],
    ["What should you do when a **PR comment thread hits ~6–10 back-and-forth replies**?", "Jump on a **quick 5-minute live call/pair**, resolve warmly, and post a 2-line **summary**!"]
  ],
  quiz: [
    ["Which prefix clearly tells an author a comment is **optional**?", "**`nit:`** (or non-blocking **`suggestion:`**)."],
    ["Why comment **'This loop leaks listeners'** instead of **'You forgot cleanup'**?", "Critiquing **the code, not the person** preserves **psychological safety** and speeds fixes!"],
    ["What's the risk of **always fixing a struggling teammate's PR yourself**?", "Turns you into a **bottleneck** and steals their chance to learn & grow independent!"],
    ["What ending makes a **mentoring STAR story** Staff-level?", "Concrete **independent growth** (e.g. mentee led solo feature/RFC, faster cycles, promotion)."]
  ],
  keys: [
    "**Automate nits**, focus human review on **bugs, edges, security, a11y & clarity** (`< 300 lines`, `< 24h`).",
    "**Conventional Comments:** **`blocking:` / `suggestion:` / `nit:` / `praise:`** + explain ***why*** (+ **5-min call rule**!).",
    "**Coach, don't grab keyboard:** diagnose root blocker → guiding questions → **scoped stretch + check-in**.",
    "**STAR mentoring proof:** show **lasting independent outcome**, public praise / private critique."
  ],
  moreKeys: [
    "High standards + high kindness beat both rubber-stamping and gatekeeping.",
    "Always keep 2 real mentoring stories ready before Staff interviews!"
  ],
  rule: "Automate style, explain the why, coach instead of rewriting, and measure yourself by how independent your teammates become.",
  portal: {
    good: [
      "Automate style nits; label PR comments **`blocking:`/`nit:`/`praise:`** + explain *why*; critique **code not people**; **5-min call rule**!",
      "Mentor by diagnosing root blockers + pairing/stretch (don't grab keyboard!); end STAR stories with **independent growth**."
    ],
    code: {
      lang: "text",
      tags: ["staff", "communication", "mentoring"],
      src: "blocking: <impact + fix> | suggestion: <idea> | nit: <optional> | praise: <win>"
    }
  }
});
