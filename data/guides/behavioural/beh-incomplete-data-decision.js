registerGuide("beh-incomplete-data-decision", {
  id: "beh-incomplete-data-decision",
  track: "behavioural",
  order: 12,
  level: "Hard",
  title: "Tell me about a decision you made with incomplete data",
  concepts: ["decision making", "risk", "leadership"],
  goal: "You will be able to explain a decision you made before you had all the facts: what you knew, what you did not know, why waiting would have cost more, how you made the choice easy to reverse, and what you watched afterwards.",
  expects: "The interviewer wants calm, clear reasoning under uncertainty. They care more about how you decided than about whether you were lucky. They also want to hear that you said out loud what you did not know.",
  ask: [
    "Tell me about a decision you made without enough information.",
    "What did you know, and what were you guessing?",
    "Why did you not wait for more data?",
    "How would you have known that you were wrong?"
  ],
  words: [
    ["Incomplete data", "Having some facts but not all the ones you would like."],
    ["Known unknown", "Something you know you do not know, such as how many users have the bug."],
    ["Cost of delay", "What you lose by waiting, such as sales, trust or options."],
    ["One-way door", "A decision that is very hard to undo. It deserves more time."],
    ["Two-way door", "A decision you can undo cheaply. Decide it quickly."],
    ["Confidence level", "How sure you are, said plainly: 'I am about 70% sure'."],
    ["Tripwire", "A signal, chosen in advance, that tells you to change course, such as 'if errors pass 2%, we roll back'."],
    ["Mitigation", "Something that reduces the damage if you are wrong."],
    ["Proxy", "A stand-in measurement used when you cannot get the real one, such as support tickets instead of exact user counts."],
    ["Time-box", "A fixed amount of time for collecting more information."],
    ["Hindsight bias", "Feeling that the result was obvious, once you already know it."],
    ["Decision log", "A short note of what was decided, by whom, and on what evidence."]
  ],
  like: [
    "Deciding whether to take an umbrella",
    "You never know for certain that it will rain. You look at the sky, check the forecast for one minute, and think about what each mistake costs. Carrying an umbrella for nothing is a small cost. Arriving soaked at an interview is a large one. So you take it.",
    [
      ["Sky and forecast", "The evidence you can get quickly."],
      ["One minute, not one hour", "A time-box for research."],
      ["Comparing the two mistakes", "Looking at what each wrong choice costs."],
      ["Deciding and leaving", "Acting while you are still unsure."]
    ]
  ],
  flow: [
    "1. Separate what you know from what you are guessing",
    "2. Ask what waiting costs",
    "3. Check if the decision can be undone",
    "4. Choose, reduce the damage, and set a tripwire",
    "5. Watch the signal and adjust"
  ],
  who: ["known or guessed", "cost of waiting", "can we undo it", "tripwire", "watch and adjust"],
  read: "Walk through your reasoning: the facts, the gaps, the cost of waiting, whether it could be undone, the choice, and the signal that would have changed your mind.",
  explain: [
    "Most real decisions are made with missing information, because getting all of it takes too long. This question checks whether you decide carefully anyway. Start by dividing the facts into two lists: what you knew and what you were guessing. Saying the guesses aloud is a strength. People trust someone who says 'I am about 70% sure, and here is the part I cannot see'.",
    "Then explain why you did not wait. Waiting also has a cost: during an incident, customers are failing every minute; before a launch, options disappear. Compare the cost of each mistake, not only how likely it is. Also ask whether the choice is a one-way or a two-way door. If you can undo it in ten minutes, decide quickly. If you cannot, spend more effort, or look for a version that you can undo.",
    "Finally, show that you planned to be wrong. A tripwire, chosen before you act, keeps you honest: 'If errors do not fall within fifteen minutes, we go back.' Then tell the real outcome. It is fine if you were partly wrong. Interviewers score the reasoning, and a story where you noticed and corrected a mistake can be stronger than one where everything worked."
  ],
  steps: [
    ["Set the stakes", "Say what had to be decided, by when, and who would be affected.", "Without stakes, the uncertainty does not matter."],
    ["List the facts and the gaps", "Two facts you had, and one or two important things you did not know.", "This is what the question is asking for."],
    ["Explain the cost of waiting", "Say what one more day or one more hour would have cost.", "It shows the decision was not impatience."],
    ["Describe the options", "Name two choices and compare what happens if each one is wrong.", "Comparing mistakes is the clearest sign of good judgement."],
    ["Show how you limited the damage", "Mention the rollback, the small release or the person you told, and the tripwire.", "You planned for being wrong."],
    ["Share the outcome and the review", "What happened, what you learned later, and whether you would decide the same way again.", "It separates a good decision from a lucky one."]
  ],
  detail: {
    gives: "A story that shows you can act under pressure without pretending to be certain.",
    not: "It is not a story about trusting your gut. If your reason was 'it felt right', dig deeper: what had you seen before that made it feel right?"
  },
  tables: [
    {
      at: 4,
      title: "How much time does this decision deserve?",
      head: ["", "Cheap if wrong", "Expensive if wrong"],
      rows: [
        ["Easy to undo", "Decide now", "Decide soon, with a tripwire"],
        ["Hard to undo", "Take a short time-box", "Slow down, get help, look for a version you can undo"]
      ],
      note: "Many decisions that look like one-way doors can be made two-way with a flag or a small pilot."
    }
  ],
  more: {
    4: {
      how: "Compare the options by what each mistake would cost:",
      lang: "js",
      code: "const chanceReleaseIsTheCause = 0.6;\nconst rollBack = { costIfWrong: 1 };      // we lose one hour of new features\nconst keepGoing = { costIfWrong: 20 };     // customers keep failing at checkout\nconst risk = (chanceWrong, cost) => Number((chanceWrong * cost).toFixed(1));\nconsole.log('roll back:', risk(1 - chanceReleaseIsTheCause, rollBack.costIfWrong));\nconsole.log('keep going:', risk(chanceReleaseIsTheCause, keepGoing.costIfWrong));",
      out: "roll back: 0.4\nkeep going: 12",
      see: "Even when you are only 60% sure, rolling back is clearly the cheaper mistake."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, describe how you helped a group decide, including someone who disagreed.",
    "Explain how you recorded the decision, so that people later could see what was known at the time.",
    "Show that you judge decisions by their reasoning, not only by the outcome.",
    "Prepare an example where you deliberately waited, and why waiting was worth it."
  ],
  deeper: {
    titles: ["Helping a group decide", "Recording what was known", "Good decisions and good outcomes", "When waiting is right"],
    next: ["beh-production-incident", "beh-ambiguous-problem", "beh-disagree-and-commit"]
  },
  practice: {
    title: "Four lines before you speak",
    after: 3,
    points: [
      ["I knew", "Two facts."],
      ["I did not know", "One important gap."],
      ["Waiting would cost", "Something concrete."],
      ["I would change my mind if", "One signal."]
    ]
  },
  senior: {
    layers: {
      title: "What each level shows",
      head: ["Level", "Evidence in the story"],
      rows: [
        ["Mid-level", "Made a sensible call and told others about the risk"],
        ["Senior", "Compared the cost of mistakes and set a tripwire"],
        ["Staff", "Led a group to a decision that affected several teams, and recorded why"]
      ],
      note: "Say who had the authority to decide. It is fine if you recommended and someone else approved."
    },
    groups: [["Phrases that show calm thinking", [
      ["On confidence", "'I was about 70% sure, and I said so.'"],
      ["On being wrong", "'If that number did not drop in fifteen minutes, we would go back.'"]
    ]]],
    measure: ["Time from the first signal to the decision.", "Whether the tripwire was checked when planned."],
    code: {
      lang: "js",
      src: "const tripwire = { metric: 'checkout errors', limit: 2 };\nconst now = 3.4;\nconsole.log(now > tripwire.limit ? 'over the limit: change course' : 'under the limit: continue');",
      see: "`over the limit: change course`. The rule was chosen before the pressure started."
    },
    add: "A strong answer separates facts from guesses, explains the cost of waiting, compares the mistakes, makes the choice reversible, sets a tripwire and reviews the decision honestly."
  },
  sources: [
    ["Amazon 2015 Letter to Shareholders (one-way and two-way doors)", "https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm"],
    ["Amazon Leadership Principles (Bias for Action)", "https://www.amazon.jobs/content/en/our-workplace/leadership-principles"],
    ["Google SRE Book: Managing Incidents", "https://sre.google/sre-book/managing-incidents/"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   I recommended undoing a release before we had proof
           that it was the cause.

Situation  On a Friday, checkout errors rose from 0.3% to 3.4%.
           We had released forty minutes earlier, but a payment
           partner had also reported a small problem.

Task       As the engineer on call, I had to recommend what to do.

Action     I said what we knew: the errors and the release happened
           close together. I also said what we did not know:
           whether the partner was the cause. Finding out would take
           about an hour, and orders were failing every minute.
           Undoing the release would cost us one hour of new features.
           If I was wrong, that was a small loss.
           I was about 60% sure, and I said so. We agreed that if
           errors did not fall in fifteen minutes, we would switch
           to the partner problem.

Result     Errors were back to 0.4% in nine minutes. Later we found
           that our release sent one field in the wrong format.

Lesson     The decision was right even if the cause had been different.
           We then added an alert that compares errors before and
           after each release.`,
  walk: [
    "The stakes are clear and can be measured.",
    "The facts and the gap are stated separately, including the other possible cause.",
    "The choice compares the cost of two mistakes instead of claiming certainty.",
    "The fifteen-minute tripwire was set before acting.",
    "The lesson separates the quality of the decision from the luck of the outcome."
  ],
  blocks: {
    main: ["text", "Example decision story with each part labelled"],
    intro: "A short note is enough to record a decision:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Decision note",
        src: "Decision      Undo release 4.12\nWe know       Errors rose 40 minutes after the release\nWe don't know If the payment partner is also involved\nWhy now       Orders fail every minute\nChange if     Errors are still above 2% after 15 minutes",
        notes: ["Anyone reading this next month can see what was known at the time."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sure", label: "How sure are you? (%)", min: 10, max: 95, value: 60 },
      { id: "undo", label: "Easy to undo? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "delay", label: "Cost of waiting (1 = low, 10 = high)", min: 1, max: 10, value: 8 }
    ],
    run: v => {
      if (v.undo && v.delay >= 5) return `<b style='color:#4ade80'>Act now.</b> ${v.sure}% sure is enough when you can undo it. Set a tripwire.`;
      if (!v.undo && v.sure < 80) return "<b style='color:#f87171'>Slow down.</b> Find a version you can undo, or get one more fact.";
      if (v.delay < 5) return "<b style='color:#facc15'>You can afford a short time-box.</b> Decide when it ends, not when you feel certain.";
      return "<b style='color:#facc15'>Decide, with help.</b> Tell others the risk and prepare a fallback.";
    }
  },
  exercises: [
    ["Sort the door", "Is renaming a public API endpoint a one-way or a two-way door?", "Who depends on it?", "Close to one-way, because other systems use it. You can make it two-way by keeping the old name working for a while."],
    ["Add a tripwire", "'We turned on the new search for everyone.' Add a signal.", "What would make you go back?", "'If searches with no results rose above 8% in the first day, we would switch back.'"],
    ["Good or lucky?", "A candidate skipped all checks and nothing broke. Was it a good decision?", "Judge the reasoning.", "Not necessarily. The outcome was good, but the risk was not understood. Say what you would do differently."]
  ],
  myths: [
    ["You should sound certain.", "Saying how sure you are, and why, builds more trust."],
    ["Waiting is the safe choice.", "Waiting is also a decision, and it has a cost."],
    ["The story must prove you were right.", "Good reasoning matters more than a lucky result."],
    ["More data always improves a decision.", "After a point it only delays it. Use a time-box."],
    ["A fast decision is a careless one.", "Fast is fine when the choice is easy to undo."]
  ],
  mistakes: [
    "Never saying what you did not know.",
    "Describing a gut feeling with no reasoning.",
    "Leaving out the cost of waiting.",
    "Having no plan for being wrong."
  ],
  say: "I recommended undoing a release before we had proof that it was the cause. On a Friday, checkout errors rose from 0.3 to 3.4 percent. We had released forty minutes earlier, but a payment partner had also reported a small problem. I was on call, so I said what we knew, that the timing matched our release, and what we did not know, whether the partner was responsible. Finding out would take about an hour, and orders were failing every minute. If I was wrong about the release, undoing it would only cost us an hour of new features. I was about sixty percent sure, and I said so. We agreed that if errors did not fall in fifteen minutes, we would move to the partner problem. They were back to normal in nine minutes. Later we found a field in the wrong format. The lesson I took is to judge the decision by what we knew at the time, and we added an alert that compares errors before and after each release.",
  follow: [
    "That spoken answer is an invented example. Keep the reasoning visible and use your own facts.",
    ["What if the rollback had not helped?", "The tripwire covered that: after fifteen minutes we would have moved to the next likely cause."],
    ["Who made the final decision?", "Be exact. 'I recommended it, and the lead on call approved it' is a good answer."],
    ["Would you decide the same way again?", "Say yes or no, and base it on what you knew then."],
    ["Tell me about one you got wrong.", "Prepare a short example where a tripwire or a review helped you correct it."]
  ],
  check: [
    ["What are the two lists to make first?", "What you know, and what you are guessing."],
    ["What is a tripwire?", "A signal chosen in advance that tells you to change course."]
  ],
  quiz: [
    ["What is a two-way door?", "A decision that is cheap to undo, so you can make it quickly."],
    ["Why mention the cost of delay?", "It explains why waiting for more data was not the better choice."],
    ["What is hindsight bias?", "Feeling the result was obvious once you already know it."],
    ["How should you judge a past decision?", "By what was known at the time, not only by the outcome."]
  ],
  keys: [
    "Separate facts from guesses, out loud.",
    "Compare what each mistake would cost.",
    "Prefer choices you can undo.",
    "Set a tripwire and review honestly."
  ],
  moreKeys: ["Use a time-box for research.", "Write a short decision note."],
  rule: "Say what you know, say what you don't, choose the cheaper mistake, and watch the signal.",
  portal: {
    good: [
      "Separate facts from guesses, explain the cost of waiting, and compare what each mistake would cost.",
      "Prefer reversible choices, set a tripwire before acting, and judge the decision by what was known then."
    ],
    code: { lang: "text", tags: ["behavioural", "decision making"], src: "Knew -> Did not know -> Cost of waiting -> Chose (can undo) -> Tripwire -> Outcome + review" }
  }
});
