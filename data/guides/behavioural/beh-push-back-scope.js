registerGuide("beh-push-back-scope", {
  id: "beh-push-back-scope",
  track: "behavioural",
  order: 9,
  level: "Medium",
  title: "Push back on scope or an unrealistic deadline",
  concepts: ["communication", "planning", "stakeholders"],
  goal: "You will be able to describe a time you said 'not like this' to a request without simply refusing: you found out what really mattered, showed the facts, offered clear options, and helped the other person decide.",
  expects: "The interviewer wants to know if you can protect the team and the product while staying easy to work with. They listen for understanding of the business reason, evidence for your estimate, real options, and a decision made together.",
  ask: [
    "Tell me about a time you pushed back on scope or a deadline.",
    "How did you explain it to someone who is not technical?",
    "What options did you offer?",
    "What happened when they still disagreed?"
  ],
  words: [
    ["Scope", "Everything that is included in a piece of work."],
    ["Scope creep", "Small additions that slowly make the work much bigger than planned."],
    ["Stakeholder", "Anyone who cares about the result, such as a product manager, a sales lead or a customer."],
    ["Estimate", "Your best guess of how long work will take, ideally given as a range."],
    ["Confidence range", "A low and high estimate, such as 'three to five weeks', which is more honest than one number."],
    ["Trade-off", "Giving up one thing to get another, such as fewer features for an earlier date."],
    ["Must-have", "Something the launch cannot happen without."],
    ["Fixed date", "A deadline that cannot move, such as a law or a public event. Many deadlines are less fixed than they sound."],
    ["Vertical slice", "A small version that works from start to finish, such as paying by card only."],
    ["Phased release", "Shipping the most important part first and the rest later."],
    ["Risk", "Something that might go wrong, with how likely it is and how much it would hurt."],
    ["Written summary", "A short message after the meeting recording what was decided and why."]
  ],
  like: [
    "Planning a wedding dinner with a fixed budget",
    "The couple wants five courses for 200 guests by Saturday. A poor caterer says 'impossible'. Another says 'yes' and serves cold food. A good one asks what matters most, then offers: three excellent courses on Saturday, or five courses a week later.",
    [
      ["'Impossible'", "Refusing without options."],
      ["Saying yes and serving cold food", "Agreeing, then shipping late or broken."],
      ["Asking what matters most", "Finding the goal behind the request."],
      ["Two clear menus", "Options with honest costs."]
    ]
  ],
  flow: [
    "1. Find out why the date or feature matters",
    "2. Break the work down and estimate it as a range",
    "3. Show the gap with facts, early",
    "4. Offer two or three options with their costs",
    "5. Decide together, write it down, and deliver"
  ],
  who: ["why this date", "evidence", "options", "decide together", "write it down"],
  read: "Do not tell a story about winning an argument. Tell one about helping someone choose: the goal you uncovered, the facts you brought, the options you offered, and the result after the decision.",
  explain: [
    "Pushing back is not the same as saying no. 'No' ends the conversation and leaves the other person with their problem. A useful push-back starts with curiosity: why this date, and which part matters most? You often discover that the date is fixed but the full feature list is not, or that one customer needs only one small piece.",
    "Next, bring facts instead of feelings. 'That is too much work' is easy to argue with. 'Here are the eight parts, here is a range for each, and together they need five to seven weeks; we have three' is not. Raise it as early as you can, because options disappear as the date gets closer.",
    "Then offer choices, each with a cost. For example: ship card payments by the date and add wallets two weeks later; ship everything three weeks later; or add a person and delay another project. Say which one you recommend and why. If the final decision goes against you, make the risk clear once, agree on an early check-in, and help it succeed. That last part is what interviewers remember."
  ],
  steps: [
    ["Set the scene quickly", "Two sentences: what was asked, by when, and who wanted it.", "Leaves time for your decisions."],
    ["Show the goal you uncovered", "Name the question you asked and the answer, such as 'the trade show needed a working demo, not all twelve features'.", "It shows you understand the business, not only the code."],
    ["Explain how you estimated", "Say how you broke the work down and who helped. Give a range.", "Evidence turns an opinion into information."],
    ["Present the options", "Describe two or three, with what each one gains and loses, and which you recommended.", "This is the heart of the answer."],
    ["Describe the decision", "Say who decided, how you wrote it down, and how you checked progress.", "It proves the agreement was real."],
    ["Give the result and the lesson", "Say what shipped and when, then what you would raise earlier next time.", "Honesty here makes the rest believable."]
  ],
  detail: {
    gives: "A story that shows you can be firm on facts and flexible on solutions.",
    not: "It is not a story about being right while others were foolish. If the other person looks silly, rewrite it."
  },
  tables: [
    {
      at: 4,
      title: "Turning a 'no' into options",
      head: ["Option", "You gain", "You give up"],
      rows: [
        ["Smaller first version on the date", "Keep the date and the main value", "Less common cases come later"],
        ["Full scope, later date", "Everything together", "Miss the event or the season"],
        ["More people", "Maybe some time", "Another project slows down, and new people need time to learn"],
        ["Full scope on the same date", "Nothing, usually", "Quality, team health, and often the date as well"]
      ],
      note: "Always include your recommendation. Options without one push the hard thinking onto the other person."
    }
  ],
  more: {
    3: {
      how: "A range from a simple breakdown is stronger than a feeling:",
      lang: "js",
      code: "const parts = [\n  { name: 'card payments', low: 5, high: 8 },\n  { name: 'wallets', low: 4, high: 7 },\n  { name: 'refunds screen', low: 5, high: 9 },\n];\nconst sum = (key) => parts.reduce((n, p) => n + p[key], 0);\nconst available = 15;\nconsole.log('need ' + sum('low') + '-' + sum('high') + ' days, have ' + available);\nconsole.log('cards + wallets: ' + (5 + 4) + '-' + (8 + 7) + ' days');",
      out: "need 14-24 days, have 15\ncards + wallets: 9-15 days",
      see: "Now the conversation is about which parts fit, not about whether you are being negative."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, show how you prevented the next one, for example by joining planning earlier or agreeing how new requests enter the work.",
    "Explain how you spoke to different people: money and customers for sales, risk and time for engineering leads.",
    "Show that you can also say yes quickly when the date is truly fixed, such as a legal requirement.",
    "Be ready for 'what if your manager ordered it anyway?' State the risk once in writing, agree on a check-in, and commit."
  ],
  deeper: {
    titles: ["Preventing the same problem next time", "Speaking to different stakeholders", "When the date really is fixed", "Committing after you are overruled"],
    next: ["beh-disagree-and-commit", "beh-quality-vs-speed", "star"]
  },
  practice: {
    title: "Prepare three sentences",
    after: 4,
    points: [
      ["Goal", "'What they really needed was…'"],
      ["Fact", "'The work was… and we had…'"],
      ["Recommendation", "'I suggested… because…'"]
    ]
  },
  senior: {
    layers: {
      title: "What each level shows",
      head: ["Level", "Evidence in the story"],
      rows: [
        ["Mid-level", "Raised the problem early and gave a clear estimate"],
        ["Senior", "Found the goal, offered options and led to a decision"],
        ["Staff", "Aligned several teams and changed how requests are planned"]
      ],
      note: "A small story told honestly beats a large one you only watched."
    },
    groups: [["Useful phrases", [
      ["Opening", "'Help me understand what the date is tied to.'"],
      ["Options", "'We can do A by the date, or A and B two weeks later. I recommend the first because…'"]
    ]]],
    measure: ["Did the agreed version ship when you said it would?", "How early was the risk raised?"],
    code: {
      lang: "js",
      src: "const daysUntilDeadline = 30;\nconst raisedOnDay = 2;\nconsole.log('options open for ' + (daysUntilDeadline - raisedOnDay) + ' more days');",
      see: "`options open for 28 more days`. Raising it early keeps more choices available."
    },
    add: "A strong answer finds the goal behind the request, uses a breakdown as evidence, offers options with a recommendation, records the decision, and supports it afterwards."
  },
  sources: [
    ["Basecamp: Shape Up (fixed time, variable scope)", "https://basecamp.com/shapeup"],
    ["Atlassian: Project scope", "https://www.atlassian.com/agile/project-management"],
    ["Amazon Leadership Principles", "https://www.amazon.jobs/content/en/our-workplace/leadership-principles"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   I helped sales keep a trade-show date by shipping
           a third of the features they first asked for.

Situation  Sales asked for a new dashboard with twelve features,
           ready for a trade show in four weeks.

Task       I was leading the front end and had to answer
           whether we could do it.

Action     First I asked what would happen at the show. They needed
           a live demo of live orders for three large customers.
           I split the twelve features into tasks with two teammates.
           Together they needed eight to ten weeks.
           I offered two options: four features that covered the demo,
           on time; or all twelve, six weeks later.
           I recommended the first and wrote the decision down.

Result     We shipped the four features three days early. Two of the
           other eight were never requested again.

Lesson     Now I ask 'what is the date for?' in the first meeting,
           before I estimate anything.`,
  walk: [
    "The headline is about helping, not about winning.",
    "The first action is a question that reveals the real need: a demo for three customers.",
    "The estimate has a source: a breakdown done with teammates.",
    "There are two options and a recommendation, then a written decision.",
    "The result includes a surprise that supports the choice: some features were never needed."
  ],
  blocks: {
    main: ["text", "Example push-back story with each part labelled"],
    intro: "The same message said in two ways:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Closing the door, or opening a choice",
        src: "Closed: 'That is impossible. You always ask for too much.'\nOpen:   'We have three weeks, and the full list needs six.\n         We can have checkout ready by the date and reports two weeks later.\n         Would that cover the launch?'",
        notes: ["The open version has a fact, an option and a question."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "need", label: "Weeks of work needed", min: 2, max: 12, value: 8 },
      { id: "have", label: "Weeks available", min: 2, max: 12, value: 4 }
    ],
    run: v => {
      if (v.need <= v.have) return "<b style='color:#4ade80'>It fits.</b> Say yes, and agree how you will report progress.";
      const part = Math.round((v.have / v.need) * 100);
      return `<b style='color:#facc15'>Gap: ${v.need - v.have} weeks.</b> Offer the most valuable ${part}% by the date, or everything ${v.need - v.have} weeks later, and recommend one.`;
    }
  },
  exercises: [
    ["Improve the sentence", "Rewrite: 'We cannot do that by Friday.'", "Add a fact and an option.", "'The full export needs about eight days. By Friday we can have the CSV version, and the PDF next week. Would CSV unblock the customer?'"],
    ["Find the question", "A manager says the feature must launch on 1 June. What do you ask first?", "What is behind the date?", "'What happens on 1 June, and what must work for it to be a success?'"],
    ["You were overruled", "They choose the full scope on the original date. What do you do?", "Disagree, then commit.", "State the risk once in writing, agree on an early checkpoint with a fallback plan, then work to make it succeed."]
  ],
  myths: [
    ["Good engineers always find a way to say yes.", "A false yes costs more than an honest conversation."],
    ["Pushing back means refusing.", "It means offering better choices."],
    ["Estimates should be one exact number.", "A range is more honest and more useful."],
    ["Adding people always saves time.", "New people need help first, which can slow the team down."],
    ["The best story is one where you won.", "The best story is one where the decision was good and the relationship survived."]
  ],
  mistakes: [
    "Saying no without an option.",
    "Arguing with feelings instead of a breakdown.",
    "Raising the problem a week before the date.",
    "Making the other person sound unreasonable."
  ],
  say: "I helped our sales team keep a trade-show date by shipping a third of the features they first asked for. They wanted a dashboard with twelve features in four weeks, and I was leading the front end. Before estimating, I asked what would happen at the show. They needed a live order demo for three large customers. I split the twelve features into tasks with two teammates, and together they needed eight to ten weeks. So I offered two options: four features that covered the demo, on time, or all twelve about six weeks later. I recommended the first, and we wrote the decision down. We shipped three days early, and two of the remaining features were never requested again. The lesson for me was to ask what a date is for in the very first meeting.",
  follow: [
    "That spoken answer is an invented example. Keep the order and use your own facts.",
    ["How did you get to the estimate?", "I broke the work into small parts with the people who would build them and gave a low and high number."],
    ["What if the date could not move?", "Then scope moves. I would agree on the must-haves and keep the rest ready for a second release."],
    ["Did the relationship suffer?", "Answer honestly. Mention how you kept them updated and included."],
    ["When would you not push back?", "When the request is small, or the date is tied to a law or safety. I would adjust other work instead."]
  ],
  check: [
    ["What should you find out before you estimate?", "Why the date or feature matters."],
    ["What should come with every 'this does not fit'?", "Options with their costs, and your recommendation."]
  ],
  quiz: [
    ["What is scope creep?", "Small additions that slowly make the work much bigger."],
    ["Why give an estimate as a range?", "It shows the uncertainty honestly."],
    ["What do you do after being overruled?", "State the risk once, agree a check-in, and commit."],
    ["Why write the decision down?", "So everyone remembers what was agreed and why."]
  ],
  keys: [
    "Ask why before you answer.",
    "Bring a breakdown and a range.",
    "Offer options and recommend one.",
    "Record the decision and help it succeed."
  ],
  moreKeys: ["Raise the problem early.", "Never make the other person look foolish."],
  rule: "Firm on the facts, flexible on the plan.",
  portal: {
    good: [
      "Find the goal behind the date, then show the gap with a breakdown and a range.",
      "Offer two or three options with costs, recommend one, record the decision and commit."
    ],
    code: { lang: "text", tags: ["behavioural", "planning"], src: "Why this date? -> Breakdown -> Options + recommendation -> Written decision -> Result" }
  }
});
