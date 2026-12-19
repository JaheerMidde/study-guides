registerGuide("shipping-safely", {
  id: "shipping-safely",
  track: "obs",
  order: 7,
  level: "Hard",
  title: "Shipping safely: feature flags, staged rollouts, frontend SLOs, deploy skew and fast rollback",
  concepts: ["deployment", "feature flags", "reliability", "slo"],
  goal: "You will be able to describe how to release often without fear: separate deployment from release, show a change to a few people first, define when it is bad enough to stop, handle old tabs, and go back in minutes.",
  expects: "They want a process with numbers, not 'we test well'. Deploy skew is the topic where frontend experience shows: old pages in open tabs meet new files and new APIs.",
  ask: [
    "How do you release a risky change?",
    "What is the difference between deploying and releasing?",
    "What happens to users who have an old tab open when you deploy?",
    "When do you roll back, and who decides?"
  ],
  words: [
    ["Deploy", "Putting new code on the servers."],
    ["Release", "Letting users see the new behaviour."],
    ["Feature flag", "A switch in the code that turns a feature on or off without a deployment."],
    ["Staged rollout", "Giving a change to more and more people: 1%, 10%, 50%, 100%."],
    ["Canary", "The first small group that gets the new version."],
    ["Kill switch", "A flag for turning something off at once in an emergency."],
    ["SLI", "Service level indicator: a number that describes quality, such as the share of successful payments."],
    ["SLO", "Service level objective: the target for it, such as 99.5% in 28 days."],
    ["Error budget", "How much failure the target allows. With 99.5%, it is 0.5%."],
    ["Deploy skew", "Old and new versions running at the same time, for example old tabs with a new API."],
    ["Rollback", "Going back to the last good version."],
    ["Backward compatible", "New code still works with old users of it."]
  ],
  like: [
    "Opening a new bridge",
    "The new bridge is finished, but the barrier stays down. First a few cars may cross while engineers watch the sensors. Then more. If a number is bad, the barrier goes down, and traffic takes the old bridge, which is still there. Nobody tears down the old bridge on opening day.",
    [
      ["The finished bridge, still closed", "Deployed, but not released."],
      ["The barrier", "The feature flag."],
      ["A few cars first", "Staged rollout."],
      ["Sensors with limits", "SLOs and alerts."],
      ["The old bridge is still there", "Fast rollback."]
    ]
  ],
  flow: [
    "1. Deploy the code with the flag off",
    "2. Turn it on for the team, then for 1%",
    "3. Compare errors, speed and success with everyone else",
    "4. Good: more people. Bad: turn it off",
    "5. At 100%, remove the flag and the old code"
  ],
  who: ["deploy dark", "1%", "compare", "grow or stop", "clean up"],
  read: "The decision in step 4 is made before you start. If you choose the limits while something is burning, you will choose badly.",
  explain: [
    "Deploying and releasing are two different things. Deploying puts the code on the servers. Releasing lets people see it. With a feature flag you can deploy a half-finished feature safely, because it is off. Then you release it without a deployment, and stop it with one click. This makes small, frequent deployments possible, and small changes are much easier to understand when something breaks.",
    "A staged rollout limits the damage. You start with your own team, then 1%, then 10%. A person must always stay in the same group, so calculate the group from the user's id and don't roll a dice on each visit. Compare the group with the others: errors, speed, and above all the success of the action you changed. To decide calmly, define targets in advance. An SLO such as '99.5% of payment attempts succeed over 28 days' gives you an error budget. While there is budget left, you release quickly. When it is used up, you work on stability first.",
    "Frontend releases have a special problem. When you deploy, people still have the old page open, sometimes for days. That old page asks for files that may be gone, and talks to an API that may have changed. This is called deploy skew. The answers are simple, but you have to plan them: keep old files available for a while, change APIs only in ways that old clients understand, and let the page notice a new version and reload at a good moment. Rollback should be boring: the last build is still there, and you switch back to it in minutes. Practise it, because an untested rollback is only a hope."
  ],
  steps: [
    ["Make changes small", "Several small deployments a day, unfinished work behind flags.", "When something breaks, the list of suspects is short."],
    ["Write down the limits", "What do we watch, what is normal, when do we stop, and who decides?", "During an incident nobody wants to discuss."],
    ["Roll out in stages", "Team → 1% → 10% → 50% → 100%, with enough time and traffic in each stage.", "A mistake reaches a few people, not everyone."],
    ["Compare groups", "Error rate, success rate and p75 of new and old at the same time.", "The time of day or a campaign changes both groups, so the comparison stays fair."],
    ["Plan for old tabs", "Keep old files, compatible APIs, a version check and one safe reload.", "Every deployment has users on the old version."],
    ["Be able to go back, and clean up", "Flag off first, then the last build. Remove flags when they are finished.", "Old flags are hidden paths through your code."]
  ],
  detail: {
    gives: "Frequent releases with little risk, and calm decisions when something fails.",
    not: "Flags do not replace tests. And some things cannot be rolled back, such as deleted data or emails that have been sent. Those need a plan of their own."
  },
  tables: [
    {
      at: 6,
      title: "Ways to stop a bad change",
      head: ["Way", "How fast", "Good when"],
      rows: [
        ["Turn the flag off", "Seconds to a minute", "The change is behind a flag"],
        ["Switch to the last build", "A few minutes", "The whole deployment is bad"],
        ["Revert and deploy again", "As long as your pipeline", "There is no stored build, or only one change is bad"],
        ["Fix forward", "Unknown", "Going back is impossible, for example after a data change"]
      ],
      note: "Stop the damage first, and look for the cause afterwards."
    },
    {
      at: 5,
      title: "Deploy skew: what can break",
      head: ["Old tab meets…", "Result", "Protection"],
      rows: [
        ["Deleted files", "`ChunkLoadError` on the next page change", "Keep files for days, reload once"],
        ["A changed API", "Wrong data or an error on saving", "Only add fields, or use versions"],
        ["A new data format in storage", "The old code can't read it", "A version number in the data"],
        ["A new version in a second tab", "Two versions write to the same storage", "Formats that both understand"],
        ["Server Actions from another build", "Action not found", "Skew protection of the platform, or a reload"]
      ],
      note: "Some platforms offer skew protection: requests from an old page go to the matching old deployment."
    }
  ],
  more: {
    3: {
      how: "A person must stay in the same group, and the group must only grow:",
      lang: "js",
      code: "function bucket(userId, flag) {                    // always the same number from 0 to 99\n  let h = 2166136261;\n  for (const c of flag + ':' + userId) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;\n  return h % 100;\n}\nconst isOn = (userId, flag, percent) => bucket(userId, flag) < percent;\nconst users = Array.from({ length: 10000 }, (_, i) => 'user' + i);\nconst ten = users.filter((u) => isOn(u, 'new-checkout', 10));\nconst fifty = new Set(users.filter((u) => isOn(u, 'new-checkout', 50)));\nconsole.log('about 10%:', Math.abs(ten.length / 100 - 10) < 2);\nconsole.log('everyone from the 10% is also in the 50%:', ten.every((u) => fifty.has(u)));",
      out: "about 10%: true\neveryone from the 10% is also in the 50%: true",
      see: "No list of users is stored. The flag's name is part of the calculation, so it is not always the same people who get new things first."
    }
  },
  staff: [
    "Once you're comfortable with rollouts, let the system decide: if the new group is clearly worse, it goes back by itself and informs the team.",
    "Use the error budget as an agreement between product and engineering. It replaces the argument 'features or stability?' with a number.",
    "Set an end date for each flag, and let CI complain when it has passed. Fifty old flags mean countless untested combinations.",
    "After an incident, write a review without blame: what happened, why was it possible, and what will we change? Follow up on the actions."
  ],
  deeper: {
    titles: ["Automatic decisions", "Error budgets as an agreement", "Flags with an end date", "Learning after incidents"],
    next: ["frontend-error-monitoring", "real-user-monitoring", "frontend-observability"]
  },
  practice: {
    title: "Write a release plan on one page",
    after: 2,
    points: [
      ["Watch", "Completed payments, errors in the checkout, p75 of INP."],
      ["Stop if", "Success is 1 point lower than in the old group for 15 minutes."],
      ["Back", "Turn off `new-checkout`. Everyone on call may do it, without asking."]
    ]
  },
  senior: {
    layers: {
      title: "What goes wrong in releases",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Users see the new page, then the old one", "The flag is loaded after the first view", "Decide on the server or at the edge"],
        ["People jump between both versions", "A random number on each visit", "Calculate the group from a stable id"],
        ["The rollback makes it worse", "New data that the old code can't read", "First read both formats, then write the new one"],
        ["Errors rise after every deployment", "Old tabs ask for deleted files", "Keep old files, reload once"],
        ["The canary looked good, and 100% failed", "1% had too little traffic, or the wrong people", "Enough time and cases in each stage"],
        ["The flag service is down, and the page is empty", "No default value", "A safe default in the code"]
      ],
      note: "Flags in the browser are visible to everyone. Check permissions on the server."
    },
    groups: [["Good SLOs for a frontend", [
      ["Success", "99.5% of started payments finish without a technical error."],
      ["Speed", "75% of visits to the product page have an LCP of 2.5 s or less."],
      ["Stability", "99.9% of visits have no uncaught error."],
      ["Rule", "Few, close to what users feel, and measured over about 28 days."]
    ]]],
    measure: ["How often you deploy, and how many deployments cause a problem.", "Time from a problem until it is stopped.", "Remaining error budget.", "Number and age of flags."],
    code: {
      lang: "js",
      src: "const budget = (slo, total, failed) => { const allowed = Math.round(total * (1 - slo)); return { allowed, left: Math.round((1 - failed / allowed) * 100) + '%' }; };\nconsole.log(budget(0.995, 200000, 650));",
      see: "`{ allowed: 1000, left: '35%' }`. With 200,000 payments, 1,000 may fail in this period. 650 already have, so be careful with risky releases."
    },
    add: "A strong answer separates deploy from release, uses stable groups and limits set in advance, explains deploy skew with concrete protections, rolls back first and analyses later, and cleans up flags."
  },
  sources: [
    ["Martin Fowler: Feature Toggles", "https://martinfowler.com/articles/feature-toggles.html"],
    ["Google SRE Workbook: Implementing SLOs", "https://sre.google/workbook/implementing-slos/"],
    ["Vercel: Skew Protection", "https://vercel.com/docs/skew-protection"]
  ],
  code: `// 1. Flags are decided on the server, with a safe default
export async function getFlags(user) {
  const config = await loadFlagConfig().catch(() => ({}));          // service down: use defaults
  const on = (name) => {
    const flag = config[name];
    if (!flag || flag.killed) return false;                         // off is the safe state
    if (flag.team && user.isStaff) return true;                     // our own team first
    return bucket(user.id, name) < flag.percent;                    // stable group, see above
  };
  return { newCheckout: on('new-checkout') };
}

// 2. Both versions live next to each other until the rollout is finished
export default async function CheckoutPage() {
  const flags = await getFlags(await getUser());
  return flags.newCheckout
    ? <NewCheckout data-variant="new" />
    : <OldCheckout data-variant="old" />;                           // also sent with every metric
}

// 3. A decision with limits that were set in advance
export function decide({ oldGroup, newGroup }) {
  const rate = (g) => g.completed / g.started;
  if (newGroup.started < 1000) return 'wait';                       // not enough data yet
  if (rate(newGroup) < rate(oldGroup) - 0.01) return 'roll back';   // 1 point worse
  return 'continue';
}

// 4. Old tabs: notice a new version, and reload at a quiet moment
let outdated = false;
async function checkVersion() {
  const { release } = await fetch('/version.json', { cache: 'no-store' }).then((r) => r.json());
  outdated = release !== window.__RELEASE__;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkVersion().catch(() => {});
});
export function navigate(url, router) {
  if (outdated) location.assign(url);                               // a full load gets the new version
  else router.push(url);
}`,
  walk: [
    "Flags are calculated on the server, so nobody sees the page change. If the service fails, everything new is off.",
    "The old version stays until the end. Each metric also contains the variant, so the groups can be compared.",
    "`decide` uses limits from the release plan. With too little data the answer is 'wait'.",
    "The page checks for a new version when the user returns to the tab. It does not reload at once, because the user could lose what they typed.",
    "At the next page change, an outdated app makes a full load. This is a good moment, and nothing is lost."
  ],
  blocks: {
    main: ["jsx", "Flags, comparison of groups, and protection for old tabs"],
    intro: "Change an API without breaking old tabs:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Expand, move, then remove",
        src: "// Goal: 'name' becomes 'firstName' and 'lastName'\n// Step 1: the API sends both, and accepts both\nconst send = (u) => ({ firstName: u.first, lastName: u.last, name: u.first + ' ' + u.last });\nconst receive = (body) => {\n  if (body.firstName !== undefined) return { first: body.firstName, last: body.lastName };\n  const [first, ...rest] = body.name.split(' ');       // an old tab\n  return { first, last: rest.join(' ') };\n};\nconsole.log(send({ first: 'Ana', last: 'Silva' }).name);\nconsole.log(receive({ name: 'Ana Silva' }).last, '|', receive({ firstName: 'Ana', lastName: 'Silva' }).last);\n// Step 2: new clients use the new fields\n// Step 3: remove 'name' when the logs show that nobody sends it",
        out: "Ana Silva\nSilva | Silva",
        notes: ["Every step can be rolled back alone. Never change both sides in one step."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "percent", label: "Rollout (%)", min: 1, max: 100, value: 10 },
      { id: "users", label: "Users in an hour (thousands)", min: 1, max: 200, value: 50 },
      { id: "minutes", label: "Minutes until you stop it", min: 1, max: 120, value: 15 }
    ],
    run: v => {
      const hit = Math.round(v.users * 1000 * v.percent / 100 * v.minutes / 60);
      const all = Math.round(v.users * 1000 * v.minutes / 60);
      return `If the change is broken, about <b style='color:${hit > 10000 ? "#f87171" : hit > 1000 ? "#facc15" : "#4ade80"}'>${hit.toLocaleString("en")} people</b> are affected. At 100% it would be ${all.toLocaleString("en")}.`;
    }
  },
  exercises: [
    ["Choose the way back", "The new search is behind a flag and shows wrong results. The same deployment also contains ten other changes. What do you do?", "What is the smallest step?", "Turn off the search flag. The other changes stay. Then look for the cause without pressure."],
    ["Explain the peak", "After every deployment, errors rise for an hour and then fall by themselves. Why?", "Who has the old page?", "Old tabs ask for files that no longer exist. Keep old files for some days, and reload once when a chunk is missing."],
    ["Is the budget used up?", "The target is 99.9% of 1,000,000 visits without an error. There have been 1,200 visits with errors. What follows?", "How many are allowed?", "1,000 are allowed, so the budget is exceeded. Stability has priority until the number is better, and risky releases wait."]
  ],
  myths: [
    ["Fewer deployments are safer.", "They become larger, and large changes are harder to understand and to undo."],
    ["With good tests you don't need a staged rollout.", "Real devices, data and traffic show things that tests do not."],
    ["A rollback is an embarrassment.", "It is the fastest way to help users. Find the cause afterwards."],
    ["100% is a good target.", "It stops all change. Choose a target that users notice, and use the rest to move fast."],
    ["Everyone gets the new version after a deployment.", "Open tabs keep the old one, sometimes for days."]
  ],
  mistakes: [
    "Deciding about limits during the incident.",
    "Deleting the files of the last version right away.",
    "Changing the API and the client in one step.",
    "Never removing flags."
  ],
  say: "I separate deploying from releasing. Code goes out in small steps behind a flag that's off. Then I turn it on for the team, for one percent, ten, fifty and everyone. The group is calculated from the user's id, so people don't jump between versions, and flags are decided on the server, so nothing flickers. Before I start, I write down what we watch, when we stop and who decides. I compare the new group with the old one at the same time: success rate, errors and p75. Targets come from SLOs, like 99.5 percent of payments succeed in 28 days, and the error budget tells us whether to go fast or work on stability. In the frontend I also plan for deploy skew. Old tabs stay open, so I keep old files for some days, change APIs in compatible steps, reload once when a chunk is missing, and load the new version at the next page change. If something goes wrong, I turn off the flag or switch to the last build first, and look for the cause later. In the end I remove the flag and the old code.",
  follow: [
    "Use one concrete example, such as a new checkout, and go through all stages with it.",
    ["How long does each stage last?", "Until there is enough traffic to see a difference, often at least some hours and one busy period."],
    ["What is the difference between a canary and an A/B test?", "A canary asks 'is it broken?' An A/B test asks 'is it better?' and needs more time and statistics."],
    ["What can't you roll back?", "Data changes, emails, payments and cached files on devices. Use compatible steps for those."],
    ["What about a Service Worker?", "It can keep old files for a long time. Plan its updates, and keep a way to remove it."]
  ],
  check: [
    ["What is the difference between deploy and release?", "Deploy puts code on the servers. Release lets users see the change."],
    ["What is deploy skew?", "Old and new versions work at the same time, for example an old tab with a new API."]
  ],
  quiz: [
    ["Why calculate the group from the user's id?", "People stay in the same version, and the group only grows."],
    ["What is an error budget?", "The amount of failure that the target still allows."],
    ["What do you do first when a release is bad?", "Stop the damage: flag off or last build. Then look for the cause."],
    ["How do you change an API safely?", "Add the new form, move the clients, then remove the old one."]
  ],
  keys: [
    "Deploy dark, release in stages.",
    "Limits before the start, groups compared at the same time.",
    "Old tabs exist: keep files and compatible APIs.",
    "Go back first, explain later."
  ],
  moreKeys: ["An error budget decides between speed and stability.", "Every flag needs an end date."],
  rule: "Open the bridge slowly, watch the sensors, and keep the old one standing.",
  portal: {
    good: [
      "Deploy behind a flag, then release in stages (team → 1% → 10% → 100%) with stable groups decided on the server.",
      "Set the stop limits first. SLO plus error budget tell you when to go fast and when to fix.",
      "Deploy skew: keep old files, change APIs in compatible steps, reload once. Roll back first, analyse later, remove flags."
    ],
    code: { lang: "js", tags: ["deployment", "feature flags"], src: "const isOn = (userId, flag, percent) => bucket(userId, flag) < percent;\nif (rate(newGroup) < rate(oldGroup) - 0.01) turnOff('new-checkout');" }
  }
});
