registerGuide("beh-production-incident", {
  id: "beh-production-incident",
  track: "behavioural",
  order: 13,
  level: "Hard",
  title: "Tell me about a production incident you led or handled",
  concepts: ["incidents", "leadership", "reliability", "communication"],
  goal: "You will be able to tell a clear incident story: how you noticed the problem, how you stopped customers being hurt before searching for the cause, how you kept people informed, and what you changed so it could not happen again in the same way.",
  expects: "The interviewer checks that you stay calm, put customers first, communicate well and learn without blaming anyone. They will ask for technical detail, so choose an incident you really understood.",
  ask: [
    "Tell me about a production incident you handled.",
    "What did you do in the first ten minutes?",
    "How did you find the root cause?",
    "What did you change afterwards?"
  ],
  words: [
    ["Production", "The live system that real customers use."],
    ["Incident", "An unplanned problem that hurts customers or the business."],
    ["Severity", "How bad it is. Many teams use SEV1 for the worst and SEV3 for minor problems."],
    ["Mitigation", "Stopping the harm quickly, even before you understand it. Turning a feature off is a mitigation."],
    ["Root cause", "The deeper reason it happened. There is often more than one."],
    ["Incident lead", "The person who coordinates: who does what, and what is decided. They do not need to fix the code."],
    ["Status update", "A short, regular message: what is broken, who is affected, what we are doing, when the next update is."],
    ["Rollback", "Going back to the previous working version."],
    ["Time to detect", "How long until someone noticed."],
    ["Time to recover", "How long until customers were fine again."],
    ["Blameless review", "A meeting after the incident that looks at how the system allowed the mistake, not at who made it."],
    ["Action item", "A specific improvement with an owner and a date."]
  ],
  like: [
    "A burst water pipe at home",
    "You do not begin by studying the pipe. You close the main valve so the flooding stops. You tell the neighbours below. Then you find the crack and fix it. Afterwards you label the valve, because it took you five minutes to find it.",
    [
      ["Closing the main valve", "Mitigation: stop the harm first."],
      ["Telling the neighbours", "Clear updates to the people affected."],
      ["Finding the crack", "The root cause, after the flooding stops."],
      ["Labelling the valve", "An improvement that makes next time faster."]
    ]
  ],
  flow: [
    "1. Detect: something is wrong, and how bad is it?",
    "2. Mitigate: stop the harm to customers",
    "3. Communicate: short updates on a fixed rhythm",
    "4. Find and fix the root cause",
    "5. Review without blame and improve the system"
  ],
  who: ["how bad", "stop the harm", "keep people informed", "find the cause", "improve"],
  read: "Tell it in the order it should happen: notice, stop the harm, inform people, find the cause, improve the system. The most common mistake is to jump straight to the cause.",
  explain: [
    "An incident story shows how you behave when things go wrong. The most important idea is that mitigation comes before diagnosis. If a release broke checkout, undo the release first and study it afterwards. Customers do not need you to understand the bug. They need to be able to pay.",
    "The second idea is communication. During an incident, silence worries people and they start asking questions, which slows you down. A good update has four parts: what is broken, who is affected, what we are doing, and when the next update will come. Say clearly which role you had. 'I led the response while two colleagues worked on the fix' is as strong as 'I found the bug'.",
    "The third idea is learning without blame. 'Someone forgot to test' is not a useful cause, because people will always forget things. Ask why the system allowed it: no test for that case, no gradual release, an alert that nobody saw. Finish with one or two improvements that were actually completed, and say what they did for you later. If you caused the incident yourself, say so plainly. It is one of the strongest versions of this story."
  ],
  steps: [
    ["Open with impact and length", "For example: 'Checkout failed for about 8% of customers for 24 minutes, and I led the response.'", "It gives the size and your role in one sentence."],
    ["Explain how it was found", "Was it an alert, a customer or a colleague? Say how you confirmed it and judged the severity.", "Detection is often where the best improvement is."],
    ["Show the mitigation first", "Describe the quickest safe action, such as a flag or a rollback, and how you knew it worked.", "It proves that customers came first."],
    ["Describe communication and roles", "Who led, who investigated, and how often you posted updates.", "This is what separates leading from fixing."],
    ["Explain the cause simply", "Two or three sentences that a non-engineer could follow, with details ready for questions.", "If you cannot explain it simply, choose another incident."],
    ["End with what changed", "One or two completed actions, and evidence that they helped.", "Learning is the real result of an incident."]
  ],
  detail: {
    gives: "A story that shows calm, customer focus and learning, which matter a great deal for senior roles.",
    not: "It is not a hero story. If you were the only person who could fix it, that is also a problem the review should have found."
  },
  tables: [
    {
      at: 3,
      title: "Mitigate first, then diagnose",
      head: ["Situation", "Quick mitigation", "Diagnosis later"],
      rows: [
        ["Errors after a release", "Roll back", "Compare the two versions"],
        ["One feature is failing", "Turn off its flag", "Reproduce it with the flag on"],
        ["A partner service is slow", "Use a timeout and a simple fallback", "Review limits with the partner"],
        ["Too much traffic", "Add capacity or limit requests", "Find what is expensive"]
      ],
      note: "Save logs and screenshots before you roll back, so you can still investigate."
    }
  ],
  more: {
    1: {
      how: "Work out the times before the interview, so you can answer follow-ups:",
      lang: "js",
      code: "const minutes = { started: 0, detected: 6, mitigated: 24, fixed: 190 };\nconsole.log('time to detect:  ' + (minutes.detected - minutes.started) + ' min');\nconsole.log('time to recover: ' + (minutes.mitigated - minutes.started) + ' min');\nconsole.log('cause fixed after ' + (minutes.fixed / 60).toFixed(1) + ' hours');",
      out: "time to detect:  6 min\ntime to recover: 24 min\ncause fixed after 3.2 hours",
      see: "Customers were fine after 24 minutes. The real fix took hours, and that was acceptable."
    }
  },
  staff: [
    "Once you're comfortable with the basic story, explain how you ran the response: roles, one channel and one person deciding.",
    "Talk about causes in layers: the bug, why tests missed it, why the release reached everyone, and why the alert was slow.",
    "Show an improvement that helped other teams, such as a shared rollback guide or automatic checks during release.",
    "Be honest about customer impact and how it was communicated to them."
  ],
  deeper: {
    titles: ["Running the response", "Causes in layers", "Improvements beyond your own team", "Being open with customers"],
    next: ["beh-incomplete-data-decision", "beh-failed-missed-deadline", "star"]
  },
  practice: {
    title: "Write your timeline",
    after: 1,
    points: [
      ["Start", "When it began, and when you noticed."],
      ["Stop", "What stopped the harm, and when."],
      ["Change", "What is different today because of it?"]
    ]
  },
  senior: {
    layers: {
      title: "What each level shows",
      head: ["Level", "Evidence in the story"],
      rows: [
        ["Mid-level", "Investigated well and communicated findings"],
        ["Senior", "Led the response, mitigated first and completed improvements"],
        ["Staff", "Changed how several teams release, monitor or respond"]
      ],
      note: "State your real role. A clear supporting role is better than an invented leading one."
    },
    groups: [["Questions about the cause", [
      ["'Why did tests not catch it?'", "Explain the gap without excuses."],
      ["'Why did it reach everyone?'", "Explain the release process and how it changed."]
    ]]],
    measure: ["Time to detect and time to recover.", "How many action items were completed.", "Whether a similar problem was caught earlier later on."],
    code: {
      lang: "js",
      src: "const update = { broken: 'checkout', who: 'about 8% of customers', doing: 'turning off the new address form', next: '10:40' };\nconsole.log(update.broken + ' failing for ' + update.who + '. Now: ' + update.doing + '. Next update ' + update.next + '.');",
      see: "`checkout failing for about 8% of customers. Now: turning off the new address form. Next update 10:40.`"
    },
    add: "A strong answer gives impact and role first, shows mitigation before diagnosis, regular updates, a cause explained in layers, a review without blame, and improvements that were finished."
  },
  sources: [
    ["Google SRE Book: Managing Incidents", "https://sre.google/sre-book/managing-incidents/"],
    ["Google SRE Book: Postmortem Culture", "https://sre.google/sre-book/postmortem-culture/"],
    ["Atlassian Incident Management Handbook", "https://www.atlassian.com/incident-management/handbook"]
  ],
  code: `EXAMPLE STORY (invented - replace every detail with your own true one)

Headline   Checkout failed for about 8% of customers for 24 minutes.
           I led the response, and part of the cause was my own change.

Situation  At 10:06 an alert showed checkout errors rising.
           We had turned on a new address form that morning.

Task       I was on call, so I took the lead.

Action     I confirmed it with one test order and called it a SEV2.
           I turned off the new form straight away, before looking
           for the bug. I asked one colleague to watch errors
           and another to collect logs.
           I posted an update every fifteen minutes: what is broken,
           who is affected, what we are doing, when I write next.
           When errors were normal, we found the cause. The form sent
           an empty region for countries that do not use regions,
           and the payment service refused it. I had written that code.

Result     Customers could pay again after 24 minutes.
           The corrected form went live two days later.

Lesson     In the review we asked why nothing caught it.
           We added tests with addresses from ten countries, and new
           forms now start with 5% of customers. Two months later
           that 5% step caught a similar bug before most people saw it.`,
  walk: [
    "The headline includes the size, the length, the role and an honest admission.",
    "The flag is turned off before the bug is understood.",
    "Roles are divided, and updates follow a fixed rhythm.",
    "The cause is simple enough for a non-engineer, with detail available.",
    "The improvements are finished, and there is proof that one of them worked."
  ],
  blocks: {
    main: ["text", "Example incident story with each part labelled"],
    intro: "Blame stops learning. Compare these two causes:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Blame and learning",
        src: "Blame:    'A developer forgot to test other countries.'\nLearning: 'Our tests only used addresses from one country, and new forms\n           went to every customer at once. We changed both.'",
        notes: ["The second version gives you two things to fix. The first gives you none."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "first", label: "First action (0 = search for the bug, 1 = stop the harm)", min: 0, max: 1, value: 0 },
      { id: "diagnose", label: "Minutes to find the cause", min: 10, max: 180, value: 90 },
      { id: "mitigate", label: "Minutes to turn the feature off", min: 1, max: 30, value: 5 }
    ],
    run: v => {
      const minutes = v.first ? v.mitigate : v.diagnose;
      return `Customers are affected for <b style='color:${v.first ? "#4ade80" : "#f87171"}'>${minutes} minutes</b>. ${v.first ? "You can now look for the cause calmly." : "They waited while you investigated."}`;
    }
  },
  exercises: [
    ["Put it in order", "Find the cause, turn off the feature, post an update, confirm the problem. What order?", "Customers first.", "Confirm the problem, turn off the feature, post an update, then find the cause. Updates continue throughout."],
    ["Rewrite the cause", "'Bob pushed bad code.' Rewrite it for a blameless review.", "Why did the system allow it?", "'The change passed review and tests because neither covered empty values, and it was released to everyone at once.'"],
    ["Write an update", "Search is down for mobile users. Write a status update.", "Four parts.", "'Search is failing for mobile app users. Desktop is fine. We are rolling back this morning's release. Next update at 14:30.'"]
  ],
  myths: [
    ["You must be the one who fixed the bug.", "Coordinating, communicating and mitigating are just as valuable."],
    ["Find the cause first, then act.", "Stop the harm first. The cause can wait."],
    ["Admitting your own mistake will hurt you.", "Owning it calmly and showing what changed builds trust."],
    ["There is always one root cause.", "Usually several small gaps lined up."],
    ["The story ends when the system is back.", "It ends when the improvement is finished."]
  ],
  mistakes: [
    "Starting with the technical cause instead of the impact.",
    "Blaming a person or another team.",
    "Saying 'we' everywhere, so your role is unclear.",
    "Listing improvements that were never completed."
  ],
  say: "Checkout failed for about eight percent of customers for twenty-four minutes. I led the response, and part of the cause was my own change. An alert showed errors rising at six minutes past ten, and we had turned on a new address form that morning. I confirmed it with one test order and turned the form off straight away, before looking for the bug. I asked one colleague to watch the errors and another to collect logs, and I posted an update every fifteen minutes saying what was broken, who was affected, what we were doing and when I would write next. Once customers could pay, we found the cause: the form sent an empty region for countries that do not use regions, and the payment service refused it. I had written that code. In the review we asked why nothing caught it. We added tests with addresses from ten countries, and new forms now start with five percent of customers. Two months later, that step caught a similar bug early.",
  follow: [
    "That spoken answer is an invented example. Choose an incident you understand deeply, because the follow-ups will be detailed.",
    ["How did you decide the severity?", "By customer impact: how many people, how badly, and whether there was a workaround."],
    ["What would you do differently?", "Choose something real, such as updating the support team sooner."],
    ["How did you handle the pressure?", "Mention something practical: one channel, clear roles and a fixed time for updates."],
    ["Did you complete all the action items?", "Be honest. Say which ones were done, and why the others were dropped."]
  ],
  check: [
    ["What comes before finding the root cause?", "Mitigation: stopping the harm to customers."],
    ["What are the four parts of a status update?", "What is broken, who is affected, what we are doing, and when the next update will come."]
  ],
  quiz: [
    ["What does an incident lead do?", "Coordinates people and decisions. They do not need to fix the code."],
    ["What is a blameless review?", "A review of how the system allowed the mistake, not of who made it."],
    ["What is time to recover?", "How long until customers were fine again."],
    ["Why save logs before rolling back?", "So you can still investigate the cause afterwards."]
  ],
  keys: [
    "Open with impact, length and your role.",
    "Stop the harm before you look for the cause.",
    "Give short updates on a fixed rhythm.",
    "Review without blame and finish the improvements."
  ],
  moreKeys: ["Own your part calmly.", "Show proof that the improvement helped."],
  rule: "Close the valve, tell the neighbours, fix the pipe, label the valve.",
  portal: {
    good: [
      "Order: impact and role, detection, mitigation first, regular updates, cause in simple words, completed improvements.",
      "No blame. Own your part and show evidence that the change helped later."
    ],
    code: { lang: "text", tags: ["behavioural", "incidents"], src: "Impact -> Detected -> Mitigated -> Updates -> Cause -> Review -> What changed" }
  }
});
