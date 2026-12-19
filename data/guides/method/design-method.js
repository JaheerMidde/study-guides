registerGuide("design-method", {
  id: "design-method",
  track: "method",
  level: "Easy",
  title: "How do you run a frontend design interview?",
  concepts: ["architecture", "communication"],
  goal: "You will be able to lead a design interview with a clear plan and a clock in mind.",
  expects: "The task is vague on purpose. They want you to shape it, choose what matters and keep them with you. There is no single right design.",
  ask: [
    "How do you start?",
    "How do you choose where to go deep?",
    "How do you handle a question you cannot answer?"
  ],
  words: [
    ["Scope", "What you will design now, and what you will leave out."],
    ["Component", "A part of the system with one clear job."],
    ["API", "The agreed way two parts exchange data."],
    ["Data model", "The things you store and how they relate."],
    ["Deep dive", "Looking closely at one hard part."],
    ["Functional requirement", "Something the product must do."],
    ["Non-functional requirement", "A quality it must have, such as speed or accessibility."],
    ["Trade-off", "What you give up to get something else."]
  ],
  like: [
    "Planning a house with an architect",
    "Nobody starts by choosing door handles.",
    [
      ["Requirements", "are who will live there and what they need."],
      ["Components", "are the rooms and how they connect."],
      ["The deep dive", "is the tricky staircase."],
      ["Risks", "are what happens in a flood."]
    ]
  ],
  flow: [
    "Clarify requirements",
    "High-level components",
    "Data model and API",
    "Deep dive",
    "Performance, accessibility, risks"
  ],
  read: "Keep to the order, but it is fine to step back when you learn something new.",
  explain: [
    "Do not start drawing boxes. First agree what you are building and for whom.",
    "Then sketch the parts, define the data and API, go deep on one or two hard spots, and finish with risks."
  ],
  steps: [
    [
      "Agree the goal",
      "Ask about users, main actions and limits. Say what you will leave out.",
      "A good design for the wrong problem still fails."
    ],
    [
      "Sketch the whole",
      "Draw the main parts and how data moves.",
      "Both of you now share one picture to talk about."
    ],
    [
      "Go deep once or twice",
      "Pick the riskiest part and work through it.",
      "Depth shows experience better than a long list."
    ],
    [
      "Finish with risks",
      "Cover slow networks, errors, accessibility and rollout.",
      "These separate a product from a demo."
    ]
  ],
  detail: {
    gives: "A calm structure, so you always know what to do next.",
    not: "It does not replace judgement. You still have to choose what matters."
  },
  tables: [
    {
      at: 1,
      title: "Questions worth asking",
      head: ["Ask about", "For example", "It decides"],
      rows: [
        ["People", "Who uses it, and on what device?", "Layout and speed targets"],
        ["Size", "How many items can one person have?", "Paging and virtualisation"],
        ["Freshness", "How quickly must changes appear?", "Polling or live updates"],
        ["Failure", "Should it work offline?", "Storage and syncing"]
      ],
      note: "A good question is one whose answer changes your design."
    }
  ],
  more: {
    "1": {
      how: "Set a five-minute timer. For “a shared shopping list”, write three questions to ask, three must-haves and two things you will leave out.",
      see: "Check your questions. Would a different answer change the design? If not, ask a better one.",
      trade: "Time spent on questions is time not spent designing. Aim for about a sixth of the interview."
    }
  },
  staff: [
    "Name the riskiest part yourself and spend your time there.",
    "Cover life after launch: rollout, monitoring, ownership and how to undo it.",
    "Offer two options with a recommendation and what would change your mind."
  ],
  deeper: {
    titles: ["Find the risk", "Life after launch", "Options with a recommendation"],
    next: ["feed", "migration", "star"],
    fails: [
      ["You start drawing at once", "You design something they did not ask for", "Repeat the goal back first"],
      ["Time runs out", "No word about errors or accessibility", "Keep the last five minutes free"],
      ["You defend every choice", "The talk turns into an argument", "Say what would change your mind"]
    ]
  },
  practice: {
    title: "How strong candidates run the hour",
    points: [
      ["Watch the clock", "Plan rough times for each part, and say when you move on."],
      ["Use numbers", "A rough size, such as 200 messages a minute, lets you rule options out."],
      ["Check in", "Ask “Shall I go deeper here, or move on?” The answer tells you what they want to score."]
    ]
  },
  senior: {
    check: "How to check yourself",
    measure: [
      "Could a listener repeat your goal, your main risk and your choice?",
      "Did you leave time for failure, accessibility and launch?"
    ],
    add: "They lead the conversation. They cut scope openly, use rough numbers and link each choice to something the user needs."
  },
  code: "Feature: news feed\nMust: scroll posts, like, new-post notice\nQuality: fast on mobile, works with a screen reader\nAPI: GET /feed?cursor=abc -> { items, nextCursor }",
  walk: [
    "“Must” fixes the scope, so you can say no to extras.",
    "“Quality” turns vague words into things you can design for.",
    "The API line shows you have thought about paging before anyone asks."
  ],
  blocks: {
    main: ["text", "notes on one screen"],
    intro: "There is no program here. These are notes you could write in the interview, and a rough plan for 45 minutes.",
    blocks: [
      "main",
      {
        lang: "text",
        title: "a rough plan",
        src: " 0-5   Goal, users and limits\n 5-15  Main parts, data and API\n15-30  The riskiest part in depth\n30-40  Failure, speed and accessibility\n40-45  Launch, and what I left out",
        notes: [
          "Say the plan at the start, and let the interviewer change it.",
          "If you fall behind, shorten the middle and protect the last two parts."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "m",
        label: "Interview length (min)",
        min: 30,
        max: 60,
        step: 5,
        value: 45
      }
    ],
    run: v => [['Clarify', 15], ['Architecture', 20], ['Data and API', 15], ['Deep dive', 35], ['Wrap up', 15]].map(([n, p]) => `${n}: <b>${+(v.m * p / 100).toFixed(1)} min</b>`).join('<br>')
  },
  demos: [],
  exercises: [
    [
      "Ask first",
      "You are told: “Design a chat app”. Write five questions before you draw anything.",
      "People, size, freshness, failure and what is out of scope.",
      "For example: one-to-one or groups? How many messages a day? How fast must they arrive? Must it work offline? Are calls and files included?"
    ],
    [
      "Find the risk",
      "For the same chat app, what is the riskiest part?",
      "What would users notice first if it failed?",
      "Messages that are lost, doubled or out of order when the connection drops. Spend your time there, not on the settings page."
    ]
  ],
  myths: [
    ["There is one correct design.", "There are choices with costs. Showing how you decide is the point."],
    [
      "Asking questions looks weak.",
      "Designing the wrong thing looks worse. Good questions are part of the score."
    ],
    ["Naming many tools shows experience.", "One tool with a reason is stronger than ten without."]
  ],
  mistakes: [
    "Designing before asking questions.",
    "Listing tools without saying why.",
    "Never mentioning errors, slow networks or accessibility."
  ],
  say: "I clarify what we are building and the quality bar, sketch components and data flow, define the API, then go deep where the risk is. I state trade-offs as I go and end with performance, accessibility and failure cases.",
  follow: [
    "I keep an eye on the time. I spend about five minutes on questions, ten on the overall picture, and most of the rest on the riskiest part. I check in with the interviewer before I go deep, because they may care about something else. I keep the last minutes for failure, speed, accessibility and how we would launch and measure it. I would rather cover one part well than mention ten.",
    [
      "What if you do not know a technology they mention?",
      "Say so, then reason from what it must do. “I have not used it, but I would need it to keep order and survive a lost connection.”"
    ],
    [
      "How do you choose what to leave out?",
      "I tie it to the goal. If it does not change whether people can finish the main task, I name it and move on."
    ],
    [
      "What if they disagree with you?",
      "I ask what they are worried about. If their point changes the trade-off, I change the design and say why."
    ]
  ],
  check: [
    ["What should you ask first?", "Who uses it and which actions matter most."],
    ["Why state trade-offs?", "They show you can choose, not just recall."]
  ],
  quiz: [
    [
      "You have five minutes left and have not mentioned failure. What do you do?",
      "Stop going deeper. Name the two most likely failures and what the user sees in each."
    ],
    ["What makes a clarifying question good?", "Its answer would change your design."]
  ],
  keys: ["Questions first, boxes second.", "Say the trade-off out loud.", "Leave time for failure cases."],
  moreKeys: [],
  rule: "Spend your time on the part most likely to go wrong.",
  portal: {}
});
