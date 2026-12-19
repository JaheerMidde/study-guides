registerGuide("beh-mentoring-junior", {
  id: "beh-mentoring-junior",
  track: "behavioural",
  order: 8,
  level: "Medium",
  title: "Tell me about mentoring a struggling or junior teammate",
  concepts: ["mentoring", "leadership", "communication"],
  goal: "You will be able to tell a true two-minute story about helping a teammate improve: how you found out what was really wrong, what you changed in the way you worked with them, and how you knew it helped.",
  expects: "The interviewer is asking: do people get better around you? They listen for curiosity before advice, respect for the person, a plan that fits the cause, and a result that belongs to the teammate rather than to you.",
  ask: [
    "Tell me about a time you helped a junior or struggling teammate.",
    "How did you work out what the real problem was?",
    "How did you know your help was working?",
    "What would you have done if it had not worked?"
  ],
  words: [
    ["Mentoring", "Helping someone grow by sharing experience, asking questions and giving feedback over time."],
    ["Coaching", "Asking questions so the person finds the answer, for example 'what have you tried so far?'"],
    ["Sponsoring", "Using your own credibility to get someone an opportunity, such as suggesting they lead a project."],
    ["Root cause", "The real reason behind the problem. Slow work may come from unclear tasks, not from weak skills."],
    ["Psychological safety", "Feeling safe to say 'I don't understand' without being judged."],
    ["Pair programming", "Two people solving one task together, one typing and one thinking aloud."],
    ["Scaffolding", "Giving a lot of support at first and removing it step by step, like training wheels."],
    ["Feedback loop", "How quickly someone learns whether their work is right. Shorter loops mean faster learning."],
    ["SBI feedback", "Situation, Behaviour, Impact: 'In yesterday's review (S), the PR had no tests (B), so we could not merge it (I)'."],
    ["One-to-one", "A regular private conversation between two people."],
    ["Stretch task", "Work slightly beyond what someone can do today, with support nearby."],
    ["Escalation", "Involving a manager, done openly and only when support has not been enough."]
  ],
  like: [
    "Teaching someone to ride a bicycle",
    "You do not shout 'balance better'. You find out why they wobble: is the seat too high, are they scared, or are they looking at the wheel? You hold the saddle, then hold it lightly, then let go.",
    [
      ["Finding why they wobble", "Looking for the root cause before giving advice."],
      ["Holding the saddle", "Pairing closely at the start."],
      ["Letting go slowly", "Removing support step by step."],
      ["They ride alone", "The result is their success, not yours."]
    ]
  ],
  flow: [
    "1. Notice a pattern, without judging",
    "2. Ask privately and listen for the real cause",
    "3. Agree on one or two small goals together",
    "4. Support closely, then step back",
    "5. Check the result and share the credit"
  ],
  who: ["ask first", "find the cause", "small goals", "step back", "their win"],
  read: "Tell the story in this order: what you noticed, what you learned by asking, the small plan you made together, how you stepped back, and what your teammate can now do without you.",
  explain: [
    "This question is about you making someone else better. Many candidates answer with 'I explained things to them', which only shows that you know things. A stronger story shows that you were curious first. Someone who is 'slow' might be blocked by unclear tickets, afraid to ask, missing one skill, or going through something outside work. Each needs different help.",
    "The middle of your story should be a small plan that fits the cause. If they were afraid to ask, you might agree on a rule such as 'stuck for 30 minutes, then message me'. If tasks were unclear, you might write the first plan together before coding. Good help also has an end: you do more at the start and less each week, so the person becomes independent instead of relying on you.",
    "Finish with evidence that belongs to them. 'They led the next feature' or 'they started reviewing other people's code' is better than 'they thanked me'. If the story did not end well, you can still use it. Say what you tried, when you spoke to your manager, and what you learned. Protect the person: do not use their name and do not make them sound foolish."
  ],
  steps: [
    ["Pick a true story", "Choose a time when someone clearly changed. It does not need to be a formal mentee. An intern, a new joiner or a peer learning React all count.", "A small real story survives follow-up questions. An invented one does not."],
    ["Open with one line", "For example: 'I helped a new teammate go from stuck pull requests to leading a feature in about three months.'", "The listener knows straight away why the story fits."],
    ["Show how you found the cause", "Describe the private conversation and the question you asked, such as 'walk me through how you started this ticket'.", "This is the part that shows maturity. Skipping it makes you sound like a lecturer."],
    ["Describe the plan and one choice", "Name one or two things you did and one thing you decided not to do, for example 'I chose not to rewrite their code, because they would not have learned from it'.", "A rejected option proves you were making decisions."],
    ["Show how you stepped back", "Explain how support shrank: pairing twice a week, then once, then only reviews.", "It proves the goal was independence."],
    ["End with their result and your lesson", "Give one observable change, then one honest thing you would do sooner next time.", "The lesson shows you are still learning how to mentor."]
  ],
  detail: {
    gives: "A warm, specific story that shows leadership without needing a manager title.",
    not: "Mentoring is not doing the other person's work, and it is not a replacement for their manager when there is a serious performance problem."
  },
  tables: [
    {
      at: 3,
      title: "Same symptom, different cause",
      head: ["What you saw", "Possible cause", "Help that fits"],
      rows: [
        ["Pull requests take two weeks", "Tasks are too big or unclear", "Split the work and agree on the plan first"],
        ["Goes silent when stuck", "Afraid to look weak", "Agree on a time limit, then ask. Share your own mistakes"],
        ["Same review comments each time", "Missing one concept", "Pair on that concept, then let them explain it back"],
        ["Quality dropped suddenly", "Something outside work, or burnout", "Ask kindly and involve the manager if they agree"]
      ],
      note: "If you give the same advice for all four, you skipped the listening step."
    }
  ],
  more: {
    5: {
      how: "Support should shrink over time. This small plan shows the shape:",
      lang: "js",
      code: "const weeks = [1, 2, 4, 8];\nconst pairingHours = (week) => Math.max(0, 4 - Math.floor(week / 2));\nfor (const w of weeks) console.log('week ' + w + ': ' + pairingHours(w) + ' hours of pairing');",
      out: "week 1: 4 hours of pairing\nweek 2: 3 hours of pairing\nweek 4: 2 hours of pairing\nweek 8: 0 hours of pairing",
      see: "The number itself is not important. The direction is: it goes down to zero."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, show how you helped more than one person: an onboarding guide, example pull requests, or a weekly review session.",
    "Explain the difference between mentoring and sponsoring. Senior people also put others forward for visible work.",
    "Be ready to explain when you involved the manager and how you stayed open about it with the teammate.",
    "Say what mentoring cost you in time, and how you planned for it. This shows you treat it as real work."
  ],
  deeper: {
    titles: ["Turning one-to-one help into team habits", "Mentoring compared with sponsoring", "When and how to involve a manager", "Making time for mentoring"],
    next: ["star", "beh-conflict-peer-senior", "beh-proudest-project"]
  },
  practice: {
    title: "Build your story in ten minutes",
    after: 3,
    points: [
      ["Person and pattern", "Who, without a name, and what did you notice?"],
      ["Real cause", "What did you learn only because you asked?"],
      ["Their result", "What can they do now without you?"]
    ]
  },
  senior: {
    layers: {
      title: "How the same story sounds at each level",
      head: ["Level", "What you show"],
      rows: [
        ["Mid-level", "You were patient and helped with a skill"],
        ["Senior", "You found the cause and made the person independent"],
        ["Staff", "You improved the system, so the next person did not struggle in the same way"]
      ],
      note: "Choose the version that is true for you. Do not stretch it."
    },
    groups: [["Follow-ups to prepare", [
      ["'What if they had not improved?'", "Say how long you would try, and how you would involve the manager openly."],
      ["'What did you get wrong?'", "For example: I gave answers too quickly in the first week."]
    ]]],
    measure: ["Time from starting a task to a merged pull request.", "Number of repeated review comments.", "Work they now lead alone."],
    code: {
      lang: "js",
      src: "const before = { daysToMerge: 10, reviewRounds: 5 };\nconst after = { daysToMerge: 3, reviewRounds: 2 };\nconsole.log('days to merge: ' + before.daysToMerge + ' -> ' + after.daysToMerge);",
      see: "`days to merge: 10 -> 3`. These are example numbers. Use your own, or describe the change in words."
    },
    add: "A strong answer shows curiosity before advice, help that matches the cause, support that shrinks, a result owned by the teammate, and one honest lesson."
  },
  sources: [
    ["StaffEng: Guides on leading and sponsoring others", "https://staffeng.com/guides/"],
    ["Google re:Work: Understanding team effectiveness", "https://rework.withgoogle.com/en/guides/understanding-team-effectiveness"],
    ["MIT Career Advising: The STAR method", "https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   I helped a new teammate go from stuck pull requests
           to leading a feature in about three months.

Situation  A junior engineer joined our checkout team. Their pull
           requests stayed open for about two weeks.

Task       I was not their manager, but I reviewed most of their code,
           so I was in a good place to help.

Action     I asked them to walk me through how they started a ticket.
           They were building everything before showing anyone,
           because they were worried about looking slow.
           We agreed on two habits: a five-line plan before coding,
           and a message to me after 30 minutes of being stuck.
           I chose not to rewrite their code, because they would have
           learned less. We paired twice a week, then once, then not at all.

Result     Their pull requests merged in about three days, and they led
           the next address-form feature themselves.

Lesson     I should have asked that first question in week one,
           instead of leaving longer review comments.`,
  walk: [
    "The headline gives the whole story in one sentence.",
    "The Task line is honest about the role: a reviewer, not a manager.",
    "The turning point is a question, not a lecture. It shows that the cause was fear of looking slow.",
    "'I chose not to rewrite their code' is the decision that shows judgement.",
    "The result is something the teammate did, and the lesson is about you."
  ],
  blocks: {
    main: ["text", "Example mentoring story with each part labelled"],
    intro: "A weak version and a strong version of the same moment:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Weak and strong",
        src: "Weak:   'He was not very good, so I taught him React and fixed his code.'\nStrong: 'I asked how he started tickets, learned he was afraid to ask,\n         and we agreed on a 30-minute rule. He now leads features.'",
        notes: ["The strong version respects the person and shows what you learned by asking."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "asked", label: "Did you ask before advising? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "support", label: "Support over time (0 = stayed the same, 1 = shrank)", min: 0, max: 1, value: 1 },
      { id: "result", label: "Result is about (0 = you, 1 = them)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const gaps = [];
      if (!v.asked) gaps.push("show the question that revealed the real cause");
      if (!v.support) gaps.push("show how you stepped back");
      if (!v.result) gaps.push("end with something they did");
      return gaps.length
        ? `<b style='color:#facc15'>Nearly there.</b> To improve: ${gaps.join("; ")}.`
        : "<b style='color:#4ade80'>Strong story.</b> You were curious, you stepped back, and the win is theirs.";
    }
  },
  exercises: [
    ["Find the missing step", "'She was slow, so I sent her a React course.' What is missing?", "Was the cause known?", "There is no diagnosis. The candidate assumed a skill gap. Asking first might have shown that the tickets were unclear."],
    ["Rewrite the result", "'In the end he thanked me a lot.' Make this stronger.", "What can he do now?", "Use something you could observe: 'He now reviews other people's pull requests and led the search feature.'"],
    ["Handle a story without a happy ending", "Your teammate did not improve. Can you still use the story?", "What did you do and learn?", "Yes, if you stay respectful: what you tried, how long you gave it, how you involved the manager openly, and what you would do earlier."]
  ],
  myths: [
    ["You need to be a manager to answer this.", "Helping an intern, a new joiner or a peer is enough."],
    ["Mentoring means giving answers.", "Good mentors ask questions and let the person do the work."],
    ["The story must end perfectly.", "An honest, partial result with a lesson is more believable."],
    ["Describing how bad they were makes you look better.", "It makes you look unkind. Describe the situation, not the person's faults."],
    ["More help is always better.", "Help that never shrinks creates dependence."]
  ],
  mistakes: [
    "Advising before asking.",
    "Using the person's name or making them sound foolish.",
    "Saying 'I fixed their code' as the main action.",
    "Ending with thanks instead of a visible change."
  ],
  say: "I helped a new teammate go from stuck pull requests to leading a feature in about three months. Their pull requests stayed open for around two weeks. I was not their manager, but I reviewed most of their code. Instead of leaving longer comments, I asked them to walk me through how they started a ticket, and I learned they were building everything before showing anyone because they were worried about looking slow. We agreed on two habits: a short plan before coding, and a message to me after thirty minutes of being stuck. I chose not to rewrite their code, because they would have learned less. We paired twice a week, then once, then not at all. Their pull requests started merging in about three days, and they led the next feature themselves. If I did it again, I would ask that first question in week one.",
  follow: [
    "That spoken answer is an invented example. Keep the shape and replace the details with your own.",
    ["How did you make time for it?", "Say what you planned, for example two fixed sessions a week, and what you moved to make room."],
    ["What if the person did not want help?", "Ask what would be useful, offer something small, and respect their answer. Speak to the manager only if the work is at risk, and say so openly."],
    ["How do you give difficult feedback?", "Privately and soon, using Situation, Behaviour and Impact, then ask how they see it."],
    ["How did you avoid making them dependent on you?", "Reduce support on purpose and give them a task to lead, with you nearby."]
  ],
  check: [
    ["What should you do before giving advice?", "Ask questions to find the real cause."],
    ["Who should the result of the story be about?", "Your teammate: what they can now do alone."]
  ],
  quiz: [
    ["What does SBI stand for?", "Situation, Behaviour, Impact."],
    ["What is the difference between mentoring and sponsoring?", "Mentoring shares advice. Sponsoring uses your credibility to open an opportunity."],
    ["Why should support shrink over time?", "So the person becomes independent."],
    ["How should you describe a struggling teammate?", "Respectfully, without a name, focusing on the situation."]
  ],
  keys: [
    "Ask first, then help in a way that fits the cause.",
    "Agree on one or two small goals together.",
    "Reduce support over time.",
    "End with their result and your lesson."
  ],
  moreKeys: ["Never use the person's name.", "Know when to involve the manager."],
  rule: "Be curious first, hold the saddle for a while, then let go.",
  portal: {
    good: [
      "Show the order: noticed a pattern, asked privately, found the cause, agreed small goals, stepped back.",
      "The result belongs to the teammate. Add one honest lesson of your own."
    ],
    code: { lang: "text", tags: ["behavioural", "mentoring"], src: "Noticed -> Asked -> Real cause -> Small plan -> Stepped back -> Their win -> My lesson" }
  }
});
