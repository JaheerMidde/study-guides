registerGuide("beh-conflict-peer-senior", {
  id: "beh-conflict-peer-senior",
  track: "behavioural",
  order: 5,
  level: "Medium",
  title: "Tell me about a conflict with a peer or a senior engineer",
  concepts: ["behavioural", "communication", "leadership"],
  goal: "You will be able to recount a **real technical conflict with zero ego or drama** — **steelmanning the other engineer's view, shifting from opinions to shared goals & data/time-boxed experiments, speaking privately 1:1, and preserving a strong working relationship afterward!**",
  expects: "Maturity & collaboration filter! Interviewers watch for **respect for the other person's perspective**, **solving the conflict on *facts/metrics* rather than winning loudly**, **zero 'I proved them wrong and they looked foolish!'**, and **lasting healthy trust after the disagreement**!",
  ask: [
    "Tell me about a **conflict or strong disagreement** with a **peer or senior engineer**.",
    "How did you handle it **without damaging the relationship**?",
    "What happened when you **still disagreed** after talking?"
  ],
  words: [
    ["Steelmanning", "Explaining the **other engineer's strongest fair reason** (*'They worried about maintenance cost on a tight deadline'*), NOT turning them into a cartoon villain!"],
    ["Shared goal anchoring", "Starting from what **both of you care about** (*'We both want fast checkout with low risk'*) — turns *me vs you* into *us vs the problem*!"],
    ["Private 1:1 de-escalation", "Moving tense Slack/PR fights to a **calm private 1:1 call** — ego drops immediately without an audience!"],
    ["Data / prototype > volume", "Resolving stalemates with a **1-day benchmark, A/B test, or tiny prototype** instead of endless opinions!"],
    ["Two-way door experiment", "For reversible choices: *'Let's try Option B behind a flag for 2 weeks & check LCP/error metrics!'*."],
    ["Zero villain framing", "Never call a teammate `'stubborn'`, `'arrogant'`, or `'wrong'` — describe **competing valid trade-offs**!"],
    ["Active listening", "Repeating back *their* concern accurately (*'If I hear you right, you're worried about…'*) before pitching your view!"],
    ["Relationship outcome", "Ending with proof the **relationship stayed strong** (*'We later co-authored the next RFC together!'*)."],
    ["Curiosity > combat", "Asking *'What risk are you seeing that I might be missing?'* — unlocks real info 80% of the time!"],
    ["Escalate cleanly (if stuck)", "When deadlocked on a **one-way door**, bring **both fair options** to the Decision Owner — **zero passive-aggression**!"],
    ["Separating ideas from identity", "Debating **the architecture on the whiteboard**, never attacking the engineer holding the marker."],
    ["Technical conflict focus", "Pick a **substantive engineering/priority disagreement** (architecture, build, API, deadline) — NOT petty office gossip!"]
  ],
  like: [
    "Two engineers looking at the same bridge from opposite banks",
    "Neither is crazy — each one sees a different risk from their side of the river!",
    [
      ["Steelmanning", "Walking over to **look through their binoculars first** (*'Oh — you're watching the flood line!'*)."],
      ["Data / time-boxed spike", "Testing **one small wooden sample** in the river instead of shouting theories across the canyon!"],
      ["Us vs the problem", "Building a **stronger bridge together** — zero winners vs losers!"]
    ]
  ],
  flow: [
    "**1. Context (`20s`):** substantive **technical disagreement** (e.g., rewrite vs incremental, lib A vs B, CSR vs SSR)",
    "**2. Steelman them (`15s`):** state their **valid concern fairly** (ZERO villainizing!)",
    "**3. Move 1:1 & align on shared goal (`30s`):** listen first → frame *'us vs the problem'* → propose **criteria / data / 1-day benchmark!**",
    "**4. Resolve cleanly (`30s`):** decide on **evidence** (or **time-boxed reversible test** / Decision Owner) — **accept compromise if stronger!**",
    "**5. Relationship + Lesson (`25s`):** measurable technical win **AND** strong collaboration afterward!"
  ],
  who: ["Steelman their view", "Private 1:1 call", "Us vs the problem", "Data / 1d spike", "Strong relationship"],
  read: "**Never tell a 'I beat the stubborn villain' story** — **steelman their concern, move 1:1, test with data, resolve fairly, and show trust got *stronger* afterward!**",
  explain: [
    "Interviewers ask about conflict because **strong engineers disagree constantly** — they want to know if you're **pleasant, rigorous, and low-ego** when stakes run high! The #1 kiss-of-death answer is painting your peer/senior as *'stubborn, outdated, or wrong — until I proved them wrong in front of the VP!'* Even if you were technically right, that makes **you** sound risky to work with.",
    "**Flip the frame to 'Us vs the Problem':** start by **steelmanning the other engineer's legitimate concern** (*'They wanted to avoid adding a new dependency right before peak season — completely fair!'*). Move the conversation **out of public PR/Slack threads into a calm 1:1 call**, repeat back their core concern accurately so they feel genuinely heard, and ask **`'What risk do you see that I'm missing?'`**.",
    "**Replace opinions with shared criteria and small evidence:** run a **half-day benchmark**, build a **tiny prototype**, or agree on a **reversible 2-week flag trial** measured against agreed metrics (LCP, bundle KB, DX time). Show genuine willingness to **blend options or yield if their evidence beats yours!** End showing **both** the outcome *and* that your working relationship remained warm and respectful!"
  ],
  steps: [
    [
      "Pick a **substantive engineering conflict**",
      "Architecture trade-off, state management, SSR vs CSR, rewrite vs patch, API contract, or scope — skip personality/gossip stories!",
      "Highlights both technical judgment and interpersonal maturity simultaneously."
    ],
    [
      "**Steelman the other engineer's position** fairly",
      "State *why* their view made total sense from their seat (*'Protecting Q4 stability', 'Minimizing bundle KB', 'Avoiding team ramp cost'*).",
      "Instantly signals high EQ — interviewers relax knowing you're fair to peers!"
    ],
    [
      "Take it **1:1 privately** (no audience!)",
      "Move off public Slack/PR threads quickly into a calm 15-min call — start by **summarizing their concern back accurately**.",
      "Without a public audience, ego drops fast and real trade-offs surface."
    ],
    [
      "Anchor on **shared goals + small data**",
      "Define agreed success criteria (*LCP, risk, maintenance*), then run a **1-day benchmark / prototype** (or **reversible flagged trial**).",
      "Turns emotional debate into calm joint engineering discovery!"
    ],
    [
      "Stay open to **hybrid solutions or yielding**",
      "Sometimes the best outcome is **Option C** combining your speed win with their safety constraint — or adopting *their* approach if facts win!",
      "Proves you optimize for the **right answer**, not being right."
    ],
    [
      "Confirm **strong relationship + lasting norm**",
      "End noting both the **technical result** and **continued trust** (*'We paired on the next RFC smoothly'*), plus 1 takeaway (*'Move heated threads to 1:1 after 3 replies'*).",
      "Answers the unspoken question: *'Would I actually enjoy working with this person?'*"
    ]
  ],
  detail: {
    gives: "Proves high EQ, calm de-escalation, evidence-based decision making, and zero-ego teamwork.",
    not: "Don't pick a **fake mild preference** (*'we debated tabs vs spaces'*) — pick a real consequential disagreement!"
  },
  tables: [
    {
      at: 3,
      title: "Conflict framing: combative vs collaborative",
      head: ["Combative (Red Flag ❌)", "**Collaborative (Hire Signal ✅)**"],
      rows: [
        ["'Senior dev was stuck in the past.'", "'They prioritized **low risk & team familiarity** before peak.'"],
        ["'I argued in the 40-msg PR thread.'", "'I moved it to a **calm 1:1 call** to hear their core concern.'"],
        ["'Eventually I proved them wrong!'", "'We agreed on **benchmark criteria** & ran a **1-day spike**.'"],
        ["'I won and got my library merged.'", "'We shipped a **hybrid** keeping safety *and* winning **-1.2s LCP**!'"]
      ],
      note: "Even better: share **one conflict where *you* changed your mind** when their data beat yours!"
    }
  ],
  more: {
    3: {
      how: "Compare the **exact 3-line 1:1 opener** that defuses 90% of technical tension immediately:",
      lang: "js",
      code: "const deescalate = [\n  '1. Shared goal: We both want fast checkout without breaking Q4.',\n  '2. Steelman:    If I hear you right, you worry X raises outage risk.',\n  '3. Evidence:    Want to test a 1-day prototype against metric Y together?',\n];\nconsole.log(deescalate.join('\\n'));",
      out: "1. Shared goal: We both want fast checkout without breaking Q4.\n2. Steelman:    If I hear you right, you worry X raises outage risk.\n3. Evidence:    Want to test a 1-day prototype against metric Y together?",
      see: "Three calm sentences transform **ego clash → joint experiment**!",
      trade: "Requires genuinely listening if they point out a risk you overlooked."
    }
  },
  staff: [
    "**Don't forget power dynamics with a *senior* engineer:** stay respectful and curious (*'Help me understand the history behind why we avoided X'* — they often know a scar from 2 years ago you don't!).",
    "**Don't confuse 'avoiding conflict' with 'resolving conflict':** silently resenting someone while shipping their plan isn't harmony — voice concerns constructively **once**, then commit!",
    "**Keep the disagreement on the whiteboard:** write Option A, Option B, criteria, and risks side-by-side visually — suddenly **both** people look at the *board*, not *at each other*!",
    "**Follow up warmly after resolution:** thanking the other engineer publicly for sharpening the final solution builds huge long-term capital."
  ],
  deeper: {
    titles: [
      "**Steelmanning** the other engineer's legitimate concern",
      "Moving tense threads **1:1 privately** (no audience ego!)",
      "Turning debates into **1-day benchmarks / reversible trials**",
      "Ending with **intact/stronger relationship + Option C hybrid**"
    ],
    next: ["beh-disagree-and-commit", "star", "staff-mentoring-code-review"]
  },
  practice: {
    title: "Zero-ego conflict formula",
    after: 1,
    points: [
      ["Steelman + 1:1", "Respect their real concern; drop Slack/PR audiences fast."],
      ["Data > volume", "Shared goal + **criteria + 1-day spike / benchmark** (or hybrid Option C!)."],
      ["Strong ending", "Measurable win **AND** trusted relationship afterward!"]
    ]
  },
  senior: {
    layers: {
      title: "High-EQ conflict resolution steps",
      head: ["Move", "Why it works"],
      rows: [
        ["**1. Steelman peer's view**", "Shows fairness, zero villainizing, spots hidden context"],
        ["**2. Private 1:1 call**", "Removes audience ego & text tone distortion"],
        ["**3. Shared goal + board**", "Shifts from *me vs you* → ***us vs the problem***"],
        ["**4. Tiny benchmark / flag**", "Settles opinions with real evidence"],
        ["**5. Hybrid / Commit + credit**", "Leaves the working relationship **stronger**"]
      ],
      note: "For deadlocked **one-way doors**, co-write both options fairly for the Decision Owner — zero back-channeling!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["'I beat them!' victory lap", "Even if your architecture won, bragging that you embarrassed a senior peer makes **every interviewer nervous** to put you on their team!"]
        ]
      ]
    ],
    measure: [
      "**Self-test:** if the **other engineer** listened to your story, would they nod and say *'Yeah, that's actually fair!'*?"
    ],
    code: {
      lang: "text",
      src: "Steelman -> Move 1:1 -> Shared goal -> 1-day data/spike -> Hybrid/Outcome -> Stronger trust!",
      see: "Every Senior/Staff conflict story should pass the **'would the other person agree?'** test!"
    },
    add: "Strong conflict stories **steelman the peer/senior's valid concern**, **de-escalate privately 1:1**, anchor on **shared goals + whiteboard criteria + small benchmarks/trials**, embrace **Option C hybrids (or changing your own mind!)**, and end with **proven strong collaboration afterward**."
  },
  sources: [
    ["Radical Candor / Crucial Conversations: Moving from Debate to Dialogue", "https://www.radicalcandor.com/"],
    ["Google Engineering Practices: Handling PR Disagreements", "https://google.github.io/eng-practices/review/reviewer/pushback.html"]
  ],
  code: `// Quick EQ sanity check on a conflict story!
function auditConflict(story) {
  const tips = [];
  if (!story.steelmansOther) tips.push("Explain the other engineer's strongest valid concern fairly");
  if (!story.movedTo1on1) tips.push("Show moving tense public text to a calm private 1:1");
  if (!story.usedDataOrTrial) tips.push("Anchor on shared criteria, data, or a small spike");
  if (!story.intactRelationship) tips.push("End showing the working relationship stayed strong!");
  return tips.length ? tips : ["HIGH-EQ, LOW-EGO CONFLICT STORY!"];
}

console.log(auditConflict({
  steelmansOther: true, movedTo1on1: true, usedDataOrTrial: true, intactRelationship: true,
}));`,
  walk: [
    "Passes all **4 high-EQ checks** interviewers look for under the surface.",
    "Always run the **'would the other person nod fairly?'** gut check on your story!",
    "Remember: changing *your* mind based on their evidence also makes an extraordinary answer.",
    "Keep it focused on **substantive technical trade-offs**, not personality drama."
  ],
  blocks: {
    main: ["js", "Conflict-story EQ self-audit"],
    intro: "Compare the **exact phrasing when you need to escalate a deadlock** fairly:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Escalating a deadlocked one-way door with zero politics",
        src: "'We both care about reliability; I favor A for long-term scale, Alex favors B\nfor launch safety. Mind spending 15 min weighing these 2 trade-offs with us?'",
        notes: [
          "Always **co-present both options fairly** — never go behind a peer's back!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "private", label: "Resolved in (0=public PR war, 1=private 1:1 call)", min: 0, max: 1, value: 1 },
      { id: "method", label: "Decision driver (0=loudest voice, 1=data / 1-day spike)", min: 0, max: 1, value: 1 },
      { id: "tone", label: "Other dev framed as (0=stubborn villain, 1=steelman fair view)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.tone) return "<b style='color:#f87171'>LOW-EQ RED FLAG:</b> Villainizing teammates makes interviewers nervous to hire you — <b>steelman their valid view!</b>";
      if (!v.private) return "<b style='color:#fbbf24'>PUBLIC EGO TRAP:</b> Long PR/Slack wars harden positions — move to a <b>calm private 1:1 call!</b>";
      return v.method
        ? "<b style='color:#4ade80'>TEXTBOOK SENIOR/STAFF:</b> Steelman + 1:1 + shared goal + evidence → strong technical win <b>and</b> stronger trust!"
        : "<b style='color:#fbbf24'>OPINION STALEMATE:</b> Tie-break w/ a <b>1-day benchmark, prototype, or flagged trial!</b>";
    }
  },
  exercises: [
    [
      "Why is *'My senior engineer was stuck in old habits until I proved them wrong'* a **terrible conflict story**?",
      "What impression does it leave of *you*?",
      "Ego & disrespect.",
      "Makes you sound combative and unfair! Always **steelman their valid concern** (*e.g. Q4 stability, team ramp cost*) and show joint problem-solving."
    ],
    [
      "You and a peer are deadlocked in a **20-comment Slack/PR debate**. What is your next move?",
      "Write comment #21?",
      "Private 1:1 call!",
      "Move off the public stage into a **calm 1:1 call**, summarize their core concern back accurately, align on **shared goal + criteria**, and test with a **small spike**."
    ],
    [
      "What's the **single best litmus test** for whether your conflict story sounds fair and mature?",
      "Imagine who's sitting in the room listening.",
      "The other engineer!",
      "Ask: **'If the other engineer heard me tell this story, would they nod and say *yes, that's fair*?'**"
    ]
  ],
  myths: [
    ["Pick a conflict where you decisively crushed the other person's idea.", "False — **hybrid Option C** or **evidence-based compromise** (even changing *your* mind!) scores far higher!"],
    ["Never pick a disagreement with a *senior* engineer or tech lead.", "False — respectful, curious, data-backed pushback shows **real leadership maturity**!"],
    ["Keep technical arguments public in Slack so everyone sees you're right.", "False — audiences inflate ego; **de-escalate privately 1:1** and post a clean 2-line summary!"],
    ["Describe tabs-vs-spaces to keep the conflict story 'safe'.", "False — too trivial; pick a **real substantive engineering trade-off**!"],
    ["Skip mentioning what happened to the relationship afterward.", "False — showing **ongoing trust & collaboration** is half the point of the question!"]
  ],
  mistakes: [
    "Turning a respected colleague into a cartoon villain.",
    "Going behind a peer's back to escalate without inviting them.",
    "Avoiding stating the real stakes of the disagreement.",
    "Ending without showing healthy collaboration afterward."
  ],
  say: "On a Q4 launch, a senior engineer and I strongly disagreed on introducing a new state library versus extending our existing React context setup. Their concern was completely fair: introducing a new pattern right before peak traffic risked unfamiliar bugs and slower onboarding. When the PR thread started going in circles, I moved us into a private 1:1 call to drop the audience and hear their concern directly. I summarized back their priority — peak stability — and anchored us on our shared goal of stopping checkout re-render lag without risking launch. Instead of trading opinions, we agreed on a half-day benchmark: profile the real slowdown first and test a minimal split-context fix alongside the new library. The profiling showed splitting context removed 80 percent of wasted renders with zero new dependency — so I actually adopted a tighter version of their simpler path, and we documented when to revisit a dedicated store later. We shipped smoothly with zero launch incidents and went on to co-author our next RFC together.",
  follow: [
    "I always remind myself that the best litmus test for any conflict story is asking whether the other engineer would nod fairly if they were listening in the room.",
    ["Why move debates **1:1 privately**?", "Audiences trigger **defensiveness & ego**; a private call turns *debate* into *joint curiosity* fast!"],
    ["What if we're **genuinely deadlocked** on a one-way door?", "**Co-write both options fairly** and bring them together to the named Decision Owner — never back-channel!"],
    ["What makes **changing your *own* mind** a great ending?", "Proves **zero ego** — you genuinely care more about **getting it right** than *being* right!"],
    ["How do you handle a conflict with someone **more senior**?", "Start with **curiosity about history** (*'What burned us before?'*), bring clear data, and stay collaborative throughout."]
  ],
  check: [
    ["What is the **#1 litmus test** for a mature conflict story?", "If the **other engineer heard it**, would they nod and say ***'Yes, that's fair!'***?"],
    ["How should you resolve a **stalemate over opinions**?", "Anchor on **shared goals + criteria** and run a **1-day benchmark / prototype / reversible trial**!"]
  ],
  quiz: [
    ["What does **steelmanning** a peer's view mean?", "Stating the **strongest, fairest version** of their concern (never villainizing them!)."],
    ["Why move a heated **PR/Slack argument** into a **1:1 call**?", "Removes public audience ego & text tone misunderstandings — turns **debate into dialogue**!"],
    ["If escalation is needed on a **one-way door**, how should you do it?", "**Together**, presenting **both options fairly** to the Decision Owner (never behind their back!)."],
    ["What should the **ending** prove beyond the technical result?", "That your **working relationship remained strong & collaborative** afterward!"]
  ],
  keys: [
    "**Steelman first:** state their **strongest fair concern** — zero villainizing!",
    "**De-escalate privately 1:1:** drop the audience, echo back their concern, anchor **shared goal**.",
    "**Evidence > volume:** 1-day benchmark, prototype, or reversible trial (+ open to Option C / yielding!).",
    "**Strong ending:** clean technical win **AND** trusted relationship afterward!"
  ],
  moreKeys: [
    "Put options on a **shared whiteboard** so both look at the problem, not each other.",
    "Never back-channel escalate without inviting the peer!"
  ],
  rule: "Respect their view, drop the audience, test the facts together, and keep the friendship intact.",
  portal: {
    good: [
      "**Steelman** peer's concern, move heated threads **1:1 privately**, anchor on **shared goal**, resolve via **data / 1-day spike**.",
      "Zero villainizing, open to hybrids/changing your mind, end showing **intact/stronger collaboration**!"
    ],
    code: {
      lang: "text",
      tags: ["behavioural", "communication", "leadership"],
      src: "Steelman -> 1:1 -> Shared goal -> Data/spike -> Hybrid/Outcome -> Strong trust"
    }
  }
});
