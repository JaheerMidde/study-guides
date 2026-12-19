registerGuide("beh-ambiguous-problem", {
  id: "beh-ambiguous-problem",
  track: "behavioural",
  order: 11,
  level: "Medium",
  title: "Tell me about owning an ambiguous problem with no clear spec",
  concepts: ["ownership", "problem solving", "communication"],
  goal: "You will be able to describe how you took a vague request and made it clear: the questions you asked, the small experiment you ran, the plan you wrote, and how you changed course when you learned something new.",
  expects: "The interviewer wants to see what you do when nobody tells you what to do. They listen for structure, talking to users, small tests instead of big guesses, writing things down, and owning the result to the end.",
  ask: [
    "Tell me about a time you worked on something with no clear requirements.",
    "How did you decide what to do first?",
    "How did you know you were solving the right problem?",
    "What changed along the way?"
  ],
  words: [
    ["Ambiguous", "Unclear, with more than one possible meaning. 'Make search better' is ambiguous."],
    ["Spec", "Short for specification: a description of what should be built."],
    ["Problem statement", "One or two sentences saying who has which problem and how we know."],
    ["Assumption", "Something you believe but have not checked."],
    ["Hypothesis", "An assumption written so that it can be tested, such as 'people leave because results are slow'."],
    ["Success metric", "The number that will tell you it worked, such as fewer searches with no results."],
    ["Non-goal", "Something you decide not to do, written down to avoid confusion."],
    ["Spike", "A short, time-limited experiment to learn something, not to ship."],
    ["Prototype", "A quick, rough version used to get reactions."],
    ["One-pager", "A one-page document with the problem, the goal, the options and the plan."],
    ["Ownership", "Staying responsible until the problem is solved, not only until your part is done."],
    ["Iteration", "Building a little, learning, and adjusting."]
  ],
  like: [
    "Being told 'the house is cold, do something'",
    "You do not buy a new boiler straight away. You ask which rooms, and when. You check the windows with your hand. You seal one window for a night and measure. Only then do you decide what to buy.",
    [
      ["'Do something'", "The vague request."],
      ["Which rooms, and when?", "Questions that make the problem specific."],
      ["Sealing one window for a night", "A small, cheap experiment."],
      ["Deciding after measuring", "A plan based on evidence."]
    ]
  ],
  flow: [
    "1. Write the vague request as a specific problem",
    "2. Talk to users and look at data",
    "3. List assumptions and test the riskiest one cheaply",
    "4. Share a one-page plan with goals and non-goals",
    "5. Ship a small version, measure, adjust"
  ],
  who: ["make it specific", "ask users", "test the risk", "one page", "ship small"],
  read: "Show how the fog cleared step by step: from a vague sentence, to a specific problem, to a tested guess, to a one-page plan, to a small release that you measured.",
  explain: [
    "An ambiguous problem is one where the goal, the solution, or both are unclear. 'Customers complain about onboarding' tells you something hurts, but not what or why. The wrong reactions are to wait for a better spec, or to start building the first idea. The useful reaction is to do work that reduces uncertainty.",
    "Begin by making the problem specific. Talk to a few people who have it, look at whatever data exists, and write one sentence: 'New shop owners leave at the bank details step, because they do not have the documents ready.' Next, list what you are assuming and ask which assumption would hurt most if it were wrong. Test that one first, in the cheapest way: a sketch shown to five users, or a two-day spike.",
    "Then give other people something to react to. A one-page plan with the problem, the goal, what you will not do, and the options creates agreement faster than another meeting. Finally, show that you stayed with it: you shipped a small version, measured it, and changed the plan when you learned something. A change of direction is good evidence in this story, not a weakness."
  ],
  steps: [
    ["Quote the vague request", "Open with the real words, such as 'my manager said: onboarding feels broken, can you look?'", "The listener feels the fog straight away."],
    ["Show how you made it specific", "Mention two or three questions, who you spoke to, and what the data said.", "It proves you did not guess."],
    ["State the problem in one sentence", "Who has the problem, where, and why.", "This is the turning point of the story."],
    ["Describe the cheapest test", "Say which assumption was the riskiest and how you checked it in days rather than weeks.", "It shows you spend effort carefully."],
    ["Explain how you aligned people", "Mention the one-pager, the non-goals and who agreed.", "Ownership includes bringing people along."],
    ["Share the result and the change", "Give the outcome, then one thing you learned that changed your plan.", "It shows you follow evidence, not your first idea."]
  ],
  detail: {
    gives: "A story that shows you can be trusted with problems, not only with tasks.",
    not: "It is not a story about having brilliant instincts. Show the steps that turned uncertainty into a decision."
  },
  tables: [
    {
      at: 2,
      title: "Questions that clear the fog",
      head: ["Area", "Question"],
      rows: [
        ["Who", "Who has this problem, and how many of them?"],
        ["Evidence", "How do we know? Can I see an example?"],
        ["Success", "What would be different in three months if we solved it?"],
        ["Limits", "Is there a date, a budget or a system we cannot change?"],
        ["History", "Has anyone tried this before, and what happened?"]
      ],
      note: "Two of these in your story are enough. Reciting all five sounds like a checklist."
    }
  ],
  more: {
    4: {
      how: "Test the assumption that is both important and uncertain first:",
      lang: "js",
      code: "const assumptions = [\n  { text: 'users want a checklist', impact: 5, unsure: 4 },\n  { text: 'the page is too slow', impact: 3, unsure: 2 },\n  { text: 'colours are confusing', impact: 1, unsure: 5 },\n];\nconst ranked = [...assumptions].sort((a, b) => b.impact * b.unsure - a.impact * a.unsure);\nfor (const a of ranked) console.log(a.impact * a.unsure, a.text);",
      out: "20 users want a checklist\n6 the page is too slow\n5 colours are confusing",
      see: "The top one gets the first small experiment."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, show how you chose which problem to solve, not only how you solved it.",
    "Explain how you kept people calm during uncertainty, for example with short weekly notes: learned, next, risks.",
    "Mention how you decided to stop exploring and commit. Too much research is also a failure.",
    "Be ready to describe an option you ended because the evidence was weak."
  ],
  deeper: {
    titles: ["Choosing the right problem", "Communicating while things are unclear", "Knowing when to stop exploring", "Ending a weak idea early"],
    next: ["beh-incomplete-data-decision", "beh-proudest-project", "star"]
  },
  practice: {
    title: "Write three sentences",
    after: 3,
    points: [
      ["Before", "The vague request, in quotes."],
      ["After", "The specific problem in one sentence."],
      ["Test", "The cheapest thing you did to check it."]
    ]
  },
  senior: {
    layers: {
      title: "Size of the fog by level",
      head: ["Level", "Typical ambiguity"],
      rows: [
        ["Mid-level", "The goal is known, but the solution is not"],
        ["Senior", "The problem is known, but the goal and the solution are not"],
        ["Staff", "Even the problem is unclear, and several teams are involved"]
      ],
      note: "Pick a story that matches the level of the role."
    },
    groups: [["Follow-ups to prepare", [
      ["'What if users had disagreed with your idea?'", "Say what you would have tried next."],
      ["'How did you decide it was enough research?'", "Mention a time limit or the point where answers repeated."]
    ]]],
    measure: ["The success metric you chose, before and after.", "Time from the vague request to the first thing users could try."],
    code: {
      lang: "js",
      src: "const request = 'make onboarding better';\nconst problem = { who: 'new shop owners', where: 'bank details step', why: 'documents not ready' };\nconsole.log(request + ' => ' + problem.who + ' stop at the ' + problem.where);",
      see: "`make onboarding better => new shop owners stop at the bank details step`. The second half is something you can work on."
    },
    add: "A strong answer turns a vague request into a specific problem, tests the riskiest assumption cheaply, aligns people with one page, ships small, and shows how learning changed the plan."
  },
  sources: [
    ["Amazon Leadership Principles (Ownership, Dive Deep)", "https://www.amazon.jobs/content/en/our-workplace/leadership-principles"],
    ["StaffEng: Guides", "https://staffeng.com/guides/"],
    ["GOV.UK Service Manual: How the discovery phase works", "https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   I turned 'onboarding feels broken' into one small change
           that helped more shop owners finish signing up.

Situation  My manager said: 'Onboarding feels broken. Can you look?'
           There was no spec, no target and no owner.

Task       I offered to own it: first find the problem, then fix it.

Action     I watched six recorded sessions and spoke to four new
           shop owners. Most stopped at the bank details step.
           My first guess was that the form was too long.
           I tested it with a paper sketch of a shorter form, and they
           still stopped, because their documents were not at hand.
           So I changed the plan: a 'save and finish later' link
           and a short list of documents at the start.
           I wrote one page with the goal, the options and what we
           would not do, and the team agreed in one meeting.

Result     Completed sign-ups rose from 58% to 71% in six weeks.

Lesson     My first idea was wrong, and a one-hour test showed it.
           I now test the riskiest guess before I write code.`,
  walk: [
    "The quote shows how vague the request really was.",
    "The candidate offers to own the whole problem, not only the code.",
    "The first guess is wrong, and a cheap test shows it. This makes the story believable.",
    "The one-pager turns a personal idea into a team decision.",
    "The result uses one clear metric, and the lesson is about the method."
  ],
  blocks: {
    main: ["text", "Example ambiguity story with each part labelled"],
    intro: "A one-page plan can be this short:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "One-pager outline",
        src: "Problem    Who is stuck, where, and how we know\nGoal       One metric and a target\nNot doing  Two or three things we will leave out\nOptions    Two or three, with the one we recommend\nFirst step What we will try in the next two weeks",
        notes: ["Writing 'not doing' early prevents most later arguments."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "talked", label: "Users spoken to", min: 0, max: 8, value: 0 },
      { id: "tested", label: "Riskiest guess tested? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "written", label: "One-pager shared? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.talked === 0) return "<b style='color:#f87171'>Still foggy.</b> Speak to someone who has the problem.";
      if (!v.tested) return "<b style='color:#facc15'>Clearer.</b> Now test the guess that would hurt most if it were wrong.";
      if (!v.written) return "<b style='color:#facc15'>You know, but others do not.</b> Share one page.";
      return "<b style='color:#4ade80'>Ready to build something small.</b> You have a problem, evidence and agreement.";
    }
  },
  exercises: [
    ["Make it specific", "Turn 'the app is slow' into a problem statement.", "Who, where, how do we know?", "For example: 'Customers on older phones wait about six seconds for the product page, based on our monitoring.'"],
    ["Pick the first test", "You assume users want email reminders. What is the cheapest test?", "No code needed.", "Send ten reminders by hand and see how many people come back."],
    ["Avoid the trap", "A candidate says 'I waited until product gave me a proper spec.' What is the problem?", "What does the question test?", "It shows no ownership. They could have asked users, gathered data and proposed a first version of the spec."]
  ],
  myths: [
    ["You need a big, strategic project for this question.", "A vague bug report that you turned into a fix can be enough."],
    ["Changing direction makes you look unsure.", "Changing because of evidence shows good judgement."],
    ["You should wait for clear requirements.", "Creating clarity is the job being tested."],
    ["More research is always better.", "Set a time limit. A small release teaches you more."],
    ["Ownership means doing it all alone.", "It means making sure it gets done, with others."]
  ],
  mistakes: [
    "Skipping how the problem became clear.",
    "Presenting your first guess as if it was right from the start.",
    "Forgetting to say what success meant.",
    "Not mentioning the other people involved."
  ],
  say: "I turned 'onboarding feels broken' into one small change that helped more shop owners finish signing up. That sentence was the whole request: no spec, no target and no owner, so I offered to own it. I watched six recorded sessions and spoke to four new shop owners, and most of them stopped at the bank details step. My first guess was that the form was too long. I tested that with a paper sketch, and they still stopped, because their documents were not at hand. So I changed the plan to a save-and-finish-later link and a list of documents at the start. I wrote one page with the goal, the options and what we would not do, and the team agreed in one meeting. Completed sign-ups rose from 58 to 71 percent in six weeks. My first idea was wrong, and a one-hour test showed it, so now I test the riskiest guess before I write code.",
  follow: [
    "That spoken answer is an invented example. Keep the path from fog to clarity and use your own facts.",
    ["How did you choose whom to talk to?", "People who had the problem recently, plus the support person who hears about it every day."],
    ["What if there had been no data?", "I would collect a little by hand, such as ten sessions or a short survey."],
    ["How did you keep your manager informed?", "A short weekly note: what I learned, what is next, and what might go wrong."],
    ["When did you stop exploring?", "When new conversations stopped telling me new things."]
  ],
  check: [
    ["What is the first thing to do with a vague request?", "Make it specific: who has the problem, where, and how we know."],
    ["Which assumption should you test first?", "The one that is important and that you are least sure about."]
  ],
  quiz: [
    ["What is a non-goal?", "Something you decide and write down that you will not do."],
    ["What is a spike?", "A short, time-limited experiment to learn something."],
    ["Why include a wrong first guess in your story?", "It shows you follow evidence, and it makes the story believable."],
    ["What belongs in a one-pager?", "Problem, goal, non-goals, options with a recommendation, and the first step."]
  ],
  keys: [
    "Quote the vague request, then show how it became specific.",
    "Talk to users and test the riskiest guess cheaply.",
    "Align people with one page.",
    "Ship small, measure, and say what changed."
  ],
  moreKeys: ["Set a time limit for research.", "Own the result, not only your part."],
  rule: "Turn fog into one clear sentence, then into one small test.",
  portal: {
    good: [
      "Show the path: vague request, questions, specific problem, cheap test, one-page plan, small release.",
      "Say what you learned that changed the plan, and give one success metric."
    ],
    code: { lang: "text", tags: ["behavioural", "ownership"], src: "Vague request -> Specific problem -> Riskiest guess tested -> One-pager -> Small release -> Learned" }
  }
});
