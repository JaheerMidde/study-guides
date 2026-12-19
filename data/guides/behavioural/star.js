registerGuide("star", {
  id: "star",
  track: "behavioural",
  level: "Easy",
  title: "How do you answer “tell me about a time…”?",
  concepts: ["communication"],
  goal: "You will be able to turn your own experience into a clear two-minute story.",
  expects: "They listen for what you did, how you decided and what you learned. A modest true story beats a grand vague one.",
  ask: [
    "Tell me about a time you disagreed with someone.",
    "Tell me about something that went wrong.",
    "Tell me about work you are proud of."
  ],
  words: [
    ["Behavioural question", "A question about what you did in the past, not what you would do."],
    ["Impact", "What changed because of your work."],
    ["Ownership", "Which part was yours to decide or deliver."],
    ["Follow-up", "The next question, which checks whether the story is real. Know your details."],
    ["STAR", "Situation, Task, Action, Result: a shape for a story."]
  ],
  like: [
    "A film trailer",
    "You have two minutes to make someone care and understand.",
    [
      ["Situation", "is the opening shot."],
      ["Task", "is what the hero must do."],
      ["Action", "is most of the film."],
      ["Result", "is the ending, and what changed."]
    ]
  ],
  flow: ["Situation: the context", "Task: your responsibility", "Action: what you did", "Result: outcome and lesson"],
  read: "The boxes are not equal in size. The third deserves about half of your time.",
  explain: [
    "Interviewers use past behaviour to guess future behaviour. They want one real story, not general beliefs.",
    "Keep the setup short and spend most of the time on what you did. End with a result and what you learned."
  ],
  steps: [
    [
      "Collect real stories",
      "Write five or six from the last few years.",
      "One good story can answer several questions."
    ],
    [
      "Cut the background",
      "Reduce the setup to two sentences.",
      "Listeners lose patience before you reach your part."
    ],
    [
      "Show your decisions",
      "Say what you chose, and what you turned down.",
      "Judgement is what they are trying to measure."
    ],
    [
      "Practise aloud",
      "Time yourself and drop what you stumble on.",
      "Written stories are nearly always too long when spoken."
    ]
  ],
  detail: {
    gives: "A shape that keeps you short and makes your part clear.",
    not: "It does not fix a weak story. Choose one where your decision mattered."
  },
  tables: [
    {
      at: 1,
      title: "Stories worth preparing",
      head: ["They ask about", "Have a story where you…"],
      rows: [
        ["Conflict", "disagreed and still delivered together"],
        ["Failure", "got it wrong, owned it and changed something"],
        ["Leadership", "moved people who did not report to you"],
        ["Pressure", "cut scope to hit a date"],
        ["Learning", "picked up something new quickly"]
      ],
      note: "One story can cover two rows. Check that you are not using the same one every time."
    }
  ],
  more: {
    "4": {
      how: "Record yourself answering “Tell me about something that went wrong” in two minutes. Play it back and count how often you say “we” and how often “I”.",
      see: "Your own actions should be easy to hear. If they are not, rewrite the Action part.",
      trade: "A rehearsed story is clear but can sound recited. Learn the points, not the sentences."
    }
  },
  staff: [
    "Show influence beyond your own code: who you convinced, how, and what stayed after you left.",
    "Include the trade-off you accepted and who disagreed.",
    "For failures, name your part plainly, then the change you made so it would not happen again."
  ],
  deeper: {
    titles: ["Influence", "The trade-off", "Owning a failure"],
    next: ["migration", "design-method", "test-what"],
    fails: [
      ["The setup is too long", "They interrupt you", "Two sentences, then your part"],
      ["No result", "They ask “and then?”", "End with what changed"],
      ["It sounds too perfect", "Follow-ups get harder", "Include what you would do differently"]
    ]
  },
  practice: {
    title: "How to prepare",
    points: [
      ["Write bullet points, not a script", "Learned sentences sound learned, and one interruption breaks them."],
      ["Practise out loud", "Aim for about two minutes. Most first attempts run long."],
      ["Prepare the follow-ups", "Expect “Why that way?” and “What would you change?” for every story."]
    ]
  },
  senior: {
    check: "How to check yourself",
    measure: [
      "Record one answer. Is your own part clear within 30 seconds?",
      "Count “we” and “I”. The result can be “we”, but your decision should be “I”."
    ],
    add: "They show effects that lasted: a habit, a tool or a person who grew, and not only a project that shipped."
  },
  code: "S: Checkout was slow before a sale.\nT: I owned the page's performance.\nA: I profiled it, split the bundle, deferred widgets.\nR: <your real number>, and we added a size budget.",
  walk: [
    "S and T take two sentences together.",
    "A lists actions that begin with “I”.",
    "R needs your own true number, or an honest outcome if you have none."
  ],
  blocks: {
    main: ["text", "the outline"],
    intro: "The first block is an outline to fill in. The second is an invented example. Use your own true story in an interview.",
    blocks: [
      "main",
      {
        lang: "text",
        title: "an invented example about conflict",
        src: "S: Two teams kept breaking each other's pages.\nT: I had to find a fix both would accept.\nA: I listened to each team, wrote one short checklist,\n   and asked both to try it for two weeks.\nR: Both kept it. Next time I would involve support earlier.",
        notes: [
          "The action is the longest part, and every verb belongs to “I”.",
          "It ends with a result and a lesson, which answers the usual follow-up early."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "s",
        label: "Total length (seconds)",
        min: 60,
        max: 180,
        step: 10,
        value: 120
      }
    ],
    run: v => [['Situation', 15], ['Task', 10], ['Action', 55], ['Result', 20]].map(([n, p]) => `${n}: <b>${Math.round(v.s * p / 100)} s</b>`).join('<br>')
  },
  demos: [],
  exercises: [
    [
      "Shorten it",
      "Write the situation and task of one true story in two sentences.",
      "Who was affected, and what was your job?",
      "There is no single right answer. Check that a stranger would understand it, and that your own role is clear."
    ],
    [
      "Find the “I”",
      "Rewrite: “We decided to change the release process and it went better.”",
      "What did you do yourself? How do you know it went better?",
      "One invented version: “I suggested smaller releases and wrote the checklist. In the next two months we had no rollbacks.” Use only facts that are true for you."
    ]
  ],
  myths: [
    [
      "A failure story will hurt you.",
      "Handled well, it shows honesty and growth. A story with no flaws is harder to believe."
    ],
    [
      "The biggest project makes the best story.",
      "The best one shows a clear decision of yours, even if the project was small."
    ],
    [
      "Saying “I” sounds selfish.",
      "They are hiring you, so they need to hear your part. Credit others, and then say what you did."
    ]
  ],
  mistakes: ["Saying “we” so much that your part is invisible.", "Inventing numbers.", "Blaming others."],
  say: "I pick one real example, set the scene in two sentences, explain my responsibility, walk through my own actions and decisions, and finish with the outcome and what I would do differently.",
  follow: [
    "I prepare a few stories that each show something different, and I practise them aloud until they take about two minutes. I choose ones where I made a real decision, and I can say what I gave up. If it went badly, I say what my part was and what I changed afterwards. I keep names and private details out, and I only use numbers that I can explain.",
    [
      "What if they ask for something you have never done?",
      "Say so honestly, then offer the closest real example, or describe how you would handle it and why."
    ],
    [
      "What if the story was a team effort?",
      "Give the team credit in one sentence, then describe your own decisions and actions."
    ],
    [
      "How do you answer “What is your weakness?”",
      "Name a real one that does not block the job, and say what you do about it today."
    ]
  ],
  check: [
    ["Which part gets the most time?", "Action."],
    ["How many stories should you prepare?", "A handful you can adapt: conflict, failure, leadership, delivery."]
  ],
  quiz: [
    [
      "Your story has no number to show. What do you give as a result?",
      "An honest outcome, such as a habit that stayed, a decision that held or feedback you received."
    ],
    ["How long should one answer take?", "About two minutes. Leave room for their questions."]
  ],
  keys: ["One real story, not a general belief.", "Most of the time goes to Action.", "End with what you learned."],
  moreKeys: [],
  rule: "Tell one true story in which your own decision mattered.",
  portal: {}
});
