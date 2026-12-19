registerGuide("sonarqube-quality-gates-security", {
  id: "sonarqube-quality-gates-security",
  track: "js",
  order: 34,
  level: "Hard",
  title: "Enforce SonarQube quality gates and close open security findings on squad-owned surfaces",
  concepts: ["security", "sonarqube", "ci", "governance"],
  goal: "You will be able to **design, roll out and govern SonarQube Quality Gates** across squad-owned frontend repos/micro-frontends without breaking developer velocity — enforcing **Clean as You Code** (New Code conditions), triaging **Vulnerabilities vs Security Hotspots** properly, routing findings by **ownership (`CODEOWNERS`/tags)**, and auditing **false-positive/accepted-risk suppressions**.",
  expects: "This Staff-adjacent governance question checks whether you can balance *real security enforcement* with *team adoption*. Interviewers want: phased rollout (observe → enforce on New Code), clean distinction between Vulnerability / Bug / Security Hotspot / Code Smell, squad ownership mapping, SLA-driven burn-down of open findings, and preventing lazy `// NOSONAR` abuse.",
  ask: [
    "Why should you enforce Quality Gates on **New Code** first instead of blocking PRs on 400 legacy findings?",
    "What is the difference between a SonarQube **Vulnerability** and a **Security Hotspot**?",
    "How do you map and track findings cleanly across multiple squad-owned micro-frontends?",
    "How do you prevent engineers from bypassing gates with `// NOSONAR` or `Won't Fix`?"
  ],
  words: [
    ["Quality Gate", "Automated pass/fail policy evaluated on every MR/branch in SonarQube (e.g. `0` new vulnerabilities, `100%` hotspots reviewed, `≥80%` new coverage)."],
    ["Clean as You Code (New Code)", "Sonar philosophy focusing strict blocking rules on **lines added or changed in the current PR/release**, stopping new debt immediately without stalling delivery."],
    ["Vulnerability", "Confirmed exploitable security flaw (e.g. unsanitised `dangerouslySetInnerHTML`, hardcoded API secret, prototype pollution) — must be fixed or formally accepted."],
    ["Security Hotspot", "Security-sensitive code requiring **manual human review** (e.g. regex ReDoS risk, `postMessage`, `Math.random()`, `target='_blank'`) — flagged until reviewed as *Safe* or *Fix*."],
    ["Code Smell / Maintainability", "Non-breaking readability/complexity issue (deep nesting, duplicated logic) — lower urgency than security vulnerabilities."],
    ["`CODEOWNERS` / Squad ownership", "Explicit repo/path mapping tying every surface (checkout, search, account) to the squad accountable for triaging and closing its findings."],
    ["Severity & SLA", "Risk-tiered remediation windows (e.g. **Blocker/Critical: 24–72h**, **High: 7 days**, **Medium: 30 days**, **Low: backlog**)."],
    ["`// NOSONAR` suppression", "Inline comment hiding a finding from Sonar — risky when overused because it silently bypasses review and audit trails!"],
    ["Accepted Risk / False Positive", "Documented Sonar workflow status requiring **justification + reviewer sign-off** (and expiry/re-review) instead of deleting/ignoring warnings."],
    ["SAST (Static Application Security Testing)", "Scanning source code without running it (what SonarQube does) — complements **SCA** (npm dependencies) and **DAST** (running app)."],
    ["MR Decoration", "Posting Quality Gate status and inline diff findings directly onto the GitLab Merge Request so devs fix issues before merging."],
    ["Baseline / Burn-down", "Snapshot of pre-existing open findings worked down via sprint capacity (e.g. 10–15% per sprint) separate from blocking New Code gates."]
  ],
  like: [
    "Renovating a lived-in apartment building safely",
    "This explains why blocking on 400 old warnings immediately fails every single time.",
    [
      ["Clean as You Code (New Code gate)", "Strict rule: *every new pipe or wire installed today must pass inspection immediately* — construction keeps moving!"],
      ["Burn-down backlog", "Scheduled weekly fixes for older rooms, prioritized by fire risk (Critical/Blocker first)."],
      ["Vulnerability vs Hotspot", "**Vulnerability** = an exposed live wire (definitely dangerous). **Hotspot** = a toaster next to the sink (human must check if it's GFCI-protected!)."],
      ["`NOSONAR` governance", "No painting over smoke detectors — if an exception is truly needed, sign the inspection sheet with a reason and expiry date!"]
    ]
  ],
  flow: [
    "Map squad ownership (`CODEOWNERS` / MFE project keys)",
    "Baseline open findings & start in warn-only mode (1–2 weeks)",
    "Enable blocking **New Code** Quality Gate + GitLab MR decoration",
    "Triage open backlog by SLA (Vulnerabilities & Hotspots first)",
    "Audit suppressions (`NOSONAR` / Accepted Risk) regularly"
  ],
  who: ["New Code gate", "Vuln vs Hotspot", "`CODEOWNERS`", "SLA burn-down", "suppression audit"],
  read: "Stop new risk **today** with a blocking **New Code** Quality Gate, burn down legacy **Vulnerabilities & Hotspots** by SLA and squad owner, and treat every **`NOSONAR`** like a signed exception — never a shortcut.",
  explain: [
    "Flipping on a strict *overall-code* blocking gate against 400 pre-existing warnings triggers instant revolt: every unrelated 2-line bugfix gets blocked, engineers start slapping `// NOSONAR` everywhere, and leadership turns the gate off. Instead, roll out **Clean as You Code**: (1) map every micro-frontend / folder to a owning squad; (2) run in **observe/warn mode** for 1–2 weeks to tune noise (`coverage.exclusions`, generated files); (3) turn on **blocking New Code Quality Gate** (`0` new bugs/vulnerabilities, `100%` new Security Hotspots reviewed, `≥80%` new coverage, `≤3%` duplication) with GitLab MR decoration.",
    "Distinguish **Vulnerabilities** (confirmed security flaws → fix immediately) from **Security Hotspots** (code patterns needing human judgment, e.g. `window.postMessage` origin checks, regex backtracking, `innerHTML` usage → review explicitly as *Safe* or *Fixed*). Remember Sonar is **SAST** — pair it with **SCA** (`npm audit`/Trivy/Snyk for dependency CVEs) and secret scanning (Gitleaks/GitLab Secret Detection).",
    "Close existing open findings systematically via **risk-tiered SLAs** owned by the squad that owns the surface, tracking burn-down transparently in dashboards and reviewing `// NOSONAR` / `Won't Fix` suppressions with security/tech-lead sign-off."
  ],
  steps: [
    [
      "Define explicit squad ownership & project keys",
      "Give each micro-frontend/surface its own Sonar project (or monorepo key + `CODEOWNERS` mapping) tagged with the owning squad (`squad-checkout`, `squad-catalog`).",
      "Unowned findings never get closed — every open alert must map to one real backlog."
    ],
    [
      "Roll out in observe mode first, clean up noise",
      "Exclude generated code, mocks and vendor bundles (`sonar.coverage.exclusions` / narrow `cpd.exclusions`) before blocking any MR.",
      "Noise kills trust faster than bugs — spend week 1 confirming findings are real and actionable."
    ],
    [
      "Enforce blocking New Code Quality Gate + MR Decoration",
      "Require Sonar gate green in GitLab merge checks (`0` new Blocker/Critical/High vulnerabilities & bugs, `100%` new hotspots reviewed, `≥80%` new coverage).",
      "Post findings directly on the MR diff so authors fix issues while context is fresh — not 3 weeks later."
    ],
    [
      "Triage Vulnerabilities vs Security Hotspots properly",
      "Fix confirmed **Vulnerabilities** first (XSS sinks, hardcoded tokens, unsafe redirects, weak crypto). Review **Security Hotspots** (`postMessage`, `RegExp`, `target='_blank'`) explicitly as *Safe* (with rationale) or *To Fix*.",
      "Never bulk-click 'Safe' on hotspots to turn a gate green!"
    ],
    [
      "Burn down existing open findings with risk-tiered SLAs",
      "Group pre-existing findings by severity and surface criticality (auth/checkout > internal tools): Critical 72h, High 7–14d, Medium 30d.",
      "Reserve explicit sprint capacity (e.g. 10%) until open Critical/High hit zero; pair with SCA dependency scanning & secret scanning."
    ],
    [
      "Govern suppressions & prevent silent bypasses",
      "Discourage/lint against inline `// NOSONAR` comments (or require security/lead approval in `CODEOWNERS` reviews). Prefer Sonar's audited **Accept / False Positive** workflow with written justification and expiration.",
      "Monthly review of newly suppressed findings catches gate-gaming immediately."
    ]
  ],
  detail: {
    gives: "Sustainable zero-new-debt delivery, faster MR triage and visibly shrinking security risk across every squad-owned surface.",
    not: "SonarQube SAST alone does **not** catch vulnerable npm packages (use **SCA**), committed secrets across git history (use **secret scanning**), or runtime authz bugs (use **DAST/tests**)."
  },
  tables: [
    {
      at: 3,
      title: "SonarQube finding types & action",
      head: ["Type", "Meaning", "Frontend example", "Action"],
      rows: [
        ["**Vulnerability**", "Confirmed exploitable flaw", "`dangerouslySetInnerHTML` with user HTML, hardcoded secret", "Fix immediately (SLA)"],
        ["**Security Hotspot**", "Needs human review", "`window.addEventListener('message')`, complex `RegExp`", "Review: *Safe* w/ note or *Fix*"],
        ["**Bug**", "Reliability defect", "Unreachable branch, floating promise, NaN compare", "Fix on New Code; triage legacy"],
        ["**Code Smell**", "Maintainability issue", "Overly complex function, duplicated block", "Refactor opportunistically"]
      ],
      note: "Zero-trust rule: Security Hotspots remain **blocking (`<100% reviewed`)** until an engineer actively reviews each one!"
    }
  ],
  more: {
    4: {
      how: "Example suppression guard check you can run in CI to catch unapproved `// NOSONAR` additions on a PR diff:",
      lang: "bash",
      code: "git diff origin/main...HEAD -U0 | grep -E '^\\+.*NOSONAR' && echo 'Blocked: explain or use audited Sonar workflow' || echo 'Clean'",
      see: "Forces visibility in MR review whenever anyone tries to silence Sonar inline."
    }
  },
  staff: [
    "Treat **SonarQube Quality Gates** as part of a **layered defense**: **SAST** (Sonar) + **SCA** (npm CVEs / Trivy / Dependabot) + **Secret Scanning** (Gitleaks/GitLab) + **CSP/runtime protections**.",
    "Never let **one giant unowned repo project** dump 2,000 findings on everyone — split by squad-owned surface so each lead sees *only* their own clean dashboard.",
    "Track **trend lines** in engineering reviews: `New Code gate pass rate`, `Mean Time to Remediate (MTTR)` for High/Critical, and `count of open suppressions`.",
    "When rotating an exposed hardcoded secret found by Sonar, **deleting the line is NOT enough** — revoke/rotate the secret immediately because it lives in Git history!"
  ],
  deeper: {
    titles: [
      "Layered security: SAST + SCA + Secret Detection + DAST",
      "Handling leaked frontend secrets (rotate first, purge second)",
      "Tuning `coverage.exclusions` vs `sonar.exclusions` for security",
      "Running weekly squad burn-down dashboards"
    ],
    next: ["security-basics", "vitest-sonarqube-coverage", "gitlab-ci-mfe-pipeline"]
  },
  practice: {
    title: "Rolling out a Quality Gate across 5 squads",
    after: 1,
    points: [
      ["Week 1–2: Observe + tune", "Map `CODEOWNERS`, tune noisy exclusions, fix obvious false positives."],
      ["Week 3: Enforce New Code", "Block MRs only on *new* vulnerabilities, hotspots, bugs and coverage."],
      ["Ongoing: SLA burn-down", "Close pre-existing Critical/High findings systematically & audit suppressions."]
    ]
  },
  senior: {
    layers: {
      title: "SonarQube governance model",
      head: ["Pillar", "Standard"],
      rows: [
        ["Gate scope", "Blocking on **New Code** (`0` new Vulns/Bugs, `100%` Hotspots reviewed, `≥80%` new coverage)"],
        ["Ownership", "Per-surface Sonar project / tags mapped 1:1 to `CODEOWNERS` squads"],
        ["Triage SLA", "Critical/Blocker 72h, High 7–14d, Medium 30d"],
        ["Exceptions", "Block casual `// NOSONAR`; audited *Accepted Risk* with justification & review date"],
        ["Coverage gap", "Pair Sonar SAST with SCA (npm CVEs) & secret scanning (rotate exposed keys!)"]
      ],
      note: "High adoption comes from **high signal + low friction**: clean exclusions + MR inline comments + blocking only on New Code."
    },
    groups: [
      [
        "Non-negotiable secret rule",
        [
          ["If Sonar catches a committed token", "1. **Revoke & rotate** immediately, 2. Move to env/vault, 3. Add secret scanning — deleting the line alone leaves it in Git history!"]
        ]
      ]
    ],
    measure: [
      "**KPIs:** `0` overdue Critical/High findings, `100%` New Code hotspot review rate, declining `NOSONAR` count."
    ],
    code: {
      lang: "js",
      src: "const findings = [\n  { sev: 'CRITICAL', ageDays: 5, sla: 3 },\n  { sev: 'HIGH', ageDays: 4, sla: 14 },\n  { sev: 'MEDIUM', ageDays: 10, sla: 30 }\n];\nconsole.log('Breached SLA:', findings.filter(f => f.ageDays > f.sla).map(f => f.sev));",
      see: "`Breached SLA: [ 'CRITICAL' ]` — surface SLA breaches clearly per squad instead of arguing over raw counts!"
    },
    add: "Senior engineers combine **Clean as You Code** (preventing team revolt), clear **Vulnerability vs Hotspot** triage, **`CODEOWNERS` squad accountability**, **SLA burn-down**, **suppression audits**, and **SAST+SCA+secret-scanning** layering."
  },
  sources: [
    ["SonarQube Docs: Quality Gates & Clean as You Code", "https://docs.sonarsource.com/sonarqube-server/latest/user-guide/clean-as-you-code/"],
    ["SonarQube Docs: Security Hotspots vs Vulnerabilities", "https://docs.sonarsource.com/sonarqube-server/latest/user-guide/security-hotspots/"],
    ["GitLab Docs: Merge Request Pipelines & External Status Checks", "https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/"]
  ],
  code: `# .gitlab-ci.yml — SonarQube Quality Gate blocking MR merges
sonarqube-check:
  stage: quality
  image: sonarsource/sonar-scanner-cli:11
  variables:
    GIT_DEPTH: "0" # full history needed for New Code blame & leak detection!
  needs:
    - job: unit-tests
      artifacts: true # passes coverage/lcov.info
  script:
    - sonar-scanner
      -Dsonar.projectKey=mfe-checkout
      -Dsonar.qualitygate.wait=true          # fail CI job if gate fails!
      -Dsonar.qualitygate.timeout=300
      -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info
      -Dsonar.coverage.exclusions="**/*.test.*,**/*.stories.*,**/generated/**"
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`,
  walk: [
    "`GIT_DEPTH: '0'` gives SonarQube full Git blame history — required for accurate **New Code** attribution!",
    "`-Dsonar.qualitygate.wait=true` pauses the CI job until Sonar finishes server-side analysis and exits non-zero if the Quality Gate fails.",
    "`needs: [{ job: unit-tests, artifacts: true }]` guarantees `coverage/lcov.info` is present before scanning.",
    "`sonar.coverage.exclusions` keeps security scanning active on test helpers/mocks while excluding them from coverage %."
  ],
  blocks: {
    main: ["yaml", "Blocking SonarQube Quality Gate job in GitLab CI"],
    intro: "Also configure a Clean-as-You-Code gate policy directly inside SonarQube:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Recommended New Code Quality Gate conditions",
        src: "New Vulnerabilities / Issues (High/Blocker): = 0\nNew Security Hotspots Reviewed:             = 100%\nNew Code Coverage:                          >= 80%\nNew Duplicated Lines:                       <= 3%",
        notes: [
          "Focuses enforcement strictly on **lines changed in the MR** while existing debt burns down via sprint SLAs."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "newVulns", label: "New Vulnerabilities in MR", min: 0, max: 3, value: 0 },
      { id: "hotspotsPct", label: "New Hotspots reviewed (%)", min: 0, max: 100, value: 100 },
      { id: "newCov", label: "New Code coverage (%)", min: 0, max: 100, value: 84 }
    ],
    run: v => {
      const reasons = [];
      if (v.newVulns > 0) reasons.push(`${v.newVulns} new Vulnerability`);
      if (v.hotspotsPct < 100) reasons.push(`Hotspots reviewed ${v.hotspotsPct}% (<100%)`);
      if (v.newCov < 80) reasons.push(`New Code coverage ${v.newCov}% (<80%)`);
      return reasons.length === 0
        ? `<b style="color:var(--ok,#4ade80)">QUALITY GATE: PASSED</b> — safe to merge!`
        : `<b style="color:var(--bad,#f87171)">QUALITY GATE: FAILED</b> — blocked by: ${reasons.join(", ")}`;
    }
  },
  exercises: [
    [
      "Fix New Code detection returning wrong lines",
      "SonarQube fails to attribute New Code lines properly in GitLab CI (uses default shallow clone). What variable fixes it?",
      "Git clone depth.",
      "`GIT_DEPTH: '0'` so Sonar has full Git blame history."
    ],
    [
      "Vulnerability vs Security Hotspot",
      "Classify: (a) unsanitised `dangerouslySetInnerHTML={userBio}`, (b) `window.addEventListener('message', handler)`.",
      "Confirmed exploit vs needs human check.",
      "(a) **Vulnerability** (confirmed XSS sink — fix immediately). (b) **Security Hotspot** (review whether `event.origin` is validated strictly)."
    ],
    [
      "Why `sonar.qualitygate.wait=true` matters",
      "What happens if you run `sonar-scanner` *without* `qualitygate.wait=true`?",
      "Does the CI job wait for the result?",
      "`sonar-scanner` exits `0` immediately after uploading — the MR stays green even when the Quality Gate **fails** on the server!"
    ]
  ],
  myths: [
    ["Block MRs on all 400 legacy findings on day 1.", "Instantly kills trust and triggers `NOSONAR` abuse — enforce **New Code** first, burn down legacy via SLAs."],
    ["`sonar-scanner` automatically fails CI when the Quality Gate fails.", "Only when **`-Dsonar.qualitygate.wait=true`** is set!"],
    ["Security Hotspots are the same as Vulnerabilities.", "Vulnerabilities are confirmed flaws; Hotspots require **manual human review** (*Safe* vs *Fix*)."],
    ["Deleting a hardcoded API key caught by Sonar closes the risk.", "It lives forever in Git history — **revoke and rotate immediately**!"],
    ["SonarQube replaces dependency scanning and secret scanning.", "Sonar is **SAST**; layer it with **SCA** (npm CVEs) and secret scanning."]
  ],
  mistakes: [
    "Leaving GitLab's default shallow clone (`GIT_DEPTH: 20`) instead of `GIT_DEPTH: '0'`.",
    "Omitting `-Dsonar.qualitygate.wait=true`, turning the job into a toothless green badge.",
    "Bulk-marking Security Hotspots as 'Safe' without reviewing origin checks/regexes.",
    "Ignoring `// NOSONAR` additions creeping into PR diffs."
  ],
  say: "To enforce SonarQube Quality Gates without stalling squads, I roll out Clean as You Code in two steps: first map every micro-frontend surface to a squad owner via CODEOWNERS and run one to two weeks in observe mode to clean up noisy exclusions. Then I enable a blocking New Code Quality Gate with GIT_DEPTH 0, MR decoration, and sonar.qualitygate.wait set to true — requiring zero new vulnerabilities, 100 percent of new Security Hotspots reviewed, and 80 percent new coverage. Pre-existing findings burn down under severity-tiered SLAs, casual NOSONAR comments require audit/approval, and I pair Sonar SAST with SCA dependency scanning and secret detection.",
  follow: [
    "When Sonar catches a committed secret in frontend code, deleting the line is never enough — I revoke and rotate it immediately because it remains in Git history, then add pre-commit/CI secret scanning.",
    ["Difference between a Vulnerability and a Security Hotspot?", "Vulnerability is a confirmed exploitable flaw (fix immediately); Hotspot is security-sensitive code requiring manual review to classify as Safe or Fix."],
    ["Why set `GIT_DEPTH: '0'` in GitLab CI?", "SonarQube needs full Git blame history to calculate New Code attribution accurately."],
    ["What if you omit `sonar.qualitygate.wait=true`?", "The scanner uploads and exits 0 before the server computes the gate — CI turns green even on a failed Quality Gate."],
    ["How do you prevent `// NOSONAR` abuse?", "Flag new `NOSONAR` lines in CI/CODEOWNERS review and use Sonar's audited Accepted Risk workflow with justification and expiry."]
  ],
  check: [
    ["Which flag makes `sonar-scanner` actually fail the CI job on a failed gate?", "`-Dsonar.qualitygate.wait=true`."],
    ["Why set `GIT_DEPTH: '0'` for SonarQube in GitLab CI?", "Full Git history is needed for accurate **New Code** blame attribution."]
  ],
  quiz: [
    ["Why enforce Quality Gates on New Code first instead of all legacy issues?", "Stops new debt immediately without stalling unrelated MRs or driving `NOSONAR` abuse."],
    ["Does deleting a committed secret fix the finding?", "No — you must **revoke/rotate** it because it remains in Git history."],
    ["Name two security layers SonarQube SAST does *not* replace.", "**SCA** (vulnerable npm packages) and **secret scanning** / **DAST**."],
    ["Who should own remediation of findings in a multi-MFE repo?", "The explicit squad mapped to that surface (`CODEOWNERS` / per-surface project key)."]
  ],
  keys: [
    "Enforce **Clean as You Code (New Code)** first; burn down legacy findings by **SLA**.",
    "Always pass **`GIT_DEPTH: '0'`** and **`-Dsonar.qualitygate.wait=true`** in GitLab CI.",
    "Separate **Vulnerabilities** (fix now) from **Security Hotspots** (human review required).",
    "Audit **`NOSONAR`**, map **`CODEOWNERS`**, and pair SAST with **SCA + secret scanning**."
  ],
  moreKeys: [
    "Revoke/rotate any committed secret immediately — deleting the line isn't enough.",
    "Tune noisy exclusions during week 1–2 observe mode before turning on blocking gates."
  ],
  rule: "Block new risk on day one, burn down old risk by SLA, and make every exception signed and visible.",
  portal: {
    good: [
      "Roll out **observe → blocking New Code gate** with `GIT_DEPTH: '0'` and `-Dsonar.qualitygate.wait=true`.",
      "Triage Vulnerabilities vs Hotspots, map `CODEOWNERS` SLAs, audit `NOSONAR`, pair with SCA."
    ],
    code: {
      lang: "yaml",
      tags: ["security", "sonarqube", "ci", "governance"],
      src: "sonar-scanner -Dsonar.qualitygate.wait=true -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info"
    }
  }
});
