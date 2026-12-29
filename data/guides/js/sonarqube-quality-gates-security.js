(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('sonarqube-quality-gates-security', {
    schema: 3,
    id: 'sonarqube-quality-gates-security',
    track: 'js',
    order: 34,
    level: 'Hard',
    title: 'Enforce SonarQube quality gates and close open security findings on squad-owned surfaces',
    concepts: ['security', 'sonarqube', 'ci', 'governance'],
    verified: '2026-12-29',
    goal: 'After this guide you can introduce a rule that stops bad code, without stopping the whole team, and work off old security findings in a sensible order.',
    ask: ['Is it about **new** code or about the old findings?', 'Is a merge really stopped today, or only reported?', 'How many teams share the code, and who is responsible for what?', 'Which findings can a stranger reach from outside?'],
    plain: 'SonarQube shows 48 open security findings. The boss says: "From tomorrow on, nothing red goes live any more." If you simply switch this on, nobody can release anything tomorrow. How do you do it better?',
    start: {
      know: 'You know that a pipeline runs checks before a merge, and what a security hole such as XSS is.',
      need: 'There are two separate tasks: **let nothing new in** (that is a rule) and **clear away the old** (that is a plan). Whoever mixes them fails at both.'
    },
    words: [
      ['SonarQube', 'Reads code and looks for known mistakes, without running it.'], ['Finding', 'A place that it reports.'], ['Quality gate', 'The rule: passed or not passed.'], ['New code', 'Only what this change has touched.'], ['Reach', 'Can somebody from outside get there at all?'], ['Accepted', 'The finding is real, but we live with it.'], ['False positive', 'The tool is wrong.'], ['NOSONAR', 'A comment that switches the tool off for one line.'], ['Code owners', 'A list of who is responsible for which folder.'], ['Secret', 'A password or key in the code.'],
      ['OWASP Top 10', 'A list of the ten most important kinds of security holes in web apps.'],
      ['Duplication', 'The same code in several places.'],
      ['Cognitive complexity', 'A number for how hard a function is to understand.']
    ],
    big: [
      { figure: 'split' },
      { ordered: ['A rule only for new code.', 'Make sure that it really stops.', 'Judge a finding correctly.', 'Work off the old ones.', 'Watch the back doors.', 'Know what the tool does not see.'] }
    ],
    lesson: [
      {
        title: 'A rule for new code',
        body: [
          { word: ['SonarQube', 'It reads the source code and compares it with several hundred patterns: text from outside put into HTML, a password in the code, and so on.'] },
          { word: ['Finding', 'Each match is a finding, with a place and a severity.'] },
          { word: ['Quality gate', 'The gate decides on the basis of conditions. The one supplied with it looks **only at the change**:'] },
          { table: { title: 'The supplied gate', head: ['Condition for new code', 'Limit'], rows: [
            ['new findings', 'none'],
            ['tests cover', 'at least 80 percent'],
            ['copied code', 'at most 3 percent'],
            ['security places looked at', 'all']
          ] } },
          { word: ['New code', 'This is the trick. Somebody who changes two lines in an old file has to make only these two lines right, and not twenty years of history.'] },
          { demo: 0 },
          { think: { q: 'What happens to a rule for the whole code with 48 old findings?', a: 'Every change is red, no matter how good it is. After a few days somebody switches the rule off, and everything is as before.' } }
        ]
      },
      {
        title: 'Does it really stop?',
        body: [
          'A gate in SonarQube alone stops nothing. It is a coloured field on a website. For it to prevent a merge, three things have to come together:',
          { lines: { title: 'The chain', lang: 'text', rows: [
            ['sonar.qualitygate.wait=true', 'The job waits for the result and becomes red itself.'],
            ['no allow_failure', 'Otherwise the pipeline goes on nevertheless.'],
            ['"Pipelines must succeed"', 'The setting in GitLab: no merge with a red pipeline.']
          ] } },
          { stepper: 'chain' },
          'Then **test it**: make a change with a deliberate mistake and look whether the merge button is locked. Surprisingly often it is not.',
          'And before you switch it on: let it run for two weeks **only as a display**. In this time you see which rules are annoying without being useful, and you can take them out.',
          { think: { q: 'Why these two weeks?', a: 'If on the first day a sensible change is stopped because of nonsense, the team is against it from then on. Trust is quickly lost and slowly gained.' } }
        ]
      },
      {
        title: 'Judge a finding',
        body: [
          'The tool gives a severity. But it does not know your program. More important than the colour is a question:',
          { word: ['Reach', '**Can somebody from outside bring data to this place, and what can they do with it?**'] },
          { play: { id: 'reach', title: 'Try it: which one first?', js: "const findings = [\n  { what: 'innerHTML with the search word', severity: 2, outside: true,  damage: 3 },\n  { what: 'weak hash in a build script',    severity: 3, outside: false, damage: 1 },\n  { what: 'key in the code of the page',    severity: 3, outside: true,  damage: 3 },\n  { what: 'Math.random for a list colour',  severity: 2, outside: false, damage: 0 },\n];\n\nconst list = (title, order) => {\n  console.log(title);\n  findings.toSorted(order).forEach((f, i) => console.log('  ' + (i + 1) + '.', f.what));\n};\nlist('by severity:', (a, b) => b.severity - a.severity);\nlist('by reach and damage:', (a, b) => b.outside * b.damage - a.outside * a.damage);", task: 'The first in the second list is only "medium" for the tool. Why does it nevertheless stand at the top?' } },
          'Afterwards each finding has one of three outcomes:',
          { word: ['Accepted', 'Real, but we live with it, for example because the page is switched off in two months.'] },
          { word: ['False positive', 'The tool is wrong: the text never comes from outside.'] },
          'And the normal case: **repaired**. For the other two there must be a name and a reason beside it.',
          { demo: 1 },
          { think: { q: 'Who may decide "false positive"?', a: 'Not the person alone whose merge is hanging on it. A second person should look at it, preferably one who knows about security.' } }
        ]
      },
      {
        title: 'How does the tool find a hole?',
        body: [
          '"Text from outside in `innerHTML`" is reported even if five lines lie in between. How does the tool see that? It follows the way of the data:',
          { table: { title: 'Three words', head: ['Word', 'Meaning', 'Examples'], rows: [
            ['source', 'here something foreign comes in', '`location.search`, an input, an answer of the API'],
            ['way', 'through which variables does it go?', 'assignments, calls of functions'],
            ['sink', 'here it becomes dangerous', '`innerHTML`, `eval`, `href`, an SQL text']
          ] } },
          'If there is a way from a source to a sink **without a cleaning station**, it is reported. This is called taint analysis, "taint" as in stained.',
          { play: { id: 'taint', title: 'Try it: follow the stain', task: 'Let `page` take `safe` instead of `title`. What does the program say now?', js: "const program = [                                     // [target, operation, from]\n  ['q', 'source', 'location.search'],\n  ['word', 'copy', 'q'],\n  ['title', 'join', 'word'],\n  ['safe', 'clean', 'title'],\n  ['page', 'sink innerHTML', 'title'],\n  ['footer', 'sink innerHTML', 'safe'],\n];\nconst from = {};\nfor (const [target, op, source] of program) {\n  if (op === 'source') from[target] = [source, target];\n  else if (op === 'clean') delete from[target];\n  else if (op.startsWith('sink')) console.log(from[source] ? `FOUND: ${from[source].join(' -> ')} -> ${op}` : `ok: ${source} -> ${op}`);\n  else if (from[source]) from[target] = [...from[source], target];\n}" } },
          'Now you understand both kinds of mistakes of such tools. A **false alarm** arises if they do not recognise your own cleaning function. Something is **overlooked** if the way leads through a place that they do not see: a database, another service, a file.',
          'Which findings you get at all depends on the edition of SonarQube. The free one looks mainly at single files. Ways across several files are in the paid ones. So look up what yours can do before you rely on it.',
          { think: { q: 'The tool reports a value that your function `clean` has already made harmless. What do you do?', a: 'First check whether `clean` really does this. Then tell the tool about it if it can be configured, otherwise mark it as a false positive with a reason.' } }
        ]
      },
      {
        title: 'The OWASP Top 10: names for the holes',
        body: [
          { word: ['OWASP Top 10', 'OWASP (Open Worldwide Application Security Project) is a non-profit organisation. Every few years it publishes the ten most important **kinds** of holes. SonarQube marks its findings with them, for example "A05".'] },
          'For a frontend developer, these are the ones that you meet, in the numbering of 2025:',
          { table: { title: 'What it means in the browser', head: ['Kind', 'Example', 'Your part'], rows: [
            ['**A01** Broken access control', 'Asha opens `/orders/18` and sees the order of Ravi', 'Hiding a button is no protection. The **server** has to check.'],
            ['**A02** Security misconfiguration', 'Missing security headers, detailed error messages for everybody', 'CSP and the other headers, no source maps for strangers'],
            ['**A03** Software supply chain failures', 'A package contains bad code', 'Lock file, few packages, updates, SRI'],
            ['**A04** Cryptographic failures', 'A page without HTTPS', 'HTTPS everywhere, and no key in the code'],
            ['**A05** Injection', 'XSS: text of a stranger becomes code', '`textContent`, no `innerHTML` with foreign text'],
            ['**A07** Authentication failures', 'A token that any script can read', 'Cookies with `HttpOnly`, `Secure`, `SameSite`']
          ] } },
          'The other four are **A06** insecure design, **A08** software or data integrity failures, **A09** security logging and alerting failures, and **A10** mishandling of exceptional conditions. They concern the server and the planning more.',
          '**What is the list good for?** As a common language, and as a check for gaps: "For which of the ten do we have a test or a rule?" It is **not** a proof of safety. Number one on the list, access control, is exactly what no scanner can see.',
          { think: { q: 'SonarQube shows 0 findings for A01. Is your access control right?', a: 'You do not know. The tool does not know the rule "everybody sees only their own". For this you need tests that sign in as Asha and ask for the order of Ravi.' } }
        ]
      },
      {
        title: 'Work off the old ones',
        body: [
          'Now to the 48. A list without names is worked on by nobody.',
          { word: ['Code owners', 'The file `CODEOWNERS` says which folder belongs to which team. With it you can assign each finding automatically:'] },
          { play: { id: 'owners', title: 'Try it: who has what?', js: "const owners = [['src/cart/', 'Team Cart'], ['src/search/', 'Team Search']];\nconst findings = [\n  { file: 'src/cart/pay.js', days: 200 }, { file: 'src/cart/list.js', days: 20 },\n  { file: 'src/search/box.js', days: 95 }, { file: 'src/old/print.js', days: 400 },\n];\n\nconst teamOf = file => owners.find(([folder]) => file.startsWith(folder))?.[1] ?? 'NOBODY';\nconst table = {};\nfor (const f of findings) {\n  const row = table[teamOf(f.file)] ??= { open: 0, overdue: 0 };\n  row.open++;\n  if (f.days > 90) row.overdue++;\n}\nconsole.log(table);", task: 'Which row do you take care of first, and why is it not the one with the most findings?' } },
          'The most important row is "NOBODY". Clear this up first, because no one will ever touch these files by themselves.',
          'Then a plan with three points: **who**, **until when**, and **which kind first**. Repair the same kind everywhere at once and add a lint rule, so that it does not come back.',
          { think: { q: 'Why one kind at a time and not one file at a time?', a: 'You need to understand the problem only once, the review is easy, and afterwards you can forbid this kind for good.' } }
        ]
      },
      {
        title: 'Repair one kind: an example',
        body: [
          'Of the 48 old ones, 19 are the same: `<a target="_blank">` with foreign addresses, and links that take their address from data. Go through this kind once, completely:',
          { ordered: ['**Understand**: `href={user.website}` is dangerous if somebody enters `javascript:alert(1)`. A click then runs foreign code in your page.', '**Repair in one place**: a small function that only lets good addresses through.', '**Replace** all 19 places with a component `SafeLink`.', '**Prevent**: a lint rule that forbids `<a href={…}>` with a variable outside this component.'] },
          { play: { id: 'href', title: 'Try it: which address gets through?', task: 'Try ` JAVASCRIPT:alert(1)` with a space in front. Would a check with `startsWith` have noticed it?', js: "function safeUrl(input) {\n  try {\n    const url = new URL(input, 'https://shop.example/');\n    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : null;\n  } catch { return null; }\n}\nfor (const x of ['https://asha.example', '/profile', 'javascript:alert(1)', 'java\\nscript:alert(1)', 'data:text/html,<script>1</script>'])\n  console.log(JSON.stringify(x).padEnd(40), '->', safeUrl(x) ?? 'BLOCKED');" } },
          'Look at the fourth line: a line break in the middle of the word. The browser removes it and runs it. Anybody who searches for the text "javascript:" overlooks it. So let `URL` read it, exactly as the browser does, and then compare the protocol with a list of **allowed** ones.',
          'React blocks `javascript:` addresses by itself in version 19. Older versions only warn. And your list of allowed ones also covers `data:` and whatever comes next.',
          { think: { q: 'Why a list of what is allowed and not of what is forbidden?', a: 'You will never have the forbidden ones complete. What you allow, you know.' } }
        ]
      },
      {
        title: 'Two more numbers: complexity and duplicates',
        body: [
          'Besides security, SonarQube shows two numbers about the quality of the code. Both are often misunderstood.',
          { word: ['Cognitive complexity', 'How much must you keep in your head to understand the function? Each `if`, each loop and each `catch` adds 1. If it lies **inside** another one, it costs 1 more for each level.'] },
          { lines: { title: 'Counting: 6 points', lang: 'js', rows: [
            ['function total(order) {', 'Nothing yet.'],
            ['  let sum = 0;', 'Straight on costs nothing.'],
            ['  if (order) {', '**+1**'],
            ['    for (const item of order.items) {', '**+2**: 1 for the loop, 1 because it lies in the `if`'],
            ['      if (!item.gift) {', '**+3**: 1, and 2 because it lies two levels deep'],
            ['        sum += item.price;', 'Nothing.'],
            ['      }', 'End of the inner `if`.'],
            ['    }', 'End of the loop.'],
            ['  }', 'End of the outer `if`.'],
            ['  return sum;', 'Together 6.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'flat', title: 'Try it: the same with 1 point', task: 'Both give 90. Which points have disappeared, and why?', js: "function before(order) {\n  let sum = 0;\n  if (order) {\n    for (const item of order.items) {\n      if (!item.gift) {\n        sum += item.price;\n      }\n    }\n  }\n  return sum;\n}\n\nfunction after(order) {\n  if (!order) return 0;                          // +1, the only one\n  return order.items\n    .filter(item => !item.gift)\n    .reduce((sum, item) => sum + item.price, 0);\n}\n\nconst order = { items: [{ price: 60 }, { price: 30 }, { price: 5, gift: true }] };\nconsole.log(before(order), after(order));" } },
          'The usual limit is 15 for a function. The remedy is nearly always one of three: leave early with `return`, take the inner part out into a function with a good name, or use a table instead of many `if`s.',
          { word: ['Duplication', 'The tool finds the same piece of code in several places. In JavaScript it compares **tokens** (words and signs), so other spaces do not hide a copy.'] },
          'A copy is dangerous because of the next change: somebody repairs one place and does not know about the other. But not everything that looks the same **is** the same. The address forms for customers and for suppliers look alike today and will differ tomorrow.',
          'So ask: if one changes, **must** the other change too? If yes, bring them together. If no, leave them. The limit in the gate is 3 percent of the new code, so there is some room for this.',
          { think: { q: 'Somebody splits a function with 30 points into `part1`, `part2` and `part3`. Is it better?', a: 'Only the number. The reader now has to jump between three places whose names say nothing. A part is well cut if its name tells you what it does, so that you need not look inside.' } }
        ]
      },
      {
        title: 'The back doors',
        body: [
          'A gate can turn green without anything getting better. Look at these exits regularly:',
          { word: ['NOSONAR', 'This comment switches off **all** rules for its line. The finding does not appear in any list.'] },
          { lines: { title: 'Green, but not repaired', lang: 'js', rows: [
            ['box.innerHTML = text; // NOSONAR', 'Invisible for ever.'],
            ['sonar.exclusions=src/old/**', 'A whole folder is no longer checked.'],
            ['"accepted", without a reason', 'Nobody knows afterwards why.']
          ] } },
          'The remedy is simple: SonarQube has a rule that itself reports `NOSONAR`. Exceptions are in the repository and are looked at in the review. And once a quarter somebody goes through the accepted ones.',
          { think: { q: 'A team has gone from 20 to 0 findings in one week. What do you look at?', a: 'How. Repaired, accepted, or excluded? If most of them were accepted, nothing has become safer.' } }
        ]
      },
      {
        title: 'What the tool does not see',
        body: [
          'A green gate does not mean "secure". The tool finds **patterns**. It does not understand what your program is supposed to do:',
          { table: { title: 'Seen or not?', head: ['Problem', 'SonarQube'], rows: [
            ['text from outside in `innerHTML`', 'mostly seen'],
            ['Asha can open Ravi\'s order', '**not** seen'],
            ['hole in a package you use', 'depends on the edition'],
            ['discount can be used twice', '**not** seen']
          ] } },
          { word: ['Secret', 'A special case is a key in the code. Deleting the line is not enough: it is still in the history of Git. So **first make the key invalid**, then remove it, and then look in the log whether somebody has used it.'] },
          'So further checks belong beside it: `npm audit` for packages, a secret scanner before each push, and people who think along.',
          { think: { q: 'Why does no tool find "Asha can open Ravi\'s order"?', a: 'The code looks completely normal. Only somebody who knows the rule "everybody sees only their own" notices that a check is missing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Security hotspots', body: [
        'Older versions distinguish between "vulnerability" (certainly a hole) and "hotspot" (somebody has to look). Newer ones do away with the hotspots: they become normal findings. Look at which version you have.'
      ] },
      { title: 'An urgent repair in the night', body: [
        'There must be a way past the gate, otherwise somebody will build one secretly. Open, with two people and an entry that is looked at the next day.'
      ] },
      { title: 'After an update of the rules', body: [
        'New rules suddenly find new things in old code. They count as old code and stop nobody. Look at them nevertheless, they are often real.'
      ] },
      { title: 'One project or several?', body: [
        'With several teams in one repository, a project of its own for each team shows whose number it is. But then somebody has to look after many settings.'
      ] }
    ],
    walk: [
      'The settings that form the chain:',
      { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "quality:\n  image: sonarsource/sonar-scanner-cli:11\n  needs: [test]                         # brings coverage/lcov.info\n  variables:\n    GIT_DEPTH: \"0\"                      # whole history: otherwise \"new code\" is guessed\n  script:\n    - sonar-scanner -Dsonar.qualitygate.wait=true -Dsonar.qualitygate.timeout=300\n  rules:\n    - if: $CI_PIPELINE_SOURCE == \"merge_request_event\"\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH" } },
      { lines: { title: 'Line by line', lang: 'yaml', rows: [
        ['GIT_DEPTH: "0"', 'GitLab normally fetches only a few commits. For "new" the tool needs all of them.'],
        ['qualitygate.wait=true', 'Without this the job is green as soon as the code has been **sent**.'],
        ['rules', 'For each merge request, and for the main branch as a comparison.']
      ] } },
      'And a real finding with its repair:',
      { play: { id: 'fix', title: 'From finding to repair', js: "// found: text from outside is put into HTML\nconst before = word => '<p>Results for ' + word + '</p>';\n\n// repaired: characters with a meaning are replaced\nconst safe = text => text.replace(/[&<>\"']/g, c => '&#' + c.charCodeAt(0) + ';');\nconst after = word => '<p>Results for ' + safe(word) + '</p>';\n\nconst attack = '<img src=x onerror=alert(1)>';\nconsole.log(before(attack));\nconsole.log(after(attack));", task: 'On a real page one would not even need this function. Which property of an element shows text without interpreting it?' } },
      'The answer is `textContent`. And in React `{word}` does the same by itself.'
    ],
    mistakes: [
      { wrong: 'A gate for the whole code.', right: 'Only for new code. The old ones receive a plan.' },
      { wrong: '"The gate is set up, so it stops."', right: 'Try it with a deliberate mistake.' },
      { wrong: 'Working by severity.', right: 'By reach and damage.' },
      { wrong: 'Accepting `// NOSONAR` in the review.', right: 'A status with a name and a reason.' },
      { wrong: 'Deleting a key from the code, and finished.', right: 'First make it invalid.' },
      { wrong: '"We have no findings for the OWASP Top 10, so we are safe."', right: 'The first kind on the list, access control, needs tests of your own.' },
      { wrong: 'Bringing together everything that looks the same.', right: 'Only what has to change together.' },
      { wrong: 'Searching for "javascript:" in the text of an address.', right: 'Read it with `new URL` and compare `protocol` with a list of allowed ones.' }
    ],
    say: [
      'I separate two things: a rule so that nothing new comes in, and a plan for the old ones.',
      'The rule looks only at new code. It really stops only if the job waits, the pipeline becomes red, and GitLab forbids the merge then. I test this with a deliberate mistake.',
      'I give each old finding an owner and a date. The order is decided by whether somebody from outside gets there, not by the colour.',
      'And I say openly what a green gate does not prove: the tool finds patterns, not missing checks of rights.'
    ],
    follow: [
      ['A team says the gate stops an urgent repair. What do you do?', 'There is an open way with two people. Afterwards we look: was it a real emergency, or is one of our rules nonsense?'],
      ['How do you convince teams that this is worth their time?', 'I show one finding with a working attack on our own test page. This does more than any list.'],
      ['How many findings may be open?', 'I do not look at the number but at age and reach. No open one that somebody from outside can reach, and none without an owner.'],
      ['Is a second tool useful?', 'For another kind of problem, yes: packages, secrets, rights. Two tools for the same thing only bring double work.'],
      ['Which kinds of the OWASP Top 10 concern the frontend most?', 'Injection, which includes XSS, the supply chain with its packages, and wrong settings such as missing headers. Access control concerns us too: the page may only hide, the server must check.'],
      ['What is the difference between cognitive and cyclomatic complexity?', 'Cyclomatic complexity counts the ways through the code, so it tells me how many tests I need. Cognitive complexity also counts the nesting, so it tells me how hard it is to read.'],
      ['How does a tool find an XSS that goes through five variables?', 'It follows foreign data from the source to a dangerous place, the sink. If there is no cleaning in between, it reports this. It loses the trail in databases and other services.']
    ],
    quiz: [
      ['What does the supplied gate look at?', 'Only new code.'],
      ['What does `sonar.qualitygate.wait=true` do?', 'The job waits for the result and becomes red.'],
      ['By what do you sort findings?', 'By reach and damage.'],
      ['Which findings do you assign first?', 'Those without an owner.'],
      ['What is dangerous about `NOSONAR`?', 'It switches off all rules for the line and appears nowhere.'],
      ['What is the first step with a key in the code?', 'Make it invalid.'],
      ['Under which kind of the OWASP Top 10 does XSS fall?', 'Injection.'],
      ['Why does an `if` in a loop count more than one alone?', 'Because of the nesting. Each level adds a point.'],
      ['When do you bring two similar pieces of code together?', 'If a change in one must always happen in the other as well.'],
      ['What is a "sink"?', 'A place at which foreign data becomes dangerous, such as `innerHTML`.']
    ],
    takeaways: [
      'Rule for the new, plan for the old.',
      'Test that the gate really stops.',
      'Reach before colour.',
      'Every finding has a name and a date.',
      'Green does not mean secure.',
      'The OWASP Top 10 is a common language, not a proof.',
      'Nesting costs most. Leave early, and cut out parts with good names.'
    ],
    figures: [
      {
        id: 'split', viewBox: '0 0 360 180', title: 'Two tasks, two tools',
        desc: 'New code goes through a gate. 48 old findings get an owner, a date and an order.',
        caption: 'Above: nothing new comes in. Below: the old becomes less.',
        svg: `${B(6, 14, 96, 54, 'f-blue', 'new code')}${A('M102 41 H128')}${B(132, 14, 96, 54, 'f-yellow', 'gate', 'stops')}${A('M228 41 H254')}${B(258, 14, 96, 54, 'f-green', 'main')}${B(6, 104, 96, 54, 'f-red', '48 old')}${A('M102 131 H128')}${B(132, 104, 96, 54, 'f-yellow', 'plan', 'who, when')}${A('M228 131 H254')}${B(258, 104, 96, 54, 'f-green', '40, 25, 0')}`
      }
    ],
    steppers: [
      {
        id: 'chain', viewBox: '0 0 360 150', title: 'Where does it break?',
        desc: 'Gate red. Without wait job green, merge possible. With wait job red but GitLab setting missing, merge possible. All three: locked.',
        svg: frames([['red', 'green', 'possible', 'The gate is red, but the job does not wait for the result. It is green, and one may merge.'], ['red', 'red', 'possible', 'Now the job is red. But GitLab does not demand a green pipeline, and one may merge nevertheless.'], ['red', 'red', 'locked', 'All three links are there. Now it really stops.']].map(([g, j, m, t]) => [t, [['gate', g], ['job', j], ['merge', m]].map(([h, s], i) => B(6 + i * 122, 34, 104, 58, s === 'red' || s === 'possible' ? 'f-red' : 'f-green', h, s) + (i < 2 ? A(`M${110 + i * 122} 63 H${124 + i * 122}`) : '')).join('')]))
      }
    ],
    demos: [
      {
        title: 'Two rules on their first day',
        intro: 'There are 48 old findings. Today ten changes arrive, some of them with a new mistake.',
        markup: `<div class="demo-controls"><label>Rule <select class="tr-r"><option value="0">whole code: no findings</option><option value="1">new code: no findings</option></select></label><label>Changes with a new mistake <input type="range" class="tr-n" min="0" max="10" value="2"></label></div><div class="demo-stage"><b class="tr-o"></b></div><p class="demo-readout tr-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = $('.tr-r').value === '0', n = +$('.tr-n').value; G.put($('.tr-o'), 'stopped: ' + (w ? 10 : n) + ' of 10'); G.put($('.tr-t'), w ? (10 - n) + ' good changes are stopped because of old findings. How long will the team go along with this?' : n ? 'Exactly the ' + n + ' with a new mistake. Each one can be repaired in its own change.' : 'Nobody is stopped. Everything is new and good.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('input', draw); draw();
        },
        read: 'Both rules stop all new mistakes. Only one of them can be kept up.'
      },
      {
        title: 'Repair, accept, or false?',
        intro: 'Judge the finding.',
        markup: `<div class="demo-stage"><b class="rj-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Repair</button><button type="button" data-a="1">Accept</button><button type="button" data-a="2">False positive</button><button type="button" class="rj-n">Next</button></div><p class="demo-readout rj-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Repair', 'Accept', 'False positive']; const Q = [['The search word from the address goes into innerHTML', 0, 'Anybody can send somebody a prepared link.'], ['"Password in the code": const PASSWORD_LABEL = \'Password\'', 2, 'Only a caption. The tool was misled by the name.'], ['Weak random numbers for a game that is switched off in May', 1, 'Real, but without damage and soon gone. With a date beside it.'], ['Order number from the address is not checked by the server', 0, 'A stranger can see foreign orders. Today.'], ['Old hash function to notice changed files', 2, 'It protects nothing here, it only compares.']]; let at = 0;
          function draw() { G.put($('.rj-q'), Q[at][0]); G.put($('.rj-r'), 'Finding ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rj-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.rj-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two of the five are nothing. So blind repairing costs time, and blind clicking away costs security.'
      }
    ],
    prereqs: [['xss', 'what an attacker can do with a script'], ['vitest-sonarqube-coverage', 'how coverage gets into SonarQube'], ['cookies-samesite-csrf', 'requests from foreign pages']],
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
      ['MDN: Window.postMessage, security concerns', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage'],
      ['OWASP Top 10:2025', 'https://top10.owasp.org/2025/'],
      ['SonarSource: Cognitive Complexity', 'https://www.sonarsource.com/resources/cognitive-complexity/']
    ],
    portal: {
      good: ['Gate new code only (no new findings, 80% coverage, at most 3% copied), let the scanner wait (`sonar.qualitygate.wait=true`), demand a green pipeline, and test it with a deliberate mistake. Old findings get an owner and a date, sorted by reach and damage.', 'Accepted, false positive, exclusions and `NOSONAR` all turn it green without a repair, so review them. Newer versions replace hotspots by normal findings. A clean scan is no proof: missing checks of rights are not seen.'],
      code: { lang: 'yaml', tags: ['security', 'sonarqube', 'ci', 'governance'], src: "quality:\n  image: sonarsource/sonar-scanner-cli:11\n  needs: [test]                    # brings coverage/lcov.info\n  variables:\n    GIT_DEPTH: \"0\"                 # whole history, otherwise \"new code\" is guessed\n  script:\n    - sonar-scanner -Dsonar.qualitygate.wait=true     # the job turns red with the gate\n  # no allow_failure, and in GitLab: Settings > Merge requests > Pipelines must succeed" }
    }
  });
})();
