registerGuide("git-basics", {
  id: "git-basics",
  track: "web",
  order: 12,
  level: "Easy",
  title: "Git and GitHub: commits, branches, merges and pull requests",
  concepts: ["git", "github", "branches", "review"],
  goal: "You will be able to work safely with commits, branches, `fetch` vs `pull`, merge vs rebase, undoing mistakes (`revert` vs `reset`), merge conflicts and pull requests — without fearing lost work. The running example is a small branch fixing price rounding.",
  expects: "Interviewers check safe collaboration habits: knowing `fetch` vs `pull`, when to `revert` (shared) vs `reset` (local), understanding merge vs rebase trade-offs, resolving conflicts cleanly, and keeping pull requests small and reviewable.",
  ask: [
    "What is the difference between `git fetch` and `git pull`?",
    "When would you use `merge` vs `rebase`?",
    "How do you safely undo a commit (local vs already pushed to `main`)?",
    "What makes a great pull request and how do you handle a committed secret?"
  ],
  words: [
    ["Repository (repo)", "A project folder plus its full history stored inside the hidden `.git/` directory."],
    ["Working tree", "The actual files currently on your disk that you edit."],
    ["Staging area (index)", "The draft tray (`git add`) where you pick exactly which changes go into the next commit."],
    ["Commit", "A saved snapshot of the project with a unique hash ID, author, timestamp and message."],
    ["Branch", "A lightweight movable pointer to a commit so you can work safely apart from `main`."],
    ["`HEAD`", "A pointer indicating which branch or commit you currently have checked out."],
    ["Remote (`origin`)", "The shared copy of the repository hosted on GitHub, GitLab or similar."],
    ["`git fetch`", "Downloads new commits from the remote into your repo *without* modifying your working branch."],
    ["`git pull`", "Runs `git fetch` followed by merging (or rebasing) those changes into your current branch."],
    ["Merge", "Combines two branch histories, adding a merge commit if both sides diverged."],
    ["Rebase", "Replays your commits one by one onto a new base commit, rewriting their commit hashes."],
    ["Merge conflict", "Both branches edited the same lines, so Git pauses and asks a human which result is right."],
    ["`git revert`", "Creates a **new** commit that reverses an older commit — safe for shared branches."],
    ["`git reset`", "Moves the branch pointer backwards (rewriting history) — safe *only* for unshared local work."],
    ["Pull Request (PR)", "A request to review and merge your branch into `main` on GitHub (Merge Request on GitLab)."],
    ["`git bisect`", "Binary-searches history to pinpoint the exact commit that introduced a bug."]
  ],
  like: [
    "Save points in a notebook with separate drafts",
    "Think of a team book where every chapter has version history.",
    [
      ["Staging (`git add`)", "is selecting which edited pages to put into tonight's envelope."],
      ["Commit", "is sealing that envelope with a date and clear note explaining *why*."],
      ["Branch", "is photocopying the book onto your own desk so you can experiment without messing up the master copy (`main`)."],
      ["`fetch` vs `pull`", "`fetch` checks the post box and puts letters on your desk; `pull` also copies them straight into your draft."],
      ["`revert` vs `reset`", "`revert` prints a correction page everyone sees; `reset` rips pages out of your private notebook."]
    ]
  ],
  flow: [
    "Branch from latest `main`",
    "Edit & stage (`git add -p`)",
    "Commit small snapshot",
    "Sync & push branch",
    "Open small PR → review → merge"
  ],
  who: ["isolation", "clean diff", "clear history", "shared remote", "team gate"],
  read: "Keep branches short-lived and commits small. The further a branch drifts from `main`, the harder every merge conflict becomes.",
  explain: [
    "Git stores a graph of **snapshots** (commits), not just diffs of individual files. A branch is simply a tiny movable sticky label pointing at one commit.",
    "The golden safety rule for history rewriting: **never rewrite commits other people already have** (`rebase`, `reset --hard`, `push --force`). On shared branches, undo with `git revert`, which adds a new reverse commit everyone can pull cleanly.",
    "On GitHub, a great Pull Request is small, focused on one task, explains *why* the change exists (not just what lines moved), and stays green against fast required CI checks."
  ],
  steps: [
    [
      "Start from an up-to-date branch",
      "Run `git switch main`, `git pull --ff-only`, then `git switch -c fix-price-rounding`.",
      "Always isolating work on a short-lived feature branch keeps `main` clean and deployable."
    ],
    [
      "Review and stage intentionally",
      "Check `git diff`, then stage only related hunks with `git add -p` before running `git commit -m \"...\"`.",
      "Keeps unrelated formatting tweaks or stray debug logs out of the commit, making reviews and `git revert` painless."
    ],
    [
      "Sync safely with `fetch` before `pull`",
      "`git fetch origin` downloads remote commits without touching your files. Then decide to merge (`git merge origin/main`) or rebase onto it.",
      "Knowing `fetch` is always harmless takes the fear out of checking what teammates pushed."
    ],
    [
      "Understand `merge` vs `rebase`",
      "`merge` joins two histories as they happened (non-destructive). `rebase` replays your local commits on top of the target branch for a linear history (changes commit hashes).",
      "Rebasing your own unpushed feature branch keeps history crisp; **never rebase `main` or a shared branch**.",
      [
        ["merge", "Keeps true timeline", "safe on shared branches"],
        ["rebase", "Linear history", "rewrites hashes (private only)"]
      ]
    ],
    [
      "Resolve conflicts calmly",
      "Open each conflicted file, locate `<<<<<<<`, `=======` and `>>>>>>>`, edit to the exact right code, remove the markers, run tests, `git add`, then commit/continue.",
      "A conflict is not data loss — Git paused *specifically* to protect both edits from silent overwrite."
    ],
    [
      "Undo with `revert` (shared) vs `reset` (local)",
      "Use `git revert <hash>` to undo a commit already pushed to `main` (creates a new opposite commit). Use `git reset` only on commits nobody else has pulled.",
      "Even after a bad local `reset`, `git reflog` keeps recent commit positions for recovery."
    ],
    [
      "Open a reviewable Pull Request",
      "Push with `git push -u origin <branch>`, write a concise PR summary explaining **why**, attach screenshots for UI changes, and keep the diff small.",
      "A 100-line PR gets a thorough review in 5 minutes; a 2,000-line PR gets rubber-stamped with 'LGTM'."
    ],
    [
      "Handle leaked secrets immediately",
      "If an API key or password is committed and pushed, **rotate/revoke the secret FIRST**, then remove it from git history.",
      "The moment a secret hits a remote server, assume bots already copied it — rewriting history alone does not un-leak it."
    ]
  ],
  detail: {
    gives: "Git gives you full offline history, safe parallel experimentation via branches, atomic reverts, binary-search bug finding (`bisect`) and auditable PR review.",
    not: "Git does not automatically keep secrets safe once committed, nor does it guarantee merged code compiles without CI tests.",
    cards: {
      6: {
        rows: [
          ["git revert", "New commit", "Undoes a pushed/shared commit safely."],
          ["git reset --soft", "Local only", "Undoes commit, keeps changes staged."],
          ["git reset --hard", "Destructive", "Discards commit *and* uncommitted edits!"],
          ["git restore <file>", "Working tree", "Throws away unsaved edits in one file."]
        ],
        read: "Rule of thumb: already pushed and shared? Use **`revert`**. Still only on your machine? **`reset`** is fine."
      }
    },
    points: {
      5: [
        "Between `<<<<<<< HEAD` and `=======` is **your** current branch; between `=======` and `>>>>>>>` is the incoming branch.",
        "Always re-run your test suite after resolving a conflict — syntactically clean merges can still break logic!",
        "Abandon a messy attempt cleanly anytime with `git merge --abort` or `git rebase --abort`."
      ]
    }
  },
  tables: [
    {
      at: 4,
      title: "Merge vs Rebase",
      head: ["", "Merge", "Rebase"],
      rows: [
        ["History shape", "Preserves parallel branches + merge commit", "Straight linear line"],
        ["Rewrites commit hashes?", "No", "Yes"],
        ["Safe on shared branches?", "Yes", "**No** (breaks teammates' branches)"],
        ["Conflict handling", "Resolve once for the merge", "May resolve once per replayed commit"]
      ],
      note: "Many teams rebase locally to keep a feature branch clean, then squash-merge or merge PRs into `main`."
    },
    {
      at: 6,
      title: "Essential Git commands cheat sheet",
      head: ["Task", "Command"],
      rows: [
        ["Check status & diff", "`git status`, `git diff`, `git diff --staged`"],
        ["Create & switch branch", "`git switch -c feat/name`"],
        ["Save temporary edits", "`git stash push -m \"wip\"` / `git stash pop`"],
        ["Find bug-introducing commit", "`git bisect start` → `bad` / `good`"],
        ["Recover 'lost' local commit", "`git reflog`"]
      ],
      note: "If you ever force-push your own rebased branch, use **`--force-with-lease`** instead of `--force` so you don't overwrite someone else's push."
    }
  ],
  more: {
    2: {
      trade: "`git add -p` takes 10 extra seconds and saves your reviewer from wading through accidental whitespace or debug changes."
    },
    6: {
      how: "Inspect the last 5 commits as a clean compact graph in any git repo.",
      lang: "terminal",
      code: "git log --oneline --graph --decorate -n 5",
      see: "One line per commit showing branch labels (`HEAD -> main`, `origin/main`) and merge lines."
    },
    8: {
      trade: "Automated secret scanners (pre-commit hooks + GitHub push protection) catch keys before they ever reach history."
    }
  },
  staff: [
    "Prefer **short-lived branches and feature flags** over long-running feature branches. Merge pain grows exponentially with time spent apart from `main` — shipping unfinished work safely behind a flag lets teams integrate daily.",
    "Treat any committed secret as **compromised immediately**. Step 1 is rotating/revoking it at the provider; step 2 is purging git history and adding push-protection scanning so it never repeats.",
    "`git bisect` finds a regression across 1,000 commits in just **10 steps** (`log2(1000)`), which only works smoothly if the team keeps commits small, atomic and buildable.",
    "Protect `main` with branch-protection rules and required CI checks — and keep those checks **fast** (< 5–10 min). Slow, flaky checks push engineers into workarounds and `--no-verify`."
  ],
  deeper: {
    titles: [
      "Short branches + feature flags",
      "Rotate secrets first, clean second",
      "Atomic commits unlock `git bisect`",
      "Fast, trusted branch protection"
    ],
    next: ["npm-bundlers", "devtools", "test-what"]
  },
  practice: {
    title: "How high-performing teams use Git",
    after: 0,
    points: [
      ["Small PRs (< 300 lines)", "Small diffs get faster, sharper feedback, deploy safely and revert cleanly."],
      ["Squash-merge with clear titles", "Keeps `main` readable with one commit per PR while allowing messy WIP commits during development."],
      ["Use `--force-with-lease`", "Refuses to overwrite remote commits if a teammate pushed to the branch since your last fetch."]
    ]
  },
  senior: {
    layers: {
      title: "Common Git emergencies and safe fixes",
      head: ["Situation", "Wrong move", "Safe fix"],
      rows: [
        ["Bad commit already on `main`", "`git reset --hard` + `push --force`", "`git revert <hash>` and push"],
        ["API key accidentally pushed", "Delete line in a new commit only", "**Rotate key first**, then scrub history"],
        ["Wrongly ran `reset --hard` locally", "Panic and re-clone", "Find SHA in `git reflog` and switch/reset back"],
        ["Need to force-push rebased branch", "`git push --force`", "`git push --force-with-lease`"],
        ["Huge conflict after 3-week branch", "Blindly pick 'Accept all theirs'", "Rebase carefully, test, use smaller branches next time"],
        ["Not sure which commit broke build", "Read 50 PRs by hand", "`git bisect` with an automated test command"]
      ],
      note: "Almost nothing committed in Git is truly gone for 30+ days — `git reflog` is your safety net for local history."
    },
    groups: [
      [
        "Pull request etiquette",
        [
          ["Write the *why*", "Explain context, risk, rollout plan and how you verified it — the diff already shows the *what*."],
          ["Self-review first", "Read your own diff on GitHub before requesting reviewers to catch typos and leftovers."]
        ]
      ]
    ],
    measure: [
      "**PR cycle time & size:** track median diff lines and review wait time.",
      "**CI speed & flake rate:** keep required checks fast so developers trust branch protection.",
      "**Secret scanning:** zero leaked tokens via pre-commit + remote push protection."
    ],
    code: {
      lang: "bash",
      src: "git reflog -n 5\n# Shows recent HEAD movements so you can recover from accidental local resets",
      see: "A timestamped list of commits `HEAD` recently pointed to — even commits dropped by `reset`."
    },
    add: "Senior engineers frame Git around team safety and speed: short-lived branches with feature flags, rotating leaked secrets immediately, atomic buildable commits that enable `git bisect`, and fast trusted branch protection on `main`."
  },
  sources: [
    ["Pro Git book (free official guide)", "https://git-scm.com/book/en/v2"],
    ["GitHub Docs: About pull requests", "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests"],
    ["Git Docs: `git revert` vs `git reset`", "https://git-scm.com/docs/git-revert"]
  ],
  code: `# Start a small piece of work
git switch main
git pull --ff-only
git switch -c fix-price-rounding

# Review what changed, then commit it
git diff
git add -p
git commit -m "Round prices to whole pennies"

# Bring in the latest main, then share the branch
git fetch origin
git merge origin/main
git push -u origin fix-price-rounding

# Undo a commit other people already have (makes a new commit)
git revert HEAD`,
  walk: [
    "`git pull --ff-only` refuses to create an accidental merge commit on `main` if local history diverged.",
    "`git switch -c` creates and moves to a focused branch for this one fix.",
    "`git diff` and `git add -p` let you stage only intended changes hunk by hunk.",
    "`git fetch` + `git merge origin/main` brings in teammates' changes safely before pushing.",
    "`git revert HEAD` creates a new reverse commit so shared history is never rewritten."
  ],
  blocks: {
    main: ["bash", "everyday branch, commit, sync and revert flow"],
    intro: "Learn the safe daily workflow first, then keep these two emergency commands in your pocket.",
    blocks: [
      "main",
      {
        lang: "bash",
        title: "find a regression fast with git bisect",
        src: "git bisect start\ngit bisect bad HEAD          # broken right now\ngit bisect good v1.4.0       # worked in release v1.4.0\n# Git jumps to the midpoint each step until it prints the guilty commit\ngit bisect reset",
        notes: [
          "Across 1,024 commits, binary search needs at most **10 checks** — and you can even run `git bisect run npm test` automatically."
        ]
      },
      {
        lang: "bash",
        title: "push a rebased personal branch safely",
        src: "git fetch origin\ngit rebase origin/main\ngit push --force-with-lease",
        notes: [
          "`--force-with-lease` fails safely if someone else pushed new commits to your branch in the meantime."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "task", label: "What do you need to undo?", options: ["Unsaved edits in one file", "Last commit (NOT pushed yet)", "Last commit (ALREADY pushed to main)", "Pushed branch after rebasing", "Accidentally committed an API key"] }
    ],
    run: v => {
      const m = {
        "Unsaved edits in one file": "<b><code>git restore path/to/file</code></b> — discards unstaged working-tree edits (cannot be undone, check <code>git diff</code> first!).",
        "Last commit (NOT pushed yet)": "<b><code>git reset --soft HEAD~1</code></b> — undoes the commit while keeping all your changes safely staged.",
        "Last commit (ALREADY pushed to main)": "<b><code>git revert HEAD</code></b> — creates a safe new commit that reverses it without rewriting shared history.",
        "Pushed branch after rebasing": "<b><code>git push --force-with-lease</code></b> — updates your personal branch without overwriting a teammate's push.",
        "Accidentally committed an API key": "<b>1. Rotate/revoke the key immediately!</b> 2. Scrub history and enable secret-scanning push protection."
      };
      return m[v.task];
    }
  },
  exercises: [
    [
      "Fetch vs pull",
      "You want to inspect whether teammates pushed to `main` without risking modifying your current files. Which command do you run?",
      "Which command only downloads remote commits?",
      "`git fetch origin` (then inspect with `git log origin/main` or `git diff origin/main`)."
    ],
    [
      "Undo safely on `main`",
      "A commit merged into `main` broke checkout 10 minutes ago and 6 teammates already pulled it. `reset --hard` or `revert`?",
      "Never rewrite commits others already share.",
      "`git revert <commit-sha>` and push — it adds a clean reverse commit with zero force-push needed."
    ],
    [
      "Spot the missing first step on a leaked secret",
      "Someone committed a Stripe secret key and pushes a second commit deleting the line. Is the repo safe?",
      "Think about commit history and bots watching public remotes.",
      "No! The key lives forever in the earlier commit and may already be stolen. **Rotate/revoke it immediately**, then purge history."
    ]
  ],
  myths: [
    ["Deleting a secret in a follow-up commit removes it safely.", "The secret stays in the previous commit forever — always rotate/revoke it first."],
    ["`git pull` and `git fetch` do the same thing.", "`fetch` only downloads changes; `pull` downloads *and* integrates them into your current branch."],
    ["`git revert` rewrites git history.", "`revert` *adds* a brand-new commit cancelling the earlier one; history stays intact."],
    ["`git reset --hard` erases commits permanently with no recovery.", "Committed snapshots usually stay recoverable in `git reflog` for weeks (only *uncommitted* edits are truly lost)."],
    ["Rebasing `main` is fine as long as you force-push quickly.", "Force-pushing a shared branch breaks every teammate's checkout and history."],
    ["Big pull requests are faster because you do only one review.", "Big PRs get slower, shallower reviews and hide bugs; small focused PRs merge far faster."]
  ],
  mistakes: [
    "Running `git push --force` instead of `--force-with-lease`.",
    "Committing stray `.env`, `node_modules` or build outputs because `.gitignore` wasn't checked.",
    "Committing unrelated refactors and bug fixes in one huge PR.",
    "Skipping tests after resolving a merge conflict."
  ],
  say: "A commit is a saved snapshot, and a branch is a movable pointer so I can work safely apart from main. Fetch downloads changes without touching my branch, while pull also brings them in. Merge keeps history as it happened, whereas rebase replays commits linearly — so I only rebase or reset unshared local work, and use revert to undo commits others already have. A conflict just means both sides edited the same lines, and good pull requests stay small and explain why.",
  follow: [
    "On teams I prefer short-lived branches with feature flags over long-running branches that rot into painful merges. If a secret is ever committed I rotate it first before cleaning history, rely on atomic buildable commits so git bisect stays fast, and keep required branch-protection checks quick so nobody bypasses them.",
    ["Difference between `git fetch` and `git pull`?", "`fetch` only downloads remote commits into tracking refs; `pull` fetches and then merges (or rebases) them into your current branch."],
    ["When is `git reset` unsafe?", "Whenever the commits have already been pushed and pulled by teammates — use `git revert` instead."],
    ["What does `git push --force-with-lease` protect against?", "It aborts the push if someone else added commits to the remote branch since your last fetch."],
    ["How does `git bisect` help debug?", "It binary-searches between a known good and known bad commit to pinpoint the regression in `O(log n)` steps."]
  ],
  check: [
    ["Which command downloads remote changes without changing your branch?", "`git fetch`."],
    ["Which command undoes a commit already shared on `main`?", "`git revert <commit>`."]
  ],
  quiz: [
    ["What is a branch in Git under the hood?", "A lightweight movable pointer to a single commit."],
    ["If a secret key is committed and pushed, what must you do *first*?", "Revoke/rotate the secret immediately at the provider."],
    ["What tool helps recover a commit lost after a local `git reset --hard`?", "`git reflog`."],
    ["Which merge strategy rewrites commit hashes?", "`git rebase`."]
  ],
  keys: [
    "Commit = snapshot; Branch = movable pointer; keep PRs small and explain *why*.",
    "`fetch` downloads safely; `pull` downloads + integrates.",
    "`revert` for shared history; `reset` only for local unshared commits.",
    "Merge preserves history; rebase replays it linearly (never on shared branches)."
  ],
  moreKeys: [
    "Short-lived branches + feature flags beat weeks-long branches.",
    "Committed secret? Rotate it FIRST, then clean history."
  ],
  rule: "Never rewrite commits other people share — use `revert` on `main`, small branches daily, and rotate any leaked secret first.",
  portal: {
    good: [
      "`fetch` downloads changes. `pull` downloads them and also brings them into your branch.",
      "Merge keeps history as it happened. Rebase rewrites your commits on top of another branch.",
      "Use `git revert` for a commit others already have. Use `git reset` only on your own unshared work.",
      "A conflict means both sides changed the same lines. Edit to the right result, then commit.",
      "A good pull request is small, does one thing and explains why."
    ],
    code: {
      lang: "bash",
      tags: ["git", "github", "branches", "review"],
      src: "# Start a small piece of work\ngit switch main\ngit pull --ff-only\ngit switch -c fix-price-rounding\n\n# Review what changed, then commit it\ngit diff\ngit add -p\ngit commit -m \"Round prices to whole pennies\"\n\n# Bring in the latest main, then share the branch\ngit fetch origin\ngit merge origin/main\ngit push -u origin fix-price-rounding\n\n# Undo a commit other people already have (makes a new commit)\ngit revert HEAD"
    }
  }
});
