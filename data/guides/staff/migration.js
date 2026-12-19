registerGuide("migration", {
  id: "migration",
  track: "staff",
  level: "Hard",
  title: "How would you lead a large migration?",
  concepts: ["architecture", "communication"],
  goal: "You will be able to plan a large change that ships in small, safe steps.",
  expects: "At this level they listen for people and risk as much as technology: why now, who is affected, how you know it works, and how it ends.",
  ask: [
    "How would you move a large app to a new framework?",
    "How do you win people over?",
    "What do you do when it stalls halfway?"
  ],
  words: [
    ["Legacy system", "Older code that still matters and is hard to change."],
    ["Pilot", "A small first try, made to learn."],
    ["Feature flag", "A switch that turns code on or off without a new release."],
    ["Rollback", "Going back to the last version that worked."],
    ["Codemod", "A script that rewrites code in many files."],
    ["Incremental migration", "Moving piece by piece while the product keeps shipping."],
    ["Stakeholder", "Anyone affected by the outcome."]
  ],
  like: [
    "Renovating a hotel that stays open",
    "Guests keep arriving while you work.",
    [
      ["The pilot", "is doing up one quiet room first."],
      ["Incremental rollout", "is one floor at a time."],
      ["The rollback", "is keeping the old keys until the new locks work."],
      ["Deleting the old path", "is taking down the scaffolding."]
    ]
  ],
  flow: [
    "Define the problem and measure it",
    "Write a proposal and get feedback",
    "Pilot one slice",
    "Roll out with guides and checks",
    "Delete the old path"
  ],
  read: "Many teams stop after the fourth box. The work is done only at the fifth.",
  explain: [
    "Start with the problem and how you will know it is solved. A new tool is not a goal by itself.",
    "Move one slice first, learn from it, make the new path the easy one, and plan when the old one is removed."
  ],
  steps: [
    ["Prove the problem", "Measure the pain today.", "Without a number, nobody can tell whether it worked."],
    [
      "Try one slice",
      "Move something small but real, all the way to production.",
      "You find the surprises while they are cheap."
    ],
    [
      "Make the new way easier",
      "Give people guides, templates and tools.",
      "Teams move when it helps them, not when they are told."
    ],
    [
      "Finish",
      "Block new use of the old way, move the rest, then delete it.",
      "Two systems cost more than either one alone."
    ]
  ],
  detail: {
    gives: "Progress you can see, and the choice to stop without losing everything.",
    not: "It does not come free. For a while you look after both systems."
  },
  tables: [
    {
      at: 2,
      title: "Ways to migrate",
      head: ["Way", "Good", "Risk"],
      rows: [
        ["All at once", "No time with two systems", "One bad day affects everything"],
        ["Page by page", "Easy to undo", "Two looks and two toolsets for a while"],
        ["Behind a flag", "Try it with a few people first", "Old flags pile up"],
        ["New work only", "Cheap to start", "The old part may never move"]
      ],
      note: "Page by page is the usual choice. Say when you would choose another."
    }
  ],
  more: {
    "2": {
      how: "Choose something old in a project you know. Write one sentence each for: the problem, how you would measure it, the first small slice, and the date the old way is deleted.",
      see: "If the first slice takes more than two weeks, make it smaller.",
      trade: "Small steps are safer, but you pay to run two systems until the end."
    }
  },
  staff: [
    "Agree in advance what would make you stop. It builds trust and limits sunk cost.",
    "Automate the boring part with codemods, and save people for the hard cases.",
    "The last tenth is the hardest. Reserve time for it, or you will run two systems for years."
  ],
  deeper: {
    titles: ["Agree when to stop", "Automate the dull part", "The last tenth"],
    next: ["design-method", "test-what", "star"],
    fails: [
      ["Support fades", "Other work always comes first", "Show progress and value every few weeks"],
      ["The old way keeps growing", "New code in the old style", "Block it in CI"],
      ["It stalls near the end", "Nobody owns the rest", "Name an owner and a date for each piece"]
    ]
  },
  practice: {
    title: "How teams finish",
    points: [
      [
        "Prove it on one real page",
        "Choose a medium one. The easiest teaches nothing and the hardest may stop you."
      ],
      ["Count what is left", "One number on a chart keeps the team honest and shows others it is moving."],
      ["Delete as you go", "A page is done when its old code is gone, not when the new one works."]
    ]
  },
  senior: {
    measure: [
      "The share of pages or calls that have moved, every week.",
      "Bugs and speed in moved parts compared with the old ones."
    ],
    add: "They plan the ending first: who decides, when to stop and when the old code is deleted."
  },
  code: "Goal: faster, safer releases of the settings area\nMeasure: build time, defects per release\nPilot: one low-risk page\nExit: old code removed by an agreed date\nRollback: feature flag",
  walk: [
    "The goal names an outcome, not a tool.",
    "A pilot on a low-risk page keeps the first mistakes cheap.",
    "Exit and rollback are written before the work starts."
  ],
  blocks: {
    main: ["text", "the plan on one page"],
    intro: "The plan comes first. The small switch in the second block is what makes it safe.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "move one page at a time",
        src: "const moved = new Set(['/settings/profile']);\nconst version = path => moved.has(path) ? 'new' : 'old';\n\nconsole.log('/settings/profile', version('/settings/profile'));\nconsole.log('/settings/billing', version('/settings/billing'));",
        out: "/settings/profile new\n/settings/billing old",
        notes: [
          "Adding one line moves a page. Removing it brings the old one back.",
          "In real use the list comes from a feature flag, so you can change it without a release."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "p",
        label: "Pages to move",
        min: 10,
        max: 300,
        step: 10,
        value: 80
      },
      {
        id: "r",
        label: "Pages per sprint",
        min: 1,
        max: 30,
        value: 5
      }
    ],
    run: v => `About <b>${Math.ceil(v.p / v.r)}</b> sprints at a steady pace. Say what happens if that is too long.`
  },
  demos: [],
  exercises: [
    [
      "Write the exit",
      "Finish this sentence for a migration you know: “We are done when…”",
      "What must be gone?",
      "A strong version names the removal: “…the old library is out of `package.json` and nothing imports it.”"
    ],
    [
      "Answer the doubt",
      "A manager asks: “Why not rewrite it all in one go?” Reply in two sentences.",
      "What happens to other work meanwhile?",
      "For example: “A full rewrite gives no value until the last day, and the old version keeps changing meanwhile. Going page by page gives results each week, and we can stop at any time.”"
    ]
  ],
  myths: [
    [
      "A full rewrite is cleaner and quicker.",
      "It gives no value until the end, and the old system keeps changing meanwhile."
    ],
    [
      "The work is mostly technical.",
      "Much of it is agreement: who decides, who does the work and when to stop."
    ],
    ["It is finished when the new version is live.", "It is finished when the old code is gone."]
  ],
  mistakes: [
    "Big-bang rewrite.",
    "No owner or end date, so two systems live for ever.",
    "Ignoring the teams who must do the work."
  ],
  say: "I define the problem and success measures, align people with a written proposal, pilot on a low-risk slice, then migrate incrementally with flags and tooling. I track progress openly and finish by deleting the old system.",
  follow: [
    "People worry about the risk, so I make it small. One page moves first, behind a switch that brings the old one back. I show a number every week, such as pages moved, and I compare bugs and speed with the old version. I also agree at the start what would make us stop. And I protect time for the end, because the last few pages are always the strange ones.",
    [
      "How do you convince a sceptical manager?",
      "Start with the cost of doing nothing, in their terms: slower releases, more bugs or harder hiring. Then ask for a small pilot, not the whole project."
    ],
    [
      "What if half the team disagrees?",
      "Listen for the reason, test it in the pilot, and write the decision down with what would change it."
    ],
    [
      "What do you do with features nobody uses?",
      "Check the numbers and remove them, with the agreement of their owners. The cheapest page to migrate is one you delete."
    ]
  ],
  check: [
    ["Why pilot first?", "To find unknowns while they are cheap."],
    ["How do you stop new old-style code?", "Lint rules or CI checks plus an easy alternative."]
  ],
  quiz: [
    [
      "All pages have moved, but the old library is still installed. Are you done?",
      "No. Remove it, and the code that supported both, or someone will use it again."
    ],
    [
      "Why agree on a reason to stop before you start?",
      "It is easier to be honest then. Later, the time already spent makes stopping hard."
    ]
  ],
  keys: ["Problem first, tool second.", "Small slices that can be undone.", "Done means the old path is deleted."],
  moreKeys: [],
  rule: "Move in steps you can undo, and finish by deleting the old way.",
  portal: {}
});
