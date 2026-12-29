(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const C = (x, y, label, c = 'f-blue') => `<circle class="${c}" cx="${x}" cy="${y}" r="13"/>${T(x, y + 5, label, 'd-small d-mid')}`;

  registerGuide('git-beyond-basics', {
    schema: 3,
    id: 'git-beyond-basics',
    track: 'js',
    order: 41,
    level: 'Medium',
    title: 'Git beyond the basics: rebase, conflicts, cherry-pick, revert and getting work back',
    concepts: ['git', 'tooling', 'collaboration'],
    verified: '2026-12-29',
    goal: 'After this guide you can choose between merge and rebase, resolve a conflict calmly, move one commit with cherry-pick, undo safely with revert, and find lost work with the reflog.',
    ask: ['What is the difference between **merge** and **rebase**?', 'How do you resolve a **conflict**?', 'When do you use `revert`, `reset` and `cherry-pick`?', 'How do you get back a commit you thought you lost?'],
    plain: 'I can commit, push and open a pull request. But when Git says "conflict" or someone asks me to "rebase and squash", I get nervous. What is going on?',
    start: {
      know: 'You know commits, branches, pull requests and `git status`.',
      need: 'Keep one picture in mind: every commit points to the one before it, and a branch is just a **label** on one commit. Almost every command in this guide moves a label or copies commits. Very little is ever deleted at once.'
    },
    words: [
      ['Commit graph', 'All commits and the arrows from each one to its parent. Branches are labels on commits in this graph.'],
      ['Merge commit', 'A commit with two parents that joins two lines of work.'],
      ['Rebase', 'Copy your commits so they start from a newer commit, as if you had begun your work later.'],
      ['Conflict', 'Two changes to the same lines that Git cannot combine by itself.'],
      ['Revert', 'A new commit that undoes an older commit, without changing history.'],
      ['Reflog', 'A local diary of where your branch labels and HEAD pointed in the last weeks.']
    ],
    big: [
      { figure: 'merge-rebase' },
      'Both end with the same code. They differ in the **history**: merge keeps what really happened, rebase makes a straight line that is easier to read.'
    ],
    lesson: [
      {
        title: 'Merge and rebase',
        body: [
          { word: ['Commit graph', 'You branch from `main` at commit B. While you work, someone adds C to `main`. Now the two lines have split.'] },
          { word: ['Merge commit', '`git merge main` into your branch adds a commit with two parents. Nothing old changes.'] },
          { word: ['Rebase', '`git rebase main` takes your commits, and replays them one by one on top of C. They get new ids, because their parent changed.'] },
          { play: { id: 'history', title: 'Try it: the two histories', task: 'Add a second commit "F2" to the feature list. How do both results change?', js: "const main = ['A', 'B', 'C'];          // C came after you branched\nconst feature = ['F1'];                 // your work, started from B\n\nconst merged = [...main, ...feature, 'M (merge of C and F1)'];\nconst rebased = [...main, ...feature.map(c => c + \"'\")];   // copies with new ids\n\nconsole.log('merge :', merged.join(' -> '));\nconsole.log('rebase:', rebased.join(' -> '));" } },
          { think: { q: 'Your branch is already pushed, and a teammate works on it too. Should you rebase it?', a: 'Not without asking. Rebase makes new commits, so their copy no longer matches. Merge `main` in instead, or agree first and push with `--force-with-lease`.' } }
        ]
      },
      {
        title: 'Resolve a conflict',
        body: [
          { word: ['Conflict', 'You and `main` both changed the same line. Git stops, marks the file, and waits for you to decide.'] },
          { code: { label: 'what a conflicted file looks like', lang: 'text', src: "<<<<<<< HEAD\nconst limit = 20;\n=======\nconst limit = 50;\n>>>>>>> feature/bigger-pages", notes: ['Above `=======` is the side you are on. Below it is the side that comes in.', 'You are not choosing a winner. You write the correct final code, which may mix both.'] } },
          { ordered: ['Run `git status` to see which files have conflicts.', 'Open each file, write the right code, and delete the three marker lines.', 'Run the tests, because code that combines both sides can still be wrong.', '`git add` the fixed files, then `git rebase --continue` or `git commit` for a merge.', 'If it gets messy, `git rebase --abort` or `git merge --abort` puts everything back as it was.'] },
          { think: { q: 'During a rebase of five commits, you get the same conflict three times. Why?', a: 'Rebase replays commits one by one, and each one that touches the line conflicts again. Squashing your commits first, or merging, means solving it once.' } }
        ]
      },
      {
        title: 'Clean up your own commits',
        body: [
          '"Squash your commits" means turning several small commits, such as "fix typo" and "wip", into one clear commit before merging.',
          { code: { label: 'interactive rebase', lang: 'bash', src: "git rebase -i main\n# An editor opens with one line per commit:\n# pick a1b2 Add filter panel\n# pick c3d4 wip\n# pick e5f6 fix typo\n# Change the second and third word pick to squash (or s), save and close.", notes: ['**`squash`** melts a commit into the one above it. **`reword`** only changes the message. **`drop`** removes it.', 'Do this on your own branch before others build on it. Many teams simply use the "squash and merge" button instead.'] } },
          { think: { q: 'Why do teams care about clean commits at all?', a: 'A clear history makes `git log`, `git blame` and finding bugs with `git bisect` much easier. One commit per idea can also be reverted alone.' } }
        ]
      },
      {
        title: 'Undo: revert, reset and restore',
        body: [
          { word: ['Revert', '`git revert <id>` adds a new commit that does the opposite of the old one. History stays as it is, so it is safe on shared branches like `main`.'] },
          { table: { title: 'Which undo?', head: ['Situation', 'Command'], rows: [['a bad commit is already on main', '`git revert <id>`'], ['undo your last local commit, keep the changes', '`git reset --soft HEAD~1`'], ['throw away your last local commit completely', '`git reset --hard HEAD~1`'], ['throw away changes in one file', '`git restore path/to/file`'], ['put work aside for a moment', '`git stash`, later `git stash pop`']] } },
          { word: ['Reflog', 'Even after `reset --hard`, the old commit still exists for a while. `git reflog` lists where HEAD has been, so you can find its id and bring it back.'] },
          { code: { label: 'getting a lost commit back', lang: 'bash', src: "git reflog\n# e5f6 HEAD@{0}: reset: moving to HEAD~1\n# 9a8b HEAD@{1}: commit: Add filter panel   <- the lost one\ngit branch rescue 9a8b", notes: ['A new branch on the old id keeps the commit safe. Then merge or cherry-pick it where you need it.', 'The reflog is only on your machine, and old entries are cleaned up after some weeks.'] } },
          { think: { q: 'Why is `reset --hard` on `main` and a force push a bad idea?', a: 'Everyone else still has the old commits. Their next pull gets confusing, and work can be lost. On shared branches, revert instead.' } }
        ]
      },
      {
        title: 'Move one commit, find one bug',
        body: [
          '`git cherry-pick <id>` copies one commit onto the branch you are on. It fits a hotfix: the fix is on `main`, and you also need it on the release branch.',
          { stepper: 'cherry' },
          '`git bisect` finds the commit that broke something. You mark one good and one bad commit, and Git checks out the middle one for you to test, halving the range each time.',
          { play: { id: 'bisect', title: 'Try it: how many steps does bisect need?', task: 'Change `commits` to 1000. How many tests does it take?', js: "const commits = 64;\nconst firstBad = 41;          // the commit that broke the page\nlet good = 0, bad = commits - 1, steps = 0;\n\nwhile (bad - good > 1) {\n  const mid = Math.floor((good + bad) / 2);\n  steps++;\n  if (mid >= firstBad) bad = mid; else good = mid;\n  console.log('test', mid, mid >= firstBad ? 'bad' : 'good');\n}\nconsole.log('first bad commit:', bad, 'after', steps, 'tests');" } },
          { think: { q: 'Why does bisect need so few steps for a thousand commits?', a: 'Each test cuts the range in half. Ten halvings take 1,000 commits down to one.' } }
        ]
      }
    ],
    deeper: [
      { title: 'force-with-lease', body: [
        'After a rebase you must force push your own branch. `git push --force-with-lease` refuses if someone else pushed in the meantime, so you cannot wipe their work by accident.'
      ] },
      { title: 'Automating bisect', body: [
        '`git bisect run npm test` lets Git run the test at each step and mark good or bad by itself.'
      ] }
    ],
    walk: [
      'A common daily flow: bring your branch up to date before review, and clean it up.',
      { lines: { title: 'Update a feature branch with rebase', lang: 'bash', rows: [
        ['git fetch origin', 'Get the newest commits without changing your files.'],
        ['git rebase origin/main', 'Replay your commits on top of the newest main.'],
        ['# fix conflicts, git add, git rebase --continue', 'Solve each conflict as it comes.'],
        ['npm test', 'Check that the combined code still works.'],
        ['git push --force-with-lease', 'Update your pull request safely.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Rebasing a branch that others also push to.', right: 'Merge main in, or agree first and use `--force-with-lease`.' },
      { wrong: 'Keeping both sides of a conflict without reading them.', right: 'Write the correct final code, then run the tests.' },
      { wrong: '`reset --hard` and force push on main to undo a bad commit.', right: 'Use `git revert` on shared branches.' },
      { wrong: 'Thinking a reset commit is gone forever.', right: 'Look in `git reflog` and put a branch on it.' },
      { wrong: 'Plain `--force` after a rebase.', right: 'Use `--force-with-lease`, which refuses to overwrite new work.' }
    ],
    say: [
      'A branch is a label on a commit. Merge joins two lines with a merge commit and keeps history as it happened. Rebase replays my commits on a newer base with new ids, giving a straight line, so I only rebase branches that nobody else builds on and then push with force-with-lease.',
      'For a conflict I read both sides, write the correct final code, remove the markers, run the tests, add the files and continue. Abort puts everything back if I need to start again.',
      'On shared branches I undo with revert, which adds an opposite commit. Locally I can use reset or stash, and if something seems lost the reflog has the old commit ids. cherry-pick copies one commit, for example a hotfix to a release branch, and bisect finds the commit that broke something by halving the range.'
    ],
    follow: [
      ['What is a fast-forward merge?', 'When main has no new commits, Git just moves the main label to your last commit. No merge commit is needed.'],
      ['What does `git stash` do with new files?', 'By default it stashes only tracked changes. Use `git stash -u` to include new files.'],
      ['What is the difference between `reset --soft` and `--hard`?', 'Soft moves the branch back and keeps your changes staged. Hard also throws the changes away.'],
      ['How do you change the message of the last commit?', '`git commit --amend`, before you push it.']
    ],
    quiz: [
      ['Which one changes commit ids: merge or rebase?', 'Rebase.'],
      ['How do you undo a commit that is already on main?', '`git revert <id>`.'],
      ['What does `git rebase --abort` do?', 'It stops the rebase and puts the branch back as it was.'],
      ['Which command copies one commit to another branch?', '`git cherry-pick <id>`.'],
      ['Where do you find a commit after `reset --hard`?', 'In `git reflog`.'],
      ['Why `--force-with-lease`?', 'It refuses to push if someone else changed the branch.']
    ],
    takeaways: [
      'A branch is a label. Most commands move labels or copy commits.',
      'Merge keeps history, rebase straightens it with new commit ids.',
      'Resolve conflicts by writing the correct code, then test.',
      'Revert on shared branches, reset only on your own.',
      'The reflog finds lost work. Bisect finds the bad commit.'
    ],
    figures: [
      {
        id: 'merge-rebase', viewBox: '0 0 360 200', title: 'Merge and rebase',
        desc: 'Top: commits A, B, C on main, and F1 from B on a branch, joined by a merge commit M. Bottom: A, B, C, then a copy of F1 on top of C in one straight line.',
        caption: 'Same code at the end, different history.',
        svg: `${T(30, 20, 'merge', 'd-bold')}${C(40, 50, 'A')}${C(90, 50, 'B')}${C(140, 50, 'C')}${C(140, 90, 'F1', 'f-green')}${C(200, 70, 'M', 'f-yellow')}${A('M53 50 H76')}${A('M103 50 H126')}${A('M100 60 L128 84')}${A('M153 54 L188 66')}${A('M153 88 L188 74')}${T(30, 130, 'rebase', 'd-bold')}${C(40, 160, 'A')}${C(90, 160, 'B')}${C(140, 160, 'C')}${C(190, 160, "F1'", 'f-green')}${A('M53 160 H76')}${A('M103 160 H126')}${A('M153 160 H176')}`
      }
    ],
    steppers: [
      {
        id: 'cherry', viewBox: '0 0 360 130', title: 'Cherry-pick a hotfix',
        desc: 'A fix commit X is on main. The release branch needs it. cherry-pick copies X as a new commit on the release branch.',
        svg: `<g class="step-frame" data-caption="The fix is commit X on main. The release branch does not have it.">${C(60, 40, 'B')}${C(120, 40, 'X', 'f-green')}${T(220, 45, 'main', 'd-dim d-small d-mid')}${C(60, 95, 'R1')}${T(220, 100, 'release', 'd-dim d-small d-mid')}</g><g class="step-frame" data-caption="On the release branch, git cherry-pick X makes a copy, X'. main is unchanged.">${C(60, 40, 'B')}${C(120, 40, 'X', 'f-green')}${T(220, 45, 'main', 'd-dim d-small d-mid')}${C(60, 95, 'R1')}${C(120, 95, "X'", 'f-green')}${A('M73 95 H106')}${T(220, 100, 'release', 'd-dim d-small d-mid')}</g>`
      }
    ],
    demos: [],
    prereqs: [['git-basics', 'commits, branches and pull requests']],
    related: ['eslint-prettier-husky', 'shipping-safely', 'monorepos', 'staff-incident-blameless-postmortem'],
    staff: [
      'Write down the team rule: squash and merge, or rebase and merge.',
      'Protect main, so nobody can force push to it.',
      'Teach revert as the default undo for anything already merged.'
    ],
    sources: [
      ['Pro Git: Rebasing', 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing'],
      ['Git: git-revert', 'https://git-scm.com/docs/git-revert'],
      ['Git: git-reflog', 'https://git-scm.com/docs/git-reflog'],
      ['Git: git-bisect', 'https://git-scm.com/docs/git-bisect'],
      ['Git: git-push, force-with-lease', 'https://git-scm.com/docs/git-push']
    ],
    portal: {
      good: ['Merge joins histories with a merge commit; rebase replays commits on a new base with new ids, so only rebase branches nobody else uses and push with --force-with-lease.', 'Resolve conflicts by writing the final code and testing; revert on shared branches, reset locally; reflog recovers lost commits; cherry-pick copies one commit; bisect halves the range to find a bad commit.'],
      code: { lang: 'bash', tags: ['git'], src: "git fetch origin && git rebase origin/main\ngit push --force-with-lease\ngit revert <id>\ngit reflog" }
    }
  });
})();
