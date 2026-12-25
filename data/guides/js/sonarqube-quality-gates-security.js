(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the change, the scan, the gate, the merge button.
  const fr = (code, find, gate, merge, note, k = 'd-dim') => `${[['the change', code], ['the finding', find], ['the quality gate', gate], ['the merge request', merge]].map(([t, v], i) => `${T(92 + i * 179, 24, t, 'd-dim d-small d-mid')}${B(12 + i * 179, 36, 160, 84, v[0], [v[1], 'd-bold d-small'], [v[2], v[3] || S])}${i < 3 ? A(`M${172 + i * 179} 78 H${187 + i * 179}`) : ''}`).join('')}${T(360, 156, note, k + ' d-mid')}`;

  registerGuide('sonarqube-quality-gates-security', {
    schema: 2,
    id: 'sonarqube-quality-gates-security', track: 'js', order: 34, level: 'Hard',
    title: 'Enforce SonarQube quality gates and close open security findings on squad-owned surfaces',
    concepts: ['security', 'sonarqube', 'ci', 'governance'],
    verified: '2026-12-25',
    goal: 'A food bank\'s web app had 48 open security findings and a green quality gate. The team tried a strict gate, could not merge a two-line fix, and switched it off again after a week. By the end of this guide you will be able to set a gate that stops new problems without punishing old code, make it really block a merge, tell a finding that matters from one that does not, name an owner and a date for every old finding, and explain what a clean scan does not prove.',
    question: ['Enforce SonarQube quality gates and close open security findings on squad-owned surfaces.'],
    ask: [
      'There are 48 old findings. How do you start **enforcing** without stopping all work?',
      'What exactly does the built-in gate check, and what makes it really **block** a merge?',
      'How do you decide whether a finding is fixed, accepted or a **false positive**, and who may decide it?',
      'How do you get the **old** findings closed when several squads own the code?'
    ],
    plain: 'A tool lists security problems in your code. How do you make sure that no new ones come in, that the old ones really go away, and that nobody makes the list shorter just by hiding things?',
    expects: [
      'That you put the gate on **new code** and treat the old findings as planned work.',
      'That you know a failed gate does nothing by itself: the **pipeline** has to wait for it and the merge has to depend on it.',
      'That you judge a finding by **reach**: can an outsider get data to this line, and what happens then?',
      'That every finding has an **owner** and a date, and that code without an owner is a finding of its own.',
      'That you know what static analysis **cannot see**, and do not sell a green gate as "secure".'
    ],
    words: [
      ['SonarQube', 'A server that keeps the results of code analysis for each project, with history, rules and gates.'],
      ['Scanner', 'The program that analyses the code in the pipeline and sends the result to the server.'],
      ['Static analysis', 'Looking for problems by reading the code, without running it. For security it is often called SAST.'],
      ['Finding', 'One reported problem: a rule, a file, a line. SonarQube calls it an issue.'],
      ['Quality gate', 'A list of conditions that a project must meet. The answer is passed or failed.'],
      ['New code', 'What changed compared with a reference: usually the target branch of a merge request.'],
      ['Impact and severity', 'Each issue says what it hurts (security, reliability, maintainability) and how much: blocker, high, medium, low or info.'],
      ['Security hotspot', 'An older category in SonarQube: "a person should look at this". Deprecated since version 2026.4.'],
      ['Accepted', 'An issue status that means: it is real, and we decided to live with it. It no longer counts in the gate.'],
      ['False positive', 'An issue status that means: the tool is wrong here.'],
      ['`NOSONAR`', 'A comment in the code that silences SonarQube on that line, without a status and without a reviewer.'],
      ['Code owners', 'A file that names the team responsible for each folder. GitLab and GitHub both read one.'],
      ['Squad-owned surface', 'A part of the product that one team is responsible for, such as the booking pages.'],
      ['Secret', 'A value that gives access: a password, a token, a key.']
    ],
    prereqs: [['xss', 'what an attacker can do with a script in your page'], ['vitest-sonarqube-coverage', 'how coverage gets into SonarQube'], ['cookies-samesite-csrf', 'origins, cookies and requests from other sites']],
    analogy: {
      title: 'the shelf inspection',
      paras: [
        'An inspector visits the food bank and finds 48 old tins without a date. If Greta, who runs the store, closes the door until all 48 are checked, nobody gets a parcel this week. So she makes two rules. From today, no tin goes on a shelf without a date: that is checked at the door, every time. And the 48 old ones are divided among the people who look after each shelf, the baby food first.',
        'Two tricks would make the list look good and the shelves no safer. Someone could write "seen, all right" on a tin without looking at it. Or someone could push a tin behind the others. The door rule is the quality gate, the shelf list is the backlog, and the two tricks are what the end of this guide is about.'
      ]
    },
    figures: [
      {
        id: 'gate', viewBox: '0 0 720 250', title: 'What the built-in gate looks at',
        desc: 'On the left a merge request with 60 new lines next to a box with 48 old findings. Arrows lead from the new lines to the four conditions of the Sonar way gate: no new issues, coverage on new code at least 80 percent, duplication on new code at most 3 percent, and all new security hotspots reviewed. The box with old findings has no arrow to the gate.',
        caption: 'All four conditions are about **new code**. The 48 old findings cannot make this gate fail, and they will not disappear because of it either.',
        svg: `${B(12, 30, 200, 70, 'f-blue', ['new code', 'd-bold'], ['60 lines in this change', S])}${B(12, 140, 200, 70, 'f-grey', ['old code', 'd-bold'], ['48 open findings', S])}
          ${[['new issues', 'more than 0 fails'], ['coverage on new code', 'less than 80% fails'], ['duplication on new code', 'more than 3% fails'], ['new hotspots reviewed', 'less than 100% fails']].map(([a, b], i) => `${B(300, 14 + i * 54, 408, 44, 'f-green', [`${a}: ${b}`, R])}${A(`M212 65 C250 65 250 ${36 + i * 54} 296 ${36 + i * 54}`)}`).join('')}
          ${T(112, 232, 'no arrow: not part of the gate', 'd-warn d-small d-mid')}${T(504, 240, 'coverage and duplication are skipped under 20 lines', 'd-dim d-small d-mid')}`
      },
      {
        id: 'seen', viewBox: '0 0 720 324', title: 'Nine problems in 40 lines, and what the rules reported',
        desc: 'A list of nine problems in the food bank sample. Reported: messages accepted from any origin, message sent to any origin, slow regular expression, CORS open to everyone, password in the code, server version shown. Not reported: a parcel code made with Math.random, HTML inserted without checking, a redirect to an address from the URL.',
        caption: 'Six of nine were reported. The three silent ones are **not smaller**. A clean scan means "the rules found nothing", not "there is nothing".',
        svg: `${[['message accepted from any origin', 1], ['message sent to any origin', 1], ['regular expression that can hang the page', 1], ['CORS open to every site', 1], ['password written in the code', 1], ['server tells its name (x-powered-by)', 1], ['parcel code made with Math.random()', 0], ['HTML from a volunteer inserted as it is', 0], ['redirect to an address from the URL', 0]].map(([t, on], i) => `<rect class="${on ? 'f-blue' : 'f-red'}" x="12" y="${12 + i * 33}" width="480" height="27" rx="6"/>${T(26, 30 + i * 33, t, R)}${T(510, 30 + i * 33, on ? 'reported' : 'silent', (on ? 'd-accent' : 'd-bad d-bold') + ' d-small')}`).join('')}
          ${T(360, 318, 'eslint-plugin-sonarjs 4.2.3, sixteen security rules', 'd-dim d-small d-mid')}`
      },
      {
        id: 'regex', viewBox: '0 0 720 232', title: 'The slow regular expression, measured',
        desc: 'Time to test a name of many letters followed by a digit. Old expression: 24 letters 102 milliseconds, 26 letters 411, 28 letters 1,658, 30 letters 7,541. New expression: under 0.2 milliseconds for all of them. The bars are to scale.',
        caption: 'Two more letters make it about **four times slower**. Thirty letters and one digit in the name field kept the engine busy for seven and a half seconds.',
        svg: `${T(14, 24, 'letters', 'd-bold d-small')}${T(90, 24, 'old expression', 'd-bold d-small')}${T(560, 24, 'new expression', 'd-bold d-small')}
          ${[[24, 102], [26, 411], [28, 1658], [30, 7541]].map(([n, ms], i) => `${T(24, 58 + i * 42, n, 'd-mono')}<rect class="f-red" x="90" y="${40 + i * 42}" width="${Math.max(3, ms * 0.044)}" height="26" rx="4"/>${T(98 + Math.max(3, ms * 0.044), 58 + i * 42, ms.toLocaleString('en-GB') + ' ms', R)}<rect class="f-green" x="560" y="${40 + i * 42}" width="3" height="26" rx="1"/>${T(572, 58 + i * 42, 'under 0.2 ms', R)}`).join('')}
          ${T(360, 222, 'middle of five runs in Node 24.24.0; your numbers will differ, the pattern will not', 'd-dim d-small d-mid')}`
      },
      {
        id: 'owners', viewBox: '0 0 720 250', title: 'The 48 old findings, by squad',
        desc: 'Bars to scale from the sample backlog. Donations: 14 open, 9 late. Platform: 12 open, 7 late. Booking: 9 open, 5 late. Nobody: 8 open, 5 late. Volunteers: 5 open, 2 late.',
        caption: '"48 findings" is nobody\'s problem. "9 late ones in donations" is a plan for one team, and **NOBODY** is the row to discuss first.',
        svg: `${T(14, 22, 'owner', 'd-bold d-small')}${T(170, 22, 'open findings, late ones in red', 'd-bold d-small')}
          ${[['donations', 14, 9], ['platform', 12, 7], ['booking', 9, 5], ['NOBODY', 8, 5], ['volunteers', 5, 2]].map(([n, o, l], i) => `${T(14, 54 + i * 38, n, n === 'NOBODY' ? 'd-bad d-bold d-small' : R)}<rect class="f-blue" x="170" y="${36 + i * 38}" width="${o * 30}" height="26" rx="4"/><rect class="f-red" x="170" y="${36 + i * 38}" width="${l * 30}" height="26" rx="4"/>${T(180 + o * 30, 54 + i * 38, `${o} open, ${l} late`, R)}`).join('')}
          ${T(360, 238, 'late: older than the team\'s own promise for that severity', 'd-dim d-small d-mid')}`
      },
      {
        id: 'status', viewBox: '0 0 720 262', title: 'Four ways out of the list, and what each one leaves behind',
        desc: 'An open finding can leave the gate in four ways. Fixed: the code changed and the next analysis closes it. Accepted: a person with permission decided to live with it; it is counted separately. False positive: a person with permission says the tool is wrong. NOSONAR: a comment in the code; no status, no name, no list. The first is green, the next two yellow, the last red.',
        caption: 'The gate treats all four the same: the finding no longer counts. Only the **trace they leave** is different, so look at that.',
        svg: `${B(12, 96, 140, 60, 'f-orange', ['open finding', 'd-bold d-small'], ['counts in the gate', S])}
          ${[['fixed', 'the code changed; the next analysis closes it', 'f-green'], ['accepted', 'who, when, comment; counted on its own', 'f-yellow'], ['false positive', 'who, when, comment', 'f-yellow'], ['// NOSONAR', 'only a comment in the code', 'f-red']].map(([a, b, c], i) => `${A(`M152 126 C190 126 190 ${36 + i * 58} 226 ${36 + i * 58}`)}${B(230, 14 + i * 58, 150, 44, c, [a, i === 3 ? 'd-mono d-small d-bold' : 'd-small d-bold'])}${T(396, 41 + i * 58, b, R)}`).join('')}
          ${T(360, 254, 'after each of them the gate is green', 'd-warn d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 170', title: 'The life of one finding',
      desc: 'Seven frames, each with the change, the finding, the gate and the merge request. 1: a change adds a listener that trusts every sender. 2: the scanner sends the analysis and the server finds one new issue. 3: the gate fails, but the pipeline did not wait, so the merge is possible. 4: with waiting switched on, the job fails and the merge is blocked. 5: someone accepts the issue without a fix and the gate passes. 6: the reviewer reopens it. 7: the origin check is added, the issue is closed by the next analysis and the merge is allowed.',
      svg: `<g class="step-frame" data-caption="Step 1: the donations squad shows a partner's total on its page. The new listener writes event.data.total into the page and never asks who sent the message. Any window that can reach this page can send one.">${fr(['f-blue', 'addEventListener', '\'message\'', M], ['f-grey', 'none yet', 'not analysed'], ['f-grey', 'no answer', 'not analysed'], ['f-grey', 'open', 'waiting'], 'a small change, 12 new lines')}</g>
        <g class="step-frame" data-caption="Step 2: the pipeline runs the scanner. The server compares the result with the target branch and finds one new issue: rule S2819, verify the origin of the received message. Its impact is on security, with severity high.">${fr(['f-blue', 'addEventListener', '\'message\'', M], ['f-orange', 'S2819, high', 'open, new'], ['f-grey', 'computing', 'on the server'], ['f-grey', 'open', 'waiting'], 'the scanner sends the data, the server decides')}</g>
        <g class="step-frame" data-caption="Step 3: one new issue is more than zero, so the gate fails. But the scanner had already finished with success after it sent the data. The pipeline is green, and the merge button works. This is the most common hole.">${fr(['f-blue', 'addEventListener', '\'message\'', M], ['f-orange', 'S2819, high', 'open, new'], ['f-red', 'FAILED', '1 new issue'], ['f-red', 'can be merged', 'pipeline is green'], 'a failed gate that nobody waits for', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: with sonar.qualitygate.wait set to true, the scanner waits for the server's answer and ends with an error if the gate failed. The job is red. The project requires a successful pipeline, so the merge is blocked.">${fr(['f-blue', 'addEventListener', '\'message\'', M], ['f-orange', 'S2819, high', 'open, new'], ['f-red', 'FAILED', '1 new issue'], ['f-orange', 'blocked', 'pipeline is red'], 'now the gate has a door behind it')}</g>
        <g class="step-frame" data-caption="Step 5: it is Friday. Someone with the permission sets the issue to Accepted, with the comment: later. The gate counts only issues that are still open, so it passes. The listener has not changed at all.">${fr(['f-blue', 'addEventListener', 'still trusts everyone'], ['f-yellow', 'accepted', 'comment: later'], ['f-green', 'PASSED', '0 open new issues'], ['f-red', 'can be merged', 'the hole is still there'], 'green, and no safer than before', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the reviewer looks at the list of new accepted issues, which SonarQube counts separately. Later is not a reason. The issue is opened again, and the gate fails again.">${fr(['f-blue', 'addEventListener', 'still trusts everyone'], ['f-orange', 'S2819, high', 'reopened'], ['f-red', 'FAILED', '1 new issue'], ['f-orange', 'blocked', 'pipeline is red'], 'accepting is a decision, so somebody reviews it')}</g>
        <g class="step-frame" data-caption="Step 7: the squad adds one line that returns when event.origin is not the partner's origin. The next analysis no longer finds the problem and closes the issue by itself. The gate passes for the right reason.">${fr(['f-green', 'event.origin !==', 'PARTNER: return', M], ['f-green', 'fixed', 'closed by the analysis'], ['f-green', 'PASSED', '0 open new issues'], ['f-green', 'can be merged', 'pipeline is green'], 'the best way to close a finding is to change the code', 'd-good')}</g>`
    }],
    bigPicture: [
      'A list of findings does not make anything safer. What makes a product safer is a small number of decisions, made on time by the people who own the code. The tool supplies the list, and you have to supply the decisions.',
      { figure: 'gate' },
      'Two different jobs are hidden in the question. The first is to **stop the growth**: a gate on new code, which really blocks. The second is to **shrink the pile**: owners, dates, and an honest look at which findings can hurt someone. Mixing them is the usual mistake. A gate on all code makes every small fix pay for ten years of history, and the team switches it off.'
    ],
    stepsIntro: ['The Hillfoot Community Food Bank runs `foodbank.example`. Families book a parcel, donors give money, and volunteers see their rota. Three squads own the booking, donations and volunteers pages, and a platform squad owns the server. Yusuf leads the technical work, and Greta runs the store. The code samples were checked with Sonar\'s own JavaScript rules, `eslint-plugin-sonarjs` 4.2.3, in Node 24.24.0. **No SonarQube server was run.** What is said about gates, statuses and versions was read in the source code of SonarQube and SonarJS on GitHub in December 2026.'],
    steps: [
      {
        title: 'put the gate on new code, and know its four conditions',
        body: [
          'SonarQube comes with a gate called "Sonar way", and every project uses it unless you choose another. In the source code it has four conditions, all about new code: no new issues, at least 80% coverage, at most 3% duplicated lines, and all new security hotspots reviewed.',
          'The first condition is stricter than many people think. It counts new issues of **every** kind, also a badly named variable. If that is too much for the beginning, copy the gate and count only issues that affect security and reliability. Do not weaken it to "fewer than ten". A gate that allows some new problems has to be discussed at every merge.',
          'Small changes have a special rule. If fewer than 20 new lines need coverage, the coverage condition is ignored, and the same goes for duplication under 20 new lines. So a two-line fix does not fail because of missing tests. New issues count at any size.'
        ]
      },
      {
        title: 'make the gate really block',
        body: [
          { stepper: 'life' },
          'The scanner sends its data, and the server computes the gate a little later. By default the scanner does not wait, so the job is green whatever the gate says. `sonar.qualitygate.wait=true` changes that: the scanner asks every 5 seconds, for 300 seconds at most, and ends with an error when the gate failed.',
          'A red job still needs a consequence. In GitLab, switch on **Pipelines must succeed** for the project, and make sure that the job does not carry `allow_failure: true`. Then test the whole chain once: open a merge request with an obvious problem, and see that you cannot merge it. Many teams have never seen their gate say no.',
          { callout: { kind: 'version', paras: ['Comparing a merge request with its target branch is a feature of the paid SonarQube editions. The free Community Build analyses one branch. There, the gate can only tell you after the merge, so run Sonar\'s ESLint rules in the merge request to get at least part of the answer in time.'] } }
        ]
      },
      {
        title: 'learn the new words: hotspots are going away',
        body: [
          'Many articles, and many interview answers, build on two categories. A **vulnerability** is a problem to fix, and a **security hotspot** is a place that a person should review. SonarQube has changed this. Since version 2026.4 its programming interface calls hotspots deprecated, "replaced by security issues and vulnerabilities". The JavaScript rules that used to create hotspots now have the type vulnerability and carry the tag `former-hotspot`.',
          'This has a practical effect when you update the server. Findings that waited quietly in a separate list become ordinary issues, and new ones count in the first condition of the gate. For the old decisions there is a migration that an administrator starts: a hotspot that was marked safe becomes an accepted issue, and one that was marked acknowledged becomes a confirmed, open issue. Look at the numbers before and after the update, and warn the squads, because a jump in the chart is not a wave of new bugs.',
          'The idea behind hotspots stays useful whatever they are called: some findings are **questions**. "CORS is open here. Is that intended?" has a different answer for a public price list than for a list of families.'
        ]
      },
      {
        title: 'judge a finding by reach, not by its colour',
        body: [
          'Ask three questions about each finding. Can somebody outside the team get data to this line? What is the worst that happens then? What already stands in the way? Write the answers next to the finding. Three sentences are enough, and they are worth more than the severity in the tool.',
          { figure: 'regex' },
          'Take the slow regular expression in the name field. The tool says it "can lead to denial of service", which sounds like theory. It took one minute to measure it: 30 letters and one digit kept the test busy for 7.5 seconds. In a browser, a visitor can only freeze their own tab. The same expression on the server would stop **everybody**, because one thread serves all requests. Same finding, two very different answers.',
          { table: { title: 'Three findings, judged', head: ['Finding', 'Reach', 'Decision'], rows: [
            ['message accepted from any origin', 'any site that opens or embeds the page can change the total', 'fix now, one line'],
            ['slow expression, also used on the server', 'anyone who can send a form', 'fix now, limit the length as well'],
            ['`x-powered-by` header', 'everyone sees it, it only helps with guessing', 'fix with the next change, one line']
          ], note: 'The cheapest fix is often shorter than the discussion about accepting the risk.' } }
        ]
      },
      {
        title: 'know what the scanner does not see',
        body: [
          { figure: 'seen' },
          'The sample has nine problems, and the rules reported six. The most surprising silent one is the code that proves a family may collect a parcel. It is made with `Math.random()`, which can be predicted. There is a rule for that. But the rule tries to avoid noise, so it looks for security words in the names nearby. The function was called `parcelCode`, and nothing was reported. Renamed to `parcelToken`, the same line was a finding.',
          'The other two need knowledge that these rules do not have. Whether the rota note is dangerous depends on who can write it. Whether the redirect is dangerous depends on where the value comes from. Paid editions of SonarQube follow data from one file to another and find more of these, but no tool knows that a parcel code is as good as a key.',
          'So a gate is one layer. Next to it you need a check of your dependencies, a search for secrets, a content security policy that limits the damage, and people who read a change and ask "who can call this?".'
        ]
      },
      {
        title: 'give every old finding an owner and a date',
        body: [
          { figure: 'owners' },
          'Take the open security issues from SonarQube, match each file with the code owners file, and count per squad. That is what the last walk does, in 35 lines. The list becomes useful at once, because each row has somebody who can act. Files that nobody owns get their own row. An old folder without an owner is the best place for an old hole.',
          'Agree on times for each severity, for example two days for a blocker, two weeks for high, two months for medium. These numbers are a promise between you and the squads and not something from the tool. Then plan the work like any other work: a fixed part of each sprint, the late and reachable ones first, and one kind of problem at a time. Fixing all message listeners in one change is quicker and safer than fixing the ten "worst" findings of ten different kinds.',
          'Whenever a kind is finished, make sure that it cannot come back: a lint rule in the editor, a shared helper for messages, or a wrapper that sets the origin.'
        ]
      },
      {
        title: 'watch the other exits',
        body: [
          { figure: 'status' },
          'The gate counts only issues that are still open. So there are four ways to make it green, and only one of them changes the code. Setting an issue to accepted or false positive is a normal part of the work. It needs a permission in SonarQube, it keeps the name and the comment, and accepted issues are counted on their own. Give the permission to a few people in each squad, ask for a reason that a stranger would understand, and read the new ones once a week.',
          'The comment `// NOSONAR` is different. It hides every rule on that line, it has no status, and it appears in no list. SonarQube has a rule that reports it, S1291, but that rule is in no default profile for JavaScript, so you have to switch it on. Then each use of the comment is itself a new issue that somebody has to accept, with a name and a reason.',
          'An acceptance should also end. "The partner cannot send an origin before their new version in March" is a good reason, until March. Put the date into the comment and search for passed dates every month.'
        ]
      }
    ],
    stepsAfter: ['If a team asks where to begin on Monday, the order is this. Make the gate block, on new code only. Test that it says no. Give every folder an owner. Close the late findings that an outsider can reach. Then look at how the last twenty findings left the list.'],
    staffIntro: 'A staff-level answer adds four points: how to introduce the gate, what not to measure, one rule book for all squads, and what to do with a leaked secret.',
    staffPoints: [
      { title: 'Introduce it in steps that you announce', body: [
        'Start with two weeks in which the gate is visible and does not block. Use the time to remove noise: generated files, copied libraries, test data. Every false alarm that you remove now is an argument that nobody can use later.',
        'Then switch on blocking on a date that everybody knows, with one person who answers questions quickly in the first days. A gate that blocks a team for half a day because of a wrong rule loses more trust than ten good findings can win back.'
      ] },
      { title: 'Do not make the number of findings a target', body: [
        'If squads are compared by their count, the count goes down. Findings are accepted, rules are switched off, and code is moved to folders that are not analysed.',
        { callout: { kind: 'staff', paras: ['Measure things that are hard to fake: how old the oldest reachable finding is, how many findings of a kind came back after it was "finished", and how many left the list without a code change. Share the numbers with the squads before you share them with their managers.'] } }
      ] },
      { title: 'One rule book, local decisions', body: [
        'Keep the gate and the set of rules in one place for all squads, with a named owner. Otherwise each project slowly gets its own idea of "strict". Let the squads decide about their own findings, because they know the code and its users.',
        'Changes to the rule book go through review like code. When a rule is switched off, the reason is written down, and the squads learn about it from you and not from a chart.'
      ] },
      { title: 'A leaked secret is an incident, not a finding', body: [
        'Deleting the password from the file does not help: it is still in the history of the repository, and perhaps in someone\'s copy. First make the old value useless, by changing it where it is used. Then remove it from the code. Then look in the logs for uses that you cannot explain.',
        'Because the cost is so different, stop secrets earlier than everything else: a check before the commit, and push protection on the server.'
      ] }
    ],
    walks: [
      { label: 'the sample before, with Sonar\'s rules run on it', lang: 'js',
        code: `// src/booking/parcel-code.js
// the code proves that a family may collect a parcel
export function parcelCode() {
  return 'P-' + Math.random().toString(36).slice(2, 8);
}

export function isName(text) {
  return /^([a-z]+\\s?)+$/i.test(text);
}

// src/donations/widget.js
window.addEventListener('message', event => {
  document.querySelector('#total').textContent = event.data.total;
});

export function tellPartner(frame, total) {
  frame.contentWindow.postMessage({ total }, '*');
}

// src/volunteers/rota.jsx
export const Rota = ({ note }) => <p dangerouslySetInnerHTML={{ __html: note }} />;

// server/api.js
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: '*' }));
const dbPassword = 'spring-lentils-42';
app.get('/slots', (req, res) => res.redirect(req.query.next));
export { app, dbPassword };

// npx eslint .      (16 security rules of eslint-plugin-sonarjs 4.2.3, with type information)
// server/api.js                5:7   sonarjs/x-powered-by            discloses version information by default
//                              6:1   sonarjs/cors                    Make sure that enabling CORS is safe here
//                              7:20  sonarjs/no-hardcoded-passwords  Review this potentially hard-coded password
// src/booking/parcel-code.js   8:10  sonarjs/slow-regex              vulnerable to exponential backtracking
// src/donations/widget.js      2:1   sonarjs/post-message            Verify the origin of the received message
//                              7:3   sonarjs/post-message            Specify a target origin for this message
// 6 problems`,
        notes: [
          'The messages are shortened, the lines and rules are as reported. The two findings about messages appear only when the linter has type information, because the rule must know that `frame.contentWindow` is a window.',
          'Three lines are silent: the random code, the inserted HTML and the redirect. Renaming `parcelCode` to `parcelToken` made the first one appear. The code was not worse, only the name was more honest.'
        ] },
      { label: 'the sample after: nine fixes, most of them one line', lang: 'js',
        code: `// src/booking/parcel-code.js
export function parcelCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));        // 64 random bits
  return 'P-' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function isName(text) {
  return text.length <= 80 && /^[a-z]+(\\s[a-z]+)*\\s?$/i.test(text);  // a space must separate words
}

// src/donations/widget.js
const PARTNER = 'https://partner.example';

window.addEventListener('message', event => {
  if (event.origin !== PARTNER) return;
  document.querySelector('#total').textContent = event.data.total;
});

export function tellPartner(frame, total) {
  frame.contentWindow.postMessage({ total }, PARTNER);
}

// src/volunteers/rota.jsx
export const Rota = ({ note }) => <p>{note}</p>;          // React escapes text

// server/api.js
import express from 'express';
import cors from 'cors';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: 'https://foodbank.example' }));
const dbPassword = process.env.DB_PASSWORD;               // and change the old one
const PAGES = new Set(['/slots', '/thanks']);
app.get('/slots', (req, res) => res.redirect(PAGES.has(req.query.next) ? req.query.next : '/slots'));
export { app, dbPassword };

// npx eslint .   0 problems`,
        notes: [
          'The new expression accepts exactly the same names. Both were compared on 20,000 random short texts, with no difference. The old one could divide a word in many ways, and tried all of them before it said no. In the new one, a space has to stand between two words, so there is only one way.',
          'Two fixes need more than the code. The old database password must be changed, because it is in the history. And the partner has to know that messages are now sent to one origin only.',
          'The sample accepts only the letters a to z as a name, which is wrong for real people. It is kept simple here to show the timing. In a real form, ask for "not empty and not longer than 80 characters".'
        ] },
      { label: 'the pipeline: wait for the gate, and block', lang: 'yaml',
        code: `# .gitlab-ci.yml
quality:
  stage: test
  image: sonarsource/sonar-scanner-cli:latest     # pin a version in real use
  variables:
    GIT_DEPTH: "0"                                # the full history, to know which lines are new
  needs: [unit]                                   # brings coverage/lcov.info
  script:
    - sonar-scanner
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  # no allow_failure here, and "Pipelines must succeed" is on in the project settings

unit:
  stage: test
  image: node:24
  script:
    - npm ci
    - npx vitest run --coverage
  artifacts:
    paths: [coverage/]

# sonar-project.properties
#   sonar.projectKey=foodbank
#   sonar.sources=src,server
#   sonar.tests=test
#   sonar.exclusions=src/generated/**
#   sonar.javascript.lcov.reportPaths=coverage/lcov.info
#   sonar.qualitygate.wait=true
#   sonar.qualitygate.timeout=300`,
        notes: [
          'The two important lines are at the end: wait for the answer, for at most 300 seconds. A gate that does not answer in time also ends the job with an error, which is the safe direction.',
          'The scanner needs the full history to know which lines are new. With GitLab\'s short default history, it cannot say for every line when it changed.',
          'The address of the server and the token come from protected variables of the project. The file was checked against GitLab\'s schema. It was not run.'
        ] },
      { label: 'by-owner.mjs: from one long list to one row for each squad', lang: 'js',
        code: `// by-owner.mjs: open security findings for each squad.  node by-owner.mjs issues.json CODEOWNERS 2027-02-01
import { readFileSync } from 'node:fs';

const [issuesFile, ownersFile, today] = process.argv.slice(2);
const DAYS = { BLOCKER: 2, HIGH: 14, MEDIUM: 60, LOW: Infinity };        // the team's own promise, not Sonar's

// only the two forms used in this file: "*" and "/folder/". The last matching line wins.
const lines = readFileSync(ownersFile, 'utf8').split('\\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const ownerOf = path => {
  const hit = lines.map(l => l.split(/\\s+/)).findLast(([p]) => p === '*' || ('/' + path).startsWith(p));
  return hit?.[1] ?? 'NOBODY';
};

const squads = new Map();
for (const issue of JSON.parse(readFileSync(issuesFile, 'utf8')).issues) {
  if (!['OPEN', 'CONFIRMED'].includes(issue.issueStatus)) continue;
  const severity = issue.impacts.find(i => i.softwareQuality === 'SECURITY')?.severity;
  if (!severity) continue;
  const owner = ownerOf(issue.component.split(':').at(-1));
  const age = (new Date(today) - new Date(issue.creationDate)) / 86_400_000;
  const row = squads.get(owner) ?? { open: 0, late: 0, oldest: 0 };
  row.open++; row.oldest = Math.max(row.oldest, Math.floor(age));
  if (age > DAYS[severity]) row.late++;
  squads.set(owner, row);
}
console.log('open  late  oldest  owner');
for (const [owner, r] of [...squads].sort((a, b) => b[1].late - a[1].late))
  console.log(\`\${String(r.open).padStart(4)}  \${String(r.late).padStart(4)}  \${String(r.oldest).padStart(4)} d  \${owner}\`);

// CODEOWNERS:  *  @foodbank/platform     /src/booking/  @foodbank/booking     /src/donations/  @foodbank/donations
//              /src/volunteers/  @foodbank/volunteers     /scripts/legacy/      (a line without an owner)
//
// open  late  oldest  owner
//   14     9   207 d  @foodbank/donations
//   12     7   203 d  @foodbank/platform
//    9     5   185 d  @foodbank/booking
//    8     5   188 d  NOBODY
//    5     2   155 d  @foodbank/volunteers`,
        notes: [
          'The field names are those of SonarQube\'s issue search: `issueStatus`, `impacts`, `component`, `creationDate`. The answer comes in pages, so collect all pages before you count. The 48 findings here are made-up sample data.',
          'A code owners file can say more than this small reader understands: patterns for file types, sections, several owners. Use a library when your file does.',
          'Unknown severities are never late in this script, because a comparison with `undefined` is false. If your server uses other names, add them to the table first.'
        ] }
    ],
    demos: [
      {
        title: 'Will this change pass the gate?',
        intro: 'The four conditions of the built-in gate, with the rule for small changes, as they stand in the source code. Describe a merge request and see the answer.',
        markup: `<div class="demo-controls"><label>New lines that need coverage <input type="number" class="qg-lines" min="0" max="500" value="40"></label><label>Coverage of them, % <input type="number" class="qg-cov" min="0" max="100" value="92"></label><label>Duplicated new lines, % <input type="number" class="qg-dup" min="0" max="100" value="0"></label><label>New findings <input type="number" class="qg-new" min="0" max="50" value="1"></label><label>of these set to accepted <input type="number" class="qg-acc" min="0" max="50" value="0"></label><label>Old findings in the project <input type="number" class="qg-old" min="0" max="999" value="48"></label><label><input type="checkbox" class="qg-wait"> the scanner waits for the gate</label></div>
          <ul class="qg-list"></ul><p>Gate: <strong class="qg-out"></strong>. Merge: <strong class="qg-merge"></strong></p><p class="demo-readout qg-read" aria-live="polite"></p>`,
        css: '.qg-list{padding-left:1.1em}.qg-list .is-bad{color:#f87171}.qg-list .is-good{color:#4ade80}:root[data-theme="light"] .qg-list .is-bad{color:#b91c1c}:root[data-theme="light"] .qg-list .is-good{color:#15803d}.demo-controls input[type="number"]{width:5.5em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const num = s => Math.max(0, Number($(s).value) || 0);
          function run() {
            const lines = num('.qg-lines'), cov = num('.qg-cov'), dup = num('.qg-dup'), open = Math.max(0, num('.qg-new') - num('.qg-acc')), old = num('.qg-old');
            const accepted = Math.min(num('.qg-acc'), num('.qg-new')), small = lines < 20;
            const rows = [
              [open === 0, `open new findings: ${open}, 0 allowed`],
              [cov >= 80 || small, small ? `coverage ${cov}%: ignored, fewer than 20 lines` : `coverage ${cov}%, at least 80% needed`],
              [dup <= 3 || small, small ? `duplication ${dup}%: ignored, fewer than 20 lines` : `duplication ${dup}%, at most 3% allowed`],
              [true, 'new hotspots: none']
            ];
            G.put($('.qg-list'), rows.map(([good, text]) => G.el('li', { class: good ? 'is-good' : 'is-bad' }, (good ? 'ok: ' : 'fails: ') + text)));
            const pass = rows.every(r => r[0]), wait = $('.qg-wait').checked;
            G.put($('.qg-out'), pass ? 'PASSED' : 'FAILED');
            G.put($('.qg-merge'), pass || !wait ? 'possible' : 'blocked');
            G.put($('.qg-read'), !pass && !wait ? 'The gate failed and nothing happens, because the pipeline did not wait for the answer.'
              : !pass ? 'The gate failed, the job is red, and the merge is blocked.'
              : accepted ? `Passed, but ${accepted} finding${accepted > 1 ? 's were' : ' was'} accepted and not fixed. The code is no safer. Somebody should read the reason.`
              : `Passed. The ${old} old findings play no part in this answer.`);
          }
          for (const s of ['.qg-lines', '.qg-cov', '.qg-dup', '.qg-new', '.qg-acc', '.qg-old']) $(s).addEventListener('input', run);
          $('.qg-wait').addEventListener('change', run);
          run();
        },
        read: 'The demo uses the same number for the two small-change rules, which in SonarQube are two counts: lines to cover for coverage, and all new lines for duplication. Change the old findings to any number: the gate does not move.'
      },
      {
        title: 'Why two more letters hurt so much',
        intro: 'Count how often each expression comes to the end of a word group and asks "is this the end of the text?". The text is a row of letters and then one digit, so the answer is always no.',
        markup: `<div class="demo-controls"><label>Letters before the digit <input type="range" class="rx-n" min="1" max="20" value="6"><output class="rx-no"></output></label></div>
          <div class="demo-stage"><p><code>^([a-z]+\\s?)+$</code> asks <strong class="rx-old"></strong> times</p><p><code>^[a-z]+(\\s[a-z]+)*\\s?$</code> asks <strong class="rx-new"></strong> times</p><p>Some ways to cut the letters: <span class="rx-ways"></span></p></div><p class="demo-readout rx-read" aria-live="polite"></p>`,
        css: '.rx-ways{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem;overflow-wrap:anywhere}.demo-controls output{margin-left:.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const n = Number($('.rx-n').value), ways = [];
            let asked = 0;
            // the group takes as many letters as it can, asks for the end, then tries another group behind it
            const group = (at, cut) => {
              for (let len = n - at; len >= 1; len--) {
                const now = cut === null ? null : cut.concat('a'.repeat(len));
                if (at + len < n) group(at + len, now);
                asked++;
                if (now && at + len === n && ways.length < 5) ways.push(now.join('|'));
              }
            };
            group(0, []);
            G.put($('.rx-no'), ' ' + n);
            G.put($('.rx-old'), asked.toLocaleString('en-GB'));
            G.put($('.rx-new'), n.toLocaleString('en-GB'));
            G.put($('.rx-ways'), ways.join('   ') + (Math.pow(2, n - 1) > 5 ? '   and more' : ''));
            G.put($('.rx-read'), `${n} letters can be cut into groups in ${Math.pow(2, n - 1).toLocaleString('en-GB')} ways, and the first expression tries all of them. One more letter doubles the work.`);
          }
          $('.rx-n').addEventListener('input', run);
          run();
        },
        read: 'The first count doubles with every letter: 63 for 6 letters, more than a million for 20. The second grows by one. The demo counts questions and not time, and it stops at 20 letters so that your own tab does not freeze.'
      }
    ],
    mistakes: [
      { wrong: 'To enforce quality, set the gate on all code: zero findings.', right: 'Then every change is blocked by history, and the gate is switched off within a week. Gate new code, and plan the old findings.' },
      { wrong: 'The gate is configured, so bad code cannot be merged.', right: 'Only if the scanner waits for the answer and the merge depends on the pipeline. Try it with a bad change.' },
      { wrong: 'Hotspots need a review, vulnerabilities need a fix.', right: 'That was the old model. Since SonarQube 2026.4 hotspots are deprecated, and the rules create ordinary security issues.' },
      { wrong: 'Severity decides the order.', right: 'Reach decides. A medium finding that any visitor can use comes before a high one in a tool that only the team can start.' },
      { wrong: 'The scan is clean, so the code is secure.', right: 'Three of nine problems in the sample were silent, and one of them only because of the name of a function.' },
      { wrong: '`// NOSONAR` is fine if the comment explains why.', right: 'It hides all rules on the line and appears in no list. Use a status with a name and a reason, and report the comment itself.' },
      { wrong: 'We removed the password from the file, so it is closed.', right: 'It is still in the history. Change the password first, then clean the code, then read the logs.' }
    ],
    say: [
      'I would split the question in two. To stop new problems, I use a gate on new code. The built-in one checks four things on the change only: no new issues, 80 percent coverage, at most 3 percent duplication, and reviewed hotspots. The old findings are not part of it, so a two-line fix is never blocked by history.',
      'A failed gate does nothing by itself. I set sonar.qualitygate.wait, so the scanner job fails, I require a successful pipeline for the merge, and I test it once with a bad change. Before I start blocking, I run it for two weeks in the open and remove the noise.',
      'For the 48 old findings I match each file with the code owners and make one row for each squad, with the number that is late. Files without an owner come first. Inside a squad, reach decides the order: can an outsider get data to this line, and what happens then? We fix one kind at a time and make sure that it cannot come back.',
      'And I watch how findings leave the list. Accepted and false positive are fine when a named person gave a reason. A NOSONAR comment is reported as an issue of its own. I also say clearly that a green gate is not a proof: static rules miss things, so we still need dependency checks, secret scanning and people who read the code.'
    ],
    follow: [
      ['A squad says the gate blocks an urgent fix. What do you do?', 'I let the fix out, through a way that leaves a trace: a named person merges over the red pipeline, and a ticket with a date is opened. If that happens more than once a month, the gate is wrong or the changes are too large. An emergency exit that nobody can use only leads to a gate that is switched off.'],
      ['Would you use one SonarQube project for all squads or one for each?', 'For separate repositories, one project each, so that the gate and the numbers belong to a squad. In a monorepo I would start with one project and split the report by owner, as in the walk. Many small projects give clearer ownership, but someone has to keep their settings equal.'],
      ['How do you handle a wave of findings after an update of the rules?', 'I compare before and after on the same commit, so that everyone sees that the rules changed and the code did not. New rules start as information for a few weeks. Findings that are only noise get the rule switched off, with a written reason. The real ones go into the backlog like the old ones.'],
      ['What does SonarQube not replace?', 'It reads our code. It does not know about a published hole in a package, about a wrong setting in the cloud, or about a missing permission check. For those I need dependency scanning, checks of the running system, and tests that log in as the wrong user. All of them cost time, so I would add them one after the other.'],
      ['How do you convince squads that security findings are worth their time?', 'With one finding that I can show. Freezing the page with thirty letters takes ten seconds in a meeting, and nobody argues about the severity afterwards. Then I keep the promise small: the late and reachable ones, a fixed part of each sprint, and no ranking of squads.']
    ],
    quiz: [
      ['The project has 48 old findings. A change adds none. Does the built-in gate pass?', 'Yes, if coverage and duplication of the new code are fine. All its conditions are about new code.'],
      ['The gate says FAILED, but the merge is possible. What is missing?', 'The scanner did not wait for the gate, or the project does not require a successful pipeline, or the job has `allow_failure`.'],
      ['A fix has 6 lines that need coverage, and no test. Does the coverage condition fail?', 'No. Below 20 lines to cover, the condition is ignored.'],
      ['What happens to the gate when a new issue is set to accepted?', 'It no longer counts, so the gate can pass. The issue is counted separately as accepted.'],
      ['Why was the predictable parcel code not reported?', 'The rule looks for security words in the names around `Math.random()`. `parcelCode` has none, `parcelToken` has one.'],
      ['Why is the slow expression worse on the server than in the browser?', 'In the browser a visitor blocks only their own tab. On the server one request blocks the thread that serves everybody.'],
      ['A password was committed last year and removed yesterday. What is the first step?', 'Change the password. The old one can still be read in the history.']
    ],
    takeaways: [
      'Gate new code, and plan the old findings: they are two different jobs.',
      'A gate blocks only if the scanner waits and the merge depends on the pipeline.',
      'Since SonarQube 2026.4 hotspots are deprecated, and their rules create ordinary security issues.',
      'Judge a finding by reach and damage, and write the answer next to it.',
      'Every finding needs an owner, and a folder without an owner comes first.',
      'Fix one kind of problem at a time and close the way back.',
      'Accepted, false positive and `NOSONAR` make the gate green without changing the code, so review them.',
      'A clean scan means that the rules found nothing, not that there is nothing.'
    ],
    related: ['gitlab-ci-mfe-pipeline', 'vitest-sonarqube-coverage', 'supply-chain-third-party-sri', 'xss', 'trusted-types-dom-sinks'],
    staff: [
      'Announce the date on which the gate starts to block, and use the weeks before to remove false alarms.',
      'Measure the age of the oldest reachable finding, not the number of findings.',
      'Keep the rules in one place with an owner, and leave the decisions about findings to the squads.',
      'Treat a leaked secret as an incident: change it first, then clean up.'
    ],
    sources: [
      ['SonarQube source: the built-in gate Sonar way', 'https://github.com/SonarSource/sonarqube/blob/master/server/sonar-server-common/src/main/java/org/sonar/server/qualitygate/builtin/SonarWayQualityGate.java'],
      ['SonarQube source: gate evaluation and small changes', 'https://github.com/SonarSource/sonarqube/blob/master/server/sonar-server-common/src/main/java/org/sonar/server/qualitygate/QualityGateEvaluatorImpl.java'],
      ['SonarQube source: hotspot search, deprecated since 2026.4', 'https://github.com/SonarSource/sonarqube/blob/master/server/sonar-webserver-webapi/src/main/java/org/sonar/server/hotspot/ws/SearchAction.java'],
      ['SonarQube source: scanner, waiting for the gate (10.8)', 'https://github.com/SonarSource/sonarqube/blob/branch-10.8/sonar-scanner-engine/src/main/java/org/sonar/scanner/qualitygate/QualityGateCheck.java'],
      ['SonarJS: rules and eslint-plugin-sonarjs', 'https://github.com/SonarSource/SonarJS'],
      ['GitLab: Auto-merge and "Pipelines must succeed"', 'https://docs.gitlab.com/user/project/merge_requests/auto_merge/'],
      ['GitLab: Code Owners', 'https://docs.gitlab.com/user/project/codeowners/'],
      ['MDN: Window.postMessage, security concerns', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage']
    ],
    portal: {
      good: [
        'Gate new code only (0 new issues, 80% coverage, 3% duplication, hotspots reviewed), set `sonar.qualitygate.wait=true`, and require a green pipeline. Plan old findings by owner, age and reach.',
        'Accepted, false positive and `NOSONAR` all turn the gate green without a fix: review them. Hotspots are deprecated since SonarQube 2026.4. A clean scan is not proof.'
      ],
      code: { lang: 'yaml', tags: ['security', 'sonarqube', 'ci', 'governance'], src: "quality:\n  image: sonarsource/sonar-scanner-cli:latest\n  variables:\n    GIT_DEPTH: \"0\"\n  script:\n    - sonar-scanner -Dsonar.qualitygate.wait=true" }
    }
  });
})();
