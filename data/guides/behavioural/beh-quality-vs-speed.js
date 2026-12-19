registerGuide("beh-quality-vs-speed", {
  id: "beh-quality-vs-speed",
  track: "behavioural",
  order: 10,
  level: "Medium",
  title: "A tight-deadline trade-off: quality versus speed",
  concepts: ["trade-offs", "technical debt", "planning"],
  goal: "You will be able to tell a true story about moving fast on purpose: what you simplified, what you refused to cut, how you limited the risk, and how you paid back the shortcut.",
  expects: "The interviewer wants judgement. They are not looking for 'I never compromise' or 'we just shipped it'. They listen for a clear line between what can be rough and what must be safe, and for proof that the shortcut did not become permanent by accident.",
  ask: [
    "Tell me about a time you had to choose between quality and speed.",
    "What did you cut, and what did you refuse to cut?",
    "Who agreed to the shortcut?",
    "Did you ever go back and fix it?"
  ],
  words: [
    ["Trade-off", "Choosing to have less of one thing so you can have more of another."],
    ["Technical debt", "A shortcut that saves time now and costs extra time later, like borrowing money."],
    ["Interest", "The extra effort the shortcut costs you every week until it is fixed."],
    ["Deliberate debt", "A shortcut you chose knowingly, with a plan. Accidental debt is one you did not notice."],
    ["Reversible decision", "A choice that is cheap to undo, such as a button label. You can decide these quickly."],
    ["Irreversible decision", "A choice that is expensive to undo, such as deleting data. These deserve more care."],
    ["Blast radius", "How many people or systems are affected if it breaks."],
    ["Feature flag", "A switch that turns a feature on or off without a new release."],
    ["Rollback", "Going back to the previous working version."],
    ["Quality bar", "The minimum you will accept, such as 'payments are always tested'."],
    ["Manual fallback", "A person does a step by hand while the automated version is not ready."],
    ["Follow-up ticket", "A written task, with an owner and a date, to remove the shortcut."]
  ],
  like: [
    "Cooking for guests who arrive in thirty minutes",
    "You can buy dessert instead of baking it, and use simple plates. You cannot serve undercooked chicken. Speed changes what you make, not whether it is safe to eat. Afterwards you still wash the pan, or it will be harder tomorrow.",
    [
      ["Shop-bought dessert", "A simple version of something less important."],
      ["No undercooked chicken", "The quality bar: security, data and payments."],
      ["Simple plates", "A rough look that harms nobody."],
      ["Washing the pan tonight", "Paying back the debt soon."]
    ]
  ],
  flow: [
    "1. Say what the deadline was and why it mattered",
    "2. Sort the work: must be safe, or can be simple",
    "3. Choose the shortcut openly with the people affected",
    "4. Limit the risk with a flag, monitoring and a rollback",
    "5. Ship, measure, and pay the shortcut back"
  ],
  who: ["why the rush", "safe or simple", "chosen openly", "limit the risk", "pay it back"],
  read: "Show that the shortcut was a decision: you sorted what had to be safe from what could be simple, agreed it with others, limited the damage if it broke, and came back to fix it.",
  explain: [
    "'Quality versus speed' sounds like a choice between good and bad engineering. It is really a question of where to spend limited time. Not every part of a feature carries the same risk. If a filter looks plain for two weeks, nobody is hurt. If a payment is charged twice, customers lose money and trust. Your story should show that you can tell the two apart.",
    "The strongest part is the line you would not cross. For example: 'I skipped the animation and the CSV export, but I kept the tests around the total price.' Then show that the shortcut was shared. A shortcut that only you know about is a trap for the next person. One agreed with your product manager and written in a ticket is a plan.",
    "Finally, explain how you made it safe to be wrong: a feature flag to switch it off, a release to a few users first, or an alert on errors. Then tell the truth about what happened next. If you paid the debt back, say when. If you did not, say what it cost and what you do differently now. An honest version is stronger than a perfect one."
  ],
  steps: [
    ["Explain the pressure", "One or two sentences: the date, the reason, and what would happen if you missed it.", "Without a real reason, the shortcut sounds careless."],
    ["Draw the line", "Name two things you simplified and one thing you protected, with the reason.", "This shows your quality bar."],
    ["Show who agreed", "Say how you explained the cost in plain words, such as 'this saves a week now and costs about three days next month'.", "It shows the decision was shared."],
    ["Describe the safety net", "Mention the flag, the gradual release, the alert or the manual fallback.", "It limits the damage if you were wrong."],
    ["Give the result", "Say whether you met the date and what broke, if anything.", "Small problems make a story believable."],
    ["Close the loop", "Say when the debt was paid, or what you learned because it was not.", "Most candidates forget this, so it stands out."]
  ],
  detail: {
    gives: "A story that shows balanced judgement, which is one of the clearest signs of a senior engineer.",
    not: "It does not mean quality is optional. Some things, such as security and customer data, are not available for trading."
  },
  tables: [
    {
      at: 2,
      title: "What can be simple, and what must be safe",
      head: ["Usually fine to simplify", "Rarely acceptable to cut"],
      rows: [
        ["Animations and visual polish", "Security checks and permissions"],
        ["Admin screens used by three people", "Correct prices and payments"],
        ["A rare case handled by hand", "Protecting or backing up data"],
        ["Supporting every filter on day one", "Being able to switch the feature off"],
        ["Perfect code structure", "Basic keyboard and screen reader access"]
      ],
      note: "Ask two questions: who is hurt if this is wrong, and how hard is it to undo?"
    }
  ],
  more: {
    2: {
      how: "A quick way to decide how careful to be:",
      lang: "js",
      code: "function care({ peopleAffected, reversible }) {\n  if (!reversible) return 'slow down: test and review';\n  return peopleAffected > 1000 ? 'release gradually' : 'ship it and watch';\n}\nconsole.log('admin label  ->', care({ peopleAffected: 5, reversible: true }));\nconsole.log('home banner  ->', care({ peopleAffected: 50000, reversible: true }));\nconsole.log('data deletion ->', care({ peopleAffected: 5, reversible: false }));",
      out: "admin label  -> ship it and watch\nhome banner  -> release gradually\ndata deletion -> slow down: test and review",
      see: "Being hard to undo matters more than the number of people affected."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, explain debt in business words: what it saves now, what it costs each month, and when it should be repaid.",
    "Show that you know the difference between deliberate debt and accidental debt.",
    "Mention how you protect time for repayment, for example a fixed share of each cycle.",
    "Have a second story ready where you chose to go slower, and explain why."
  ],
  deeper: {
    titles: ["Explaining debt in business words", "Deliberate and accidental debt", "Protecting time to repay it", "When slower was the right choice"],
    next: ["beh-push-back-scope", "beh-failed-missed-deadline", "star"]
  },
  practice: {
    title: "Fill in the three lines",
    after: 2,
    points: [
      ["I simplified", "…because nobody would be harmed."],
      ["I protected", "…because a mistake would hurt customers."],
      ["I paid it back", "…on this date, or I learned this."]
    ]
  },
  senior: {
    layers: {
      title: "What each level shows",
      head: ["Level", "Evidence in the story"],
      rows: [
        ["Mid-level", "Knew what to simplify and asked before doing it"],
        ["Senior", "Set the quality bar, limited the risk and repaid the debt"],
        ["Staff", "Changed the process so the team could be fast and safe next time"]
      ],
      note: "For staff roles, mention what you built so the next deadline was easier."
    },
    groups: [["A clear way to propose a shortcut", [
      ["Cost and benefit", "'This gets us there a week earlier and will cost about three days in March.'"],
      ["Safety", "'It is behind a flag, so we can turn it off in a minute.'"]
    ]]],
    measure: ["Errors after release.", "Days between shipping and repaying the debt."],
    code: {
      lang: "js",
      src: "const savedNow = 5;\nconst costPerMonth = 1;\nconst fix = 3;\nconst total = (months) => months * costPerMonth + fix;\nconsole.log('after 1 month: ' + total(1) + ' days, after 6 months: ' + total(6) + ' days, saved: ' + savedNow);",
      see: "`after 1 month: 4 days, after 6 months: 9 days, saved: 5`. Repaid early, the shortcut was worth it. Left for six months, it was not."
    },
    add: "A strong answer explains the pressure, names what was simplified and what was protected, shows the decision was shared, limits the risk, and closes the loop on the debt."
  },
  sources: [
    ["Martin Fowler: Technical Debt Quadrant", "https://martinfowler.com/bliki/TechnicalDebtQuadrant.html"],
    ["Martin Fowler: Is High Quality Software Worth the Cost?", "https://martinfowler.com/articles/is-quality-worth-cost.html"],
    ["Basecamp: Shape Up", "https://basecamp.com/shapeup"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   We launched gift cards before the holidays by keeping
           payments strict and everything around them simple.

Situation  Gift cards had to be live by 1 December, because most
           are sold that month. We were two weeks behind.

Task       I owned the front end and had to propose what to cut.

Action     I sorted the work into 'must be safe' and 'can be simple'.
           I kept full tests on prices, payment and card codes.
           I cut the design picker from twelve designs to two, and
           support staff handled refunds by hand for the first month.
           I told our product manager this saved two weeks and would
           cost about four days in January. She agreed, and we wrote
           a ticket with a date. We released behind a flag,
           to 5% of customers first.

Result     We launched on 29 November. One layout bug appeared on
           small phones, and no payment was wrong.

Lesson     The refund screen slipped to February. Now I book the
           repayment time before the launch, not after it.`,
  walk: [
    "The reason for the date is a business reason that anyone can understand.",
    "The sorting step shows the quality bar: money and codes are protected.",
    "The shortcut has a price in days, and the product manager agreed to it.",
    "The flag and the 5% release limit the damage of any mistake.",
    "The lesson is honest: the repayment was late, and the habit changed."
  ],
  blocks: {
    main: ["text", "Example quality and speed story with each part labelled"],
    intro: "Two answers that sound very different:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Careless and deliberate",
        src: "Careless:   'We had no time, so we skipped the tests and hoped.'\nDeliberate: 'We skipped the animation and the export. We kept the tests\n             on prices, released to 5% first, and fixed the rest in January.'",
        notes: ["Both teams were in a hurry. Only one of them made a decision."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "harm", label: "If it is wrong (0 = looks odd, 1 = loses money or data)", min: 0, max: 1, value: 0 },
      { id: "undo", label: "Easy to undo? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "agreed", label: "Agreed with others? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.harm) return "<b style='color:#f87171'>Protect this.</b> Cut something else instead.";
      if (!v.undo) return "<b style='color:#facc15'>Slow down a little.</b> Add a flag or a rollback first.";
      if (!v.agreed) return "<b style='color:#facc15'>Good candidate, but say it out loud.</b> A hidden shortcut is a trap for someone else.";
      return "<b style='color:#4ade80'>Good shortcut.</b> Simplify it, write the follow-up ticket, and ship.";
    }
  },
  exercises: [
    ["Sort these", "Login permissions, a hover effect, a CSV export, the total price. Which can you simplify?", "Who is hurt if it is wrong?", "The hover effect and the CSV export. Permissions and the total price must be safe."],
    ["Price the shortcut", "Explain a shortcut to a product manager in one sentence.", "What does it save, and what does it cost?", "'Hard-coding two currencies saves us four days now and will cost about two days when we add a third.'"],
    ["The debt was never repaid", "Can you still use the story?", "What did you learn?", "Yes. Say what it cost, such as slower changes later, and describe the habit you changed."]
  ],
  myths: [
    ["'I never compromise on quality' is the best answer.", "It suggests you do not notice trade-offs. Say what you protect and what you are flexible about."],
    ["Technical debt is always bad.", "Deliberate debt with a plan can be sensible. Forgotten debt is the problem."],
    ["Skipping tests saves the most time.", "It often costs more within days. Reduce the scope first."],
    ["A temporary fix will be cleaned up naturally.", "Without an owner and a date, it usually stays."],
    ["Only engineers need to know about a shortcut.", "The people who will feel its cost should agree to it."]
  ],
  mistakes: [
    "Describing the shortcut without the reason for the date.",
    "Never naming what you protected.",
    "Hiding the shortcut from others.",
    "Forgetting to say what happened to the debt."
  ],
  say: "We launched gift cards before the holidays by keeping payments strict and everything around them simple. They had to be live by the first of December, because most are sold that month, and we were two weeks behind. I sorted the work into two groups: must be safe, and can be simple. I kept full tests on prices, payment and card codes. I cut the design picker from twelve designs to two, and support handled refunds by hand for the first month. I told our product manager this saved two weeks and would cost about four days in January. She agreed, and we wrote a ticket with a date. We released behind a flag to five percent of customers first. We launched two days early, with one small layout bug and no payment errors. The refund screen slipped to February, so now I book the repayment time before the launch.",
  follow: [
    "That spoken answer is an invented example. Use your own project and numbers.",
    ["What would you never cut?", "Security, correct money, customer data, and the ability to switch the feature off."],
    ["How do you make sure debt is repaid?", "A ticket with an owner and a date, agreed before launch, and a share of time kept for it."],
    ["What if the product manager wanted to skip tests?", "Explain the risk in customer terms and offer to cut scope instead."],
    ["When did you choose quality over speed?", "Prepare one, such as delaying a data migration to test the rollback."]
  ],
  check: [
    ["What two questions help you decide how careful to be?", "Who is hurt if it is wrong, and how hard is it to undo?"],
    ["What turns a shortcut into a plan?", "Others agreed to it, and there is a ticket with an owner and a date."]
  ],
  quiz: [
    ["What is technical debt?", "A shortcut that saves time now and costs extra time later."],
    ["What does a feature flag give you?", "A way to turn the feature off without a new release."],
    ["Name two things that should rarely be cut.", "Security and correct payments. Protecting data also counts."],
    ["What do many candidates forget at the end?", "What happened to the shortcut afterwards."]
  ],
  keys: [
    "Give the real reason for the deadline.",
    "Name what you simplified and what you protected.",
    "Agree on the shortcut and limit its risk.",
    "Close the loop on the debt, honestly."
  ],
  moreKeys: ["Cut scope before you cut safety.", "Being hard to undo matters more than size."],
  rule: "Simplify what is harmless, protect what is not, and pay back what you borrow.",
  portal: {
    good: [
      "Sort the work into 'must be safe' (money, data, security) and 'can be simple' (polish, rare cases).",
      "Agree on the shortcut, limit the risk with a flag and a gradual release, then repay the debt on a set date."
    ],
    code: { lang: "text", tags: ["behavioural", "trade-offs"], src: "Why the rush -> Simplified X -> Protected Y -> Agreed + flag -> Result -> Debt repaid" }
  }
});
