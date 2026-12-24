(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text', m0 = 'd-mono d-small';
  // One commit as a small chip with its short hash.
  const C = (x, y, h, k = 'f-blue') => B(x, y, 90, 34, k, [h, M]);
  // One stepper frame: the baking line of the recipe in three places.
  const fr = (cmd, sam, hub, rosa) => {
    const col = (x, title, sub, [k, ...lines]) => `${T(x + 112, 46, title, 'd-bold d-mid')}${T(x + 112, 64, sub, 'd-dim d-small d-mid')}${B(x, 76, 224, 128, k, ...lines.map(l => [l, m0]))}`;
    return `${T(360, 20, cmd, 'd-mono d-mid')}${col(8, 'Sam’s laptop', 'branch longer-bake', sam)}${col(248, 'GitHub', 'branch main (origin)', hub)}${col(488, 'Rosa’s laptop', 'branch main', rosa)}`; };
  const old = 'Bake at 240 C for 40 minutes.', samL = 'Bake at 220 C for 45 minutes.', rosaL = 'Bake at 230 C for 40 minutes.', both = 'Bake at 230 C for 45 minutes.';

  registerGuide('git-basics', {
    schema: 2,
    id: 'git-basics', track: 'web', order: 12, level: 'Easy',
    title: 'Git and GitHub: commits, branches, merges and pull requests',
    concepts: ['git', 'github', 'branches', 'review'],
    verified: '2026-12-24',
    goal: 'A village bakery keeps its recipe book as text files. Rosa, the baker, Sam, the apprentice, and Ife from the shop all write in it. By the end of this guide you will be able to save work in clear steps, try an idea on a side branch, bring in the work of others, settle a conflict, take back a mistake safely, ask for a review, and deal with a password that ended up in the history.',
    question: ['Git and GitHub: commits, branches, merges and pull requests.'],
    ask: [
      'What is a **commit**, and what is a **branch**?',
      'What is the difference between **`git fetch`** and **`git pull`**?',
      'When do you **merge** and when do you **rebase**?',
      'How do you undo a commit that is **only on your machine**, and one that is **already pushed**?',
      'What makes a good **pull request**, and what do you do if a **secret** was committed?'
    ],
    plain: 'Several people change the same files. How do we keep every version, work without getting in each other\'s way, put the work together, and go back when something goes wrong?',
    expects: [
      'That you have a **picture in your head**: snapshots that point to their parents, and names that point to snapshots.',
      'That you know which commands only **read or add**, and which can **throw work away**.',
      'That you never **rewrite history that others already have**, and can say why.',
      'That you solve a conflict by deciding **what is right**, not by picking a side blindly.',
      'That you react to a leaked secret by **revoking it first**, before you tidy the history.'
    ],
    words: [
      ['Repository', 'A project folder together with its whole history. The history is kept in a hidden folder called `.git`.'],
      ['Working tree', 'The files as they are on your disk at this moment, the ones you open and edit.'],
      ['Staging area', 'The list of what will go into the next commit. It is also called the **index**.'],
      ['Commit', 'A saved snapshot of all files that Git tracks, with a message, an author, a time and a parent.'],
      ['Hash', 'The long identifier of a commit, such as `a5965e2…`. It is calculated from the content of the commit.'],
      ['Parent', 'The commit that came directly before. A merge commit has two parents.'],
      ['Branch', 'A name that points to one commit and moves forward when you commit.'],
      ['`HEAD`', 'Git\'s note of where you are now, normally the name of your current branch.'],
      ['Remote', 'Another copy of the repository that you exchange commits with. The usual name is `origin`.'],
      ['`origin/main`', 'Your local memory of where `main` was on the remote when you last spoke to it.'],
      ['Merge', 'Joining the work of two branches.'],
      ['Rebase', 'Making your commits again on top of another commit. The new ones get new hashes.'],
      ['Conflict', 'Both sides changed the same place, so Git stops and asks a person to decide.'],
      ['Pull request', 'A page on GitHub that asks: please review my branch and merge it.']
    ],
    prereqs: [['html-basics', 'saving plain text files with an editor'], ['js-basics', 'typing commands and reading what comes back']],
    analogy: {
      title: 'the box of dated photographs',
      paras: [
        'Rosa has a ring binder with the recipes. Whenever a recipe is good, she photographs **every page**, writes on the back "salt is now 11 g", the date and her name, and also "comes after photo number so and so". The photo goes into a box, and nothing in the box is ever painted over.',
        'On the fridge there are a few sticky notes with names, such as "main" or "Sam\'s rye idea". Each note points to one photo. A new photo means: move the note. The binder that you scribble in is the **working tree**, the pages you have laid out for the next photo are the **staging area**, and the box is the **repository**.'
      ]
    },
    figures: [
      {
        id: 'places', viewBox: '0 0 720 214', title: 'Where Rosa\'s two changes are, just after git add sourdough.txt',
        desc: 'Four boxes from left to right. The working tree has sourdough.txt with 11 grams of salt and buns.txt with 3 spoons of cinnamon. The staging area has 11 grams and 2 spoons. The repository has 10 grams and 2 spoons. The remote on GitHub has 10 grams and 2 spoons. Arrows are labelled git add, git commit and git push.',
        caption: 'Each command moves a change **one box to the right**. Rosa has staged the salt, and the cinnamon is still only on her disk.',
        svg: `${[['working tree', 'the files on disk', 'f-yellow', '11 g salt', '3 spoons'], ['staging area', 'the next commit', 'f-orange', '11 g salt', '2 spoons'], ['repository', 'commits, in .git', 'f-green', '10 g salt', '2 spoons'], ['origin', 'on GitHub', 'f-blue', '10 g salt', '2 spoons']].map(([a, b, k, s, c], i) => { const x = 8 + i * 188; return `${T(x + 70, 22, a, 'd-bold d-mid')}${T(x + 70, 40, b, S + ' d-mid')}${B(x, 52, 140, 108, k, ['sourdough.txt', S], [s, s0], ['buns.txt', S], [c, s0])}`; }).join('')}
          ${[0, 1, 2].map(i => A(`M${152 + i * 188} 106 H${192 + i * 188}`, '-good')).join('')}${['git add', 'git commit', 'git push'].map((c, i) => T(172 + i * 188, 192, c, M + ' d-mid')).join('')}`
      },
      {
        id: 'commit', viewBox: '0 0 720 272', title: 'Two commits and the files they describe',
        desc: 'Commit cf0d2a4, with the message Add sourdough and buns, has no parent. Commit a5965e2, with the message Use 11 g salt in the sourdough, has cf0d2a4 as its parent. The name main points to a5965e2. Below, the first commit refers to the sourdough file with 10 grams of salt, the second to the file with 11 grams, and both refer to the same buns file.',
        caption: 'A commit is a **complete snapshot** plus a pointer to its parent. A file that did not change is stored once and used by both.',
        svg: `${B(588, 6, 124, 30, 'f-yellow', ['HEAD → main', m0])}${A('M650 36 V58', '-good')}${B(12, 60, 300, 82, 'f-blue', ['commit cf0d2a4', M], ['Add sourdough and buns', s0], ['no parent: the first one', S])}${B(408, 60, 300, 82, 'f-blue', ['commit a5965e2', M], ['Use 11 g salt in the sourdough', s0], ['parent cf0d2a4, by Rosa', S])}${A('M408 101 H318')}${T(360, 90, 'parent', S + ' d-mid')}
          ${B(12, 206, 180, 56, 'f-grey', ['sourdough.txt', m0], ['10 g salt', s0])}${B(270, 206, 180, 56, 'f-green', ['buns.txt', m0], ['one copy, shared', S])}${B(528, 206, 180, 56, 'f-grey', ['sourdough.txt', m0], ['11 g salt', s0])}
          ${A('M80 142 V200')}${A('M250 142 L320 200')}${A('M470 142 L400 200')}${A('M640 142 V200')}`
      },
      {
        id: 'merge', viewBox: '0 0 720 300', title: 'Two kinds of merge',
        desc: 'Above, a fast-forward. Sam had no commits of his own, so the name main simply moves from cf0d2a4 forward to a5965e2. Below, a merge commit. After a5965e2 there are two lines: e1054b6 with the scones on main and e55274e with the rye loaf on the branch rye-loaf. The merge commit 89a88dc has both as its parents. Arrows point from each commit to its parent.',
        caption: 'If only one side has new commits, the name just **moves on**. If both have, a new commit with **two parents** joins them.',
        svg: `${T(12, 22, 'fast-forward: Sam pulls', 'd-title')}${C(60, 44, 'cf0d2a4', 'f-grey')}${C(220, 44, 'a5965e2')}${A('M220 61 H156')}${T(105, 100, 'main was here', S + ' d-mid')}${T(265, 100, 'main is here now', 'd-good d-small d-mid')}${T(360, 66, 'no new commit', S)}
          ${L('M12 122 H708')}${T(12, 148, 'merge commit: Rosa merges rye-loaf', 'd-title')}${C(60, 204, 'a5965e2', 'f-grey')}${C(280, 164, 'e1054b6')}${C(280, 244, 'e55274e', 'f-purple')}${C(520, 204, '89a88dc', 'f-green')}
          ${A('M280 182 L156 214')}${A('M280 260 L156 228')}${A('M520 214 L376 182')}${A('M520 228 L376 260')}${T(325, 217, 'Ife: scones', S + ' d-mid')}${T(325, 297, 'Sam: rye loaf', S + ' d-mid')}${T(565, 190, 'main', 'd-good d-mid')}${T(565, 258, 'two parents', S + ' d-mid')}`
      },
      {
        id: 'rebase', viewBox: '0 0 720 262', title: 'Ife rebases her branch',
        desc: 'Before: from 48f3f4a there are two commits side by side, cb810ca with the scone allergens on main and 7a9ce45 with the bun allergens on the branch allergens. After: the commits form one line, 48f3f4a, cb810ca, and a new commit a13fd07 which contains the same change as 7a9ce45. The old commit 7a9ce45 is no longer on the branch.',
        caption: 'Rebase does not move a commit. It **makes a new copy** with a new parent and therefore a new hash.',
        svg: `${T(12, 22, 'before', 'd-title')}${C(40, 56, '48f3f4a', 'f-grey')}${C(230, 36, 'cb810ca')}${C(230, 90, '7a9ce45', 'f-purple')}${A('M230 56 L136 68')}${A('M230 104 L136 80')}${T(340, 58, 'main (Rosa, scones)', s0)}${T(340, 112, 'allergens (Ife, buns)', s0)}
          ${L('M12 142 H708')}${T(12, 168, 'after git rebase origin/main', 'd-title')}${C(40, 184, '48f3f4a', 'f-grey')}${C(230, 184, 'cb810ca')}${C(420, 184, 'a13fd07', 'f-purple')}${A('M230 201 H136')}${A('M420 201 H326')}${T(528, 206, 'allergens', 'd-good')}${B(420, 228, 90, 30, 'f-none d-dash', ['7a9ce45', 'd-mono d-dim'])}${T(522, 248, 'old copy, only in the reflog', S)}`
      },
      {
        id: 'secret', viewBox: '0 0 720 210', title: 'Deleting the file does not delete it from history',
        desc: 'Three commits in a row. 945c638 is the revert. 96093c4 adds the file order.env containing a key. f62cf97 removes the file. The name main points to f62cf97. Although the newest commit has no order.env, the middle commit still contains the key and anyone with the repository can read it.',
        caption: 'The newest snapshot is clean, but the **older snapshot is still in the box**. So the key must be revoked.',
        svg: `${[['945c638', 'the revert', 'f-grey'], ['96093c4', 'adds order.env', 'f-red'], ['f62cf97', 'removes order.env', 'f-blue']].map(([h, t, k], i) => `${B(20 + i * 250, 40, 180, 56, k, [h, M], [t, s0])}`).join('')}${A('M270 68 H206')}${A('M520 68 H456')}${T(610, 24, 'main', 'd-good d-mid')}
          ${A('M360 96 V128', '-bad')}${B(190, 132, 340, 58, 'f-red', ['git show 96093c4:order.env', m0], ['MILL_KEY=demo-only-not-a-real-key', m0])}${T(610, 138, 'no such file here', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'conflict', viewBox: '0 0 720 216', title: 'One conflict, from start to finish',
      desc: 'Seven frames showing the baking line of the sourdough recipe on Sam\'s laptop, on GitHub and on Rosa\'s laptop. All start at 240 degrees for 40 minutes. Sam changes it to 220 degrees for 45 minutes, Rosa to 230 degrees for 40 minutes and pushes. Sam fetches and merges, gets conflict markers, edits the line to 230 degrees for 45 minutes, and commits the merge.',
      svg: `<g class="step-frame" data-caption="Step 1: everybody has the same commit, 89a88dc. The sourdough is baked at 240 C for 40 minutes.">${fr('start', ['f-grey', old], ['f-grey', old], ['f-grey', old])}</g>
        <g class="step-frame" data-caption="Step 2: Sam thinks the crust gets too dark. On his branch longer-bake he writes 220 C for 45 minutes and commits (9ceaff4).">${fr('git commit -am "Bake the sourdough longer"', ['f-yellow', samL], ['f-grey', old], ['f-grey', old])}</g>
        <g class="step-frame" data-caption="Step 3: Rosa changes the same line to 230 C, commits (164788c) and pushes. Sam does not know this yet.">${fr('git push      (on Rosa’s laptop)', ['f-yellow', samL], ['f-blue', rosaL], ['f-blue', rosaL])}</g>
        <g class="step-frame" data-caption="Step 4: Sam runs git fetch. He now has Rosa’s commit, and origin/main points to it. His own file has not changed at all.">${fr('git fetch      (on Sam’s laptop)', ['f-yellow', samL, '', 'origin/main: 164788c'], ['f-blue', rosaL], ['f-blue', rosaL])}</g>
        <g class="step-frame" data-caption="Step 5: Sam runs git merge origin/main. The same line was changed on both sides, so Git stops and writes both versions into the file, between markers.">${fr('git merge origin/main', ['f-red', '&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD', samL, '=======', rosaL, '&gt;&gt;&gt;&gt;&gt;&gt;&gt; origin/main'], ['f-blue', rosaL], ['f-blue', rosaL])}</g>
        <g class="step-frame" data-caption="Step 6: Sam and Rosa agree on a third version: Rosa’s temperature with Sam’s time. Sam edits the line and removes all three markers.">${fr('edit sourdough.txt', ['f-orange', both], ['f-blue', rosaL], ['f-blue', rosaL])}</g>
        <g class="step-frame" data-caption="Step 7: git add marks the file as solved, and git commit creates the merge commit 301ad43 with two parents. Nothing of either side was lost.">${fr('git add sourdough.txt; git commit', ['f-green', both, '', 'commit 301ad43', 'parents 9ceaff4, 164788c'], ['f-blue', rosaL], ['f-blue', rosaL])}</g>`
    }],
    bigPicture: [
      'Git is a program on your computer that records versions of a folder. **GitHub** is a website that stores a copy and adds tools for teamwork.',
      'Three people work on the recipe book. Each of them has a **complete copy** with the whole history. Each saves commits at home and exchanges them through GitHub. For every command, ask: **which box** does it change (your files, the staging area, your repository or the remote), and does it **add** something or **remove** something?',
      { figure: 'places' }
    ],
    stepsIntro: ['The commands and messages here come from a practice repository with Git 2.54, where a second folder on the disk played the part of GitHub. Your hashes will differ, because they depend on author and time as well as files.'],
    steps: [
      {
        title: 'make a repository and save the first snapshot',
        body: [
          'Rosa opens a terminal in the folder with the recipes and runs `git init -b main`. Now there is a hidden folder `.git`, and nothing else has happened. No file is saved yet.',
          'Saving takes two commands. `git add` puts a file into the **staging area**, and `git commit` writes what is there into the repository. Why two? You often change several things and want to save them separately.',
          'Later Rosa changes the salt in the sourdough from 10 g to 11 g, and at the same time tries 3 spoons of cinnamon in the buns instead of 2. She is not sure about the cinnamon. So she stages only the salt. `git status --short` then shows two columns in front of each name: the left one is the staging area, the right one the working tree. `M ` for `sourdough.txt` means "changed and staged", and ` M` for `buns.txt` means "changed, not staged".',
          'Before committing, look at what you are about to save. `git diff` shows changes that are **not** staged (the cinnamon), and `git diff --staged` shows what **will** be committed (the salt).',
          { callout: { kind: 'warn', paras: ['Do not use `git add .` without looking. It adds every new and changed file below the current folder, including passwords, notes to yourself and large photos. A file called `.gitignore` lists names that Git should leave alone. It does not affect files that Git already tracks.'] } }
        ]
      },
      {
        title: 'understand what a commit is',
        body: [
          'A commit is not a list of changes. It is a **snapshot of the whole project** at one moment. You can see this with a command that prints the raw commit:',
          '`git cat-file -p HEAD` shows a line `tree 9607d32…` (the snapshot), a line `parent cf0d2a4…` (the commit before), the author, the committer and the message. A "changed line" is something Git calculates by comparing two snapshots.',
          { figure: 'commit' },
          'The **hash** is calculated from all of this: snapshot, parent, author, time and message. Change any one of them and you get a different commit with a different hash. So a commit can never be edited. `git commit --amend` and `git rebase` really make **new** commits.',
          'Because each commit names its parent, the commits form a chain. That chain is the history.',
          'For the message, write one short line that completes "This commit will…", such as "Use 11 g salt in the sourdough". Explain **why** underneath if it is not obvious.'
        ]
      },
      {
        title: 'work on a branch',
        body: [
          'Sam wants to add a rye loaf. He does not want a half-finished recipe on `main`, the version that the bakery bakes from. So he runs `git switch -c rye-loaf`.',
          'A **branch is a name that points to one commit**. In the folder `.git` of a new repository, it is usually a tiny file with one hash in it. `cat .git/refs/heads/main` in Rosa\'s folder prints `a5965e2a417f…`. Creating a branch copies no recipes.',
          '`HEAD` says where you are. `cat .git/HEAD` prints `ref: refs/heads/main`, which means "on the branch main". When you commit, the new commit gets the current one as its parent, and then **the current branch name moves forward** to it.',
          '`git switch main` takes you back: Git changes the files in your folder to match the snapshot of `main`. `rye.txt` disappears from the folder, but it is safe in the commit on `rye-loaf`. Git refuses to switch if that would overwrite uncommitted changes.',
          { callout: { kind: 'version', paras: ['Older guides use `git checkout` for this. It still works, but it does several different jobs. `git switch` (change branch) and `git restore` (bring back files) are clearer. Without a setting, Git 2.x names the first branch `master`, which is why the command above says `-b main`. The planned Git 3.0 is to use `main`.'] } }
        ]
      },
      {
        title: 'share work: push, fetch and pull',
        body: [
          'Rosa tells her repository where the shared copy is with `git remote add origin <address>`, and sends her commits with `git push -u origin main`. `-u` remembers the connection for later. Sam and Ife each run `git clone <address>` and get the whole history.',
          'Rosa pushes the salt change. Sam\'s computer knows nothing about it, because Git never contacts the remote on its own. Sam runs `git fetch`. This **downloads** the new commit and moves the name `origin/main`. It does not touch his files or his branch `main`. `git status` now says: "Your branch is behind \'origin/main\' by 1 commit, and can be fast-forwarded." His `sourdough.txt` still says 10 g.',
          'He can look first with `git log --oneline main..origin/main`, which lists the commits that he does not have. Then `git pull --ff-only` brings them into his branch. **`git pull` is `git fetch` followed by an integration step.** With `--ff-only`, that step only moves the branch name forward, and stops with an error if you have commits of your own too. Then you choose a method.',
          'The other direction has the same guard. If the remote has commits that you do not have, `git push` is **rejected**, with the words "Updates were rejected". Fetch, integrate, and push again. Do not reach for `--force`, which tells the remote to take your version and to drop the commits of the others.'
        ]
      },
      {
        title: 'bring branches together: merge or rebase',
        body: [
          'Sam pushes `rye-loaf`, and meanwhile Ife pushes the scones to `main`. Now both sides have something new. Rosa merges.',
          { figure: 'merge' },
          'In a **fast-forward**, the branch you are on has nothing new, so Git just moves its name to the other commit. In a real **merge**, Git finds the last common commit (here `a5965e2`), looks at what each side changed since then, combines both sets of changes, and records the result in a commit with two parents. Git says "Merge made by the \'ort\' strategy", where `ort` is the name of its method.',
          'There is a second way. Ife has one commit on her branch `allergens` that she has **not pushed**, and Rosa has pushed a new commit to `main`. Ife runs `git fetch` and then `git rebase origin/main`. Git takes her change and applies it again on top of Rosa\'s commit.',
          { figure: 'rebase' },
          { table: { title: 'Merge and rebase side by side', head: ['Question', '`merge`', '`rebase`'], rows: [['What happens to existing commits?', 'They stay as they are', 'Yours are copied, with new hashes'], ['What does the history look like?', 'Shows that work happened side by side', 'One straight line'], ['Conflicts', 'Solved once, in the merge', 'Can appear for each copied commit'], ['Safe on a branch that others use?', 'Yes', 'No']], note: 'For Ife, both would give the same files, with a different history.' } },
          { callout: { kind: 'warn', paras: ['**Do not rebase commits that others already have**, and never rebase `main`. Their repositories still contain the old commits, so the next merge brings them back as duplicates, and everyone has to repair their branch by hand.', 'After rebasing a branch of your own that was already pushed, a normal push is rejected. `git push --force-with-lease` overwrites the remote branch only if it is still where your `origin/...` name says it is. But careful: if you have run `git fetch` since a colleague pushed, the name is up to date, and the command **will** overwrite their commit. Look before you force.'] } }
        ]
      },
      {
        title: 'solve a conflict',
        body: [
          'Git can combine changes in different places. It cannot decide between two versions of **the same lines**. Then it stops and reports `CONFLICT (content): Merge conflict in sourdough.txt`.',
          { stepper: 'conflict' },
          'In the file, the part between `<<<<<<< HEAD` and `=======` is the version of the branch you are on. The part between `=======` and `>>>>>>>` is the version that is coming in. In a **rebase** the sides feel swapped: `HEAD` is the branch you move onto.',
          'The markers are ordinary text. Your job is to make the file **right**: keep one side, the other, or write something new, and delete all three marker lines. Then run `git add` on the file to say "solved", and `git commit` (after a rebase conflict, `git rebase --continue`).',
          'If you get lost, `git merge --abort` or `git rebase --abort` takes you back to the state before you started. Commit your own work before you merge.',
          { callout: { kind: 'warn', paras: ['No conflict does not mean no problem. If Sam changes the oven temperature in one recipe and Rosa adds a line elsewhere that says "bake like the sourdough", Git merges happily and the result can still be wrong. Read the result and run any tests.'] } }
        ]
      },
      {
        title: 'undo safely',
        body: [
          'Before you undo anything, ask: **where is the mistake?** On your disk, in your own commit, or in a commit that others have?',
          { table: { title: 'Four ways back', head: ['Situation', 'Command', 'What it does'], rows: [['Unstaged edit that you do not want', '`git restore rye.txt`', 'Replaces the file with the staged or committed version. The edit is **gone**'], ['Staged by mistake', '`git restore --staged rye.txt`', 'Takes it out of the staging area, keeps the edit'], ['Commit not yet pushed', '`git reset --soft HEAD~1`', 'Moves the branch back one commit, keeps the change staged'], ['Commit already pushed', '`git revert HEAD`', 'Adds a **new** commit that does the opposite']], note: '`HEAD~1` means "the commit before the current one".' } },
          '`git reset --hard HEAD~1` also moves the branch back, but it throws away the changes in the working tree and the staging area as well. Uncommitted edits to tracked files are lost for good. Committed work is safer. Sam commits "Use 120 g starter in the rye loaf" (`5c0be77`) and then runs a hard reset. The recipe says 150 g again. But `git reflog` keeps a diary of where `HEAD` has been:',
          '`5c0be77 HEAD@{1}: commit: Use 120 g starter in the rye loaf`',
          'So `git reset --hard HEAD@{1}` brings the commit back. The diary exists only on your own machine and is not kept for ever: by default Git may delete entries after 90 days, and after 30 days for commits that are no longer part of the branch.',
          'Now the shared case. Ife pushes "Halve the sugar in the buns" (80 g to 40 g), and the morning batch is flat and sad. Rosa runs `git pull` and then `git revert HEAD`. This creates `945c638`, a commit that sets the sugar back to 80 g. Everyone receives the correction with a normal pull.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Ask for a review: the pull request' },
      'On GitHub, Sam does not merge his rye loaf himself. He pushes the branch and opens a **pull request**: "please merge `rye-loaf` into `main`". Rosa can comment on single lines, ask for changes and approve. Further pushes to the branch appear in the same pull request.',
      'A good pull request is **small** and does **one thing**. It says what changes, why, how you tried it and where to look. For Sam: "Add a rye loaf. Customers asked for one. I baked it once at 220 C for 50 minutes; please check the amount of water." Read your own difference first.',
      'GitHub offers three ways to merge. **Create a merge commit** keeps every commit and adds a merge commit. **Squash and merge** turns the whole branch into one new commit on `main`. **Rebase and merge** copies each commit onto `main` without a merge commit. After a squash, delete the branch and start the next piece of work from the new `main`.',
      { h3: 'If a secret was committed' },
      'Sam writes the key for ordering flour into `order.env` and runs `git add .`. In the next commit he removes the file. Is the problem solved?',
      { figure: 'secret' },
      'No. The earlier commit still holds it, and `git show HEAD~1:order.env` prints it. If it was pushed, you must assume that someone has read it. Do this, **in this order**:',
      { ordered: ['**Revoke the key** at the provider, here the flour mill, and create a new one. This is the step that actually protects you.', 'Check whether the old key was used: orders, logs, bills.', 'Keep the new key out of Git: a file named in `.gitignore`, or a secret store on the server.', 'Tell the team. Then decide whether the history also needs to be rewritten, with a tool such as `git filter-repo`.'] },
      'Rewriting is real work: hashes change, everyone must clean their copy, forks keep the old commit, and cached views on GitHub may need GitHub Support. A revoked key is harmless wherever it was copied.'
    ],
    staffIntro: 'A staff-level answer is about the team: protect the shared branch, keep branches short, choose a merge style, and stop secrets early.',
    staffPoints: [
      { title: 'Protect main with rules and not with promises', body: [
        'With three people, "please do not force-push" works. With forty developers, it does not. GitHub can block force pushes to `main` and require a pull request, an approval and passing checks.',
        { callout: { kind: 'staff', paras: ['Keep those checks fast and reliable, or people look for ways around them.'] } }
      ] },
      { title: 'Short branches beat clever merging', body: [
        'The longer Sam works alone, the more places can collide with `main`.',
        'Merge a long feature in pieces, hidden behind a **feature flag**, a setting that decides whether users see it. Remove the flag afterwards.'
      ] },
      { title: 'Choose one history style, and say why', body: [
        'Squash merging gives one commit on `main` for each pull request, which is easy to read and easy to revert. Merge commits keep the detail of how the work grew. Choose one and do not mix them by chance.',
        'Small commits that work on their own pay off with `git bisect`, which halves the range between a good and a bad commit. Among 1,000 commits it needs about 10 tests.'
      ] },
      { title: 'Stop secrets before the push', body: [
        'A check before each commit and GitHub\'s **push protection** can stop many known kinds of keys before they reach the shared repository. They do not recognise every format, such as the one of our made-up flour mill.',
        'So give each system its own key with few rights, and write down who can replace it.'
      ] }
    ],
    walks: [
      { label: 'start: the first commit and the shared copy (Rosa)', lang: 'bash',
        code: `git init -b main
git config user.name "Rosa"
git config user.email "rosa@bakery.example"

git add sourdough.txt buns.txt
git commit -m "Add sourdough and buns"
# [main (root-commit) cf0d2a4] Add sourdough and buns

git remote add origin <address of the shared repository>
git push -u origin main`,
        notes: [
          '`config` sets the name in your commits, for this repository.',
          '"root-commit" means that this commit has no parent.',
          'GitHub shows the `<address>` of your repository. In practice it was a folder.'
        ] },
      { label: 'a piece of work on its own branch (Sam)', lang: 'bash',
        code: `git switch main
git pull --ff-only
git switch -c rye-loaf

# ... write rye.txt ...
git status --short        # ?? rye.txt
git add rye.txt
git diff --staged
git commit -m "Add a rye loaf"
# [rye-loaf e55274e] Add a rye loaf

git push -u origin rye-loaf
# then open the pull request on GitHub`,
        notes: [
          'Start from a fresh `main`.',
          '`??` marks a file that Git does not track yet.',
          'Pushing a branch does not change `main`. It only makes your branch visible to the others.'
        ] },
      { label: 'bring main into your branch and solve the conflict (Sam)', lang: 'bash',
        code: `git fetch
git merge origin/main
# CONFLICT (content): Merge conflict in sourdough.txt

git status                 # both modified: sourdough.txt
# edit the file: Bake at 230 C for 45 minutes.
# and delete the lines <<<<<<<  =======  >>>>>>>

git add sourdough.txt
git commit --no-edit
# [longer-bake 301ad43] Merge remote-tracking branch 'origin/main' into longer-bake

git push -u origin longer-bake`,
        notes: [
          '`git status` is your map during a conflict. It lists the unsolved files and also tells you how to abort.',
          '`--no-edit` keeps the message that Git has prepared.',
          'The push is a normal one. A merge only adds commits, so nothing has to be forced.'
        ] },
      { label: 'take things back: local first, then shared', lang: 'bash',
        code: `git restore rye.txt              # drop an unstaged edit
git restore --staged rye.txt     # unstage, keep the edit

git reset --soft HEAD~1          # undo a local commit, keep the change
git reset --hard HEAD~1          # undo it and throw the change away
git reflog                       # where was I?
git reset --hard HEAD@{1}        # go back there

git pull
git revert HEAD                  # undo a shared commit with a new commit
git push`,
        notes: [
          'These lines are choices, not a script.',
          'Before anything with `--hard`, run `git status`. What is not committed has no second chance.',
          'To undo an older commit, use its hash: `git revert 73de980`. To revert a merge commit you must also say which parent to keep, with `-m 1`.'
        ] }
    ],
    demos: [
      {
        title: 'Move a change through the three places',
        intro: 'You start where Rosa was: the salt is staged and the cinnamon is not. Press the buttons and watch the numbers and the status codes.',
        markup: `<div class="demo-controls"><button type="button" class="ga-edit-s">edit salt</button><button type="button" class="ga-edit-b">edit cinnamon</button><button type="button" class="ga-add-s">git add sourdough.txt</button><button type="button" class="ga-add-b">git add buns.txt</button><button type="button" class="ga-commit">git commit</button><button type="button" class="ga-rest">git restore buns.txt</button><button type="button" class="ga-unst">git restore --staged sourdough.txt</button><button type="button" class="ga-reset">start again</button></div>
          <div class="demo-stage"><div class="ga-grid"></div></div><p class="demo-readout ga-read" aria-live="polite"></p><p class="demo-readout">git status --short</p><div class="ga-status"></div>`,
        css: '.ga-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.ga-box{border:1px solid #64748b;border-radius:8px;padding:8px 10px}.ga-box b{display:block;margin-bottom:4px}.ga-box.ga-work{border-color:#d97706}.ga-box.ga-index{border-color:#ea580c}.ga-box.ga-repo{border-color:#16a34a}.ga-diff{font-weight:700;color:#fbbf24}:root[data-theme="light"] .ga-diff{color:#92400e}.ga-status{white-space:pre;font-family:ui-monospace,Menlo,monospace;min-height:3.2em;margin:2px 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let st;
          const start = () => ({ s: { head: 10, index: 11, work: 11 }, b: { head: 2, index: 2, work: 3 } });
          const code = f => { const a = f.index !== f.head ? 'M' : ' ', b = f.work !== f.index ? 'M' : ' '; return a === ' ' && b === ' ' ? '' : a + b; };
          function draw(msg) {
            const box = (cls, title, key) => G.el('div', { class: 'ga-box ' + cls }, G.el('b', {}, title),
              G.el('div', { class: key !== 'head' && st.s[key] !== st.s.head ? 'ga-diff' : '' }, 'sourdough: ' + st.s[key] + ' g salt'),
              G.el('div', { class: key !== 'head' && st.b[key] !== st.b.head ? 'ga-diff' : '' }, 'buns: ' + st.b[key] + ' spoons'));
            G.put($('.ga-grid'), box('ga-work', 'working tree', 'work'), box('ga-index', 'staging area', 'index'), box('ga-repo', 'last commit', 'head'));
            const lines = [['buns.txt', st.b], ['sourdough.txt', st.s]].filter(([, f]) => code(f)).map(([n, f]) => code(f) + ' ' + n);
            G.put($('.ga-status'), lines.length ? lines.join('\n') : '(nothing to report)');
            G.put($('.ga-read'), msg);
          }
          const on = (cls, fn) => $('.' + cls).addEventListener('click', () => draw(fn()));
          on('ga-edit-s', () => { st.s.work++; return 'Only the working tree changed.'; });
          on('ga-edit-b', () => { st.b.work++; return 'Only the working tree changed.'; });
          const add = f => () => { if (f().work === f().index) return 'Nothing new to stage for this file.'; f().index = f().work; return 'The staging area now matches your file.'; };
          on('ga-add-s', add(() => st.s)); on('ga-add-b', add(() => st.b));
          on('ga-commit', () => { if (st.s.index === st.s.head && st.b.index === st.b.head) return 'Git makes no commit: nothing is staged.'; st.s.head = st.s.index; st.b.head = st.b.index; return 'A new commit holds exactly what was staged.'; });
          on('ga-rest', () => { if (st.b.work === st.b.index) return 'buns.txt has no unstaged edit to drop.'; st.b.work = st.b.index; return 'The unstaged cinnamon edit is gone for good.'; });
          on('ga-unst', () => { if (st.s.index === st.s.head) return 'The salt has nothing staged.'; st.s.index = st.s.head; return 'Unstaged. Your file keeps the edit.'; });
          on('ga-reset', () => { st = start(); return 'Back to the start.'; });
          st = start(); draw('The salt is staged. The cinnamon is not.');
        },
        read: 'The boxes are a model, not Git. The codes follow `git status --short`: the left letter compares the staging area with the last commit, the right letter compares your file with the staging area. A file can show `MM`: stage an edit and then edit it again. Coloured numbers differ from the last commit.'
      },
      {
        title: 'Undo on your own, and undo what is shared',
        intro: 'Here are `main` on one laptop and `main` on GitHub. Make the bad commit, push it, and then try the different ways back.',
        markup: `<div class="demo-controls"><button type="button" class="gb-bad">commit the sugar change</button><button type="button" class="gb-push">git push</button><button type="button" class="gb-revert">git revert HEAD</button><button type="button" class="gb-hard">git reset --hard HEAD~1</button><button type="button" class="gb-back">git reset --hard HEAD@{1}</button><button type="button" class="gb-pull">git pull --ff-only</button><button type="button" class="gb-reset">start again</button></div>
          <div class="demo-stage"><div class="gb-two"><div><b>your laptop: main</b><ol class="gb-local"></ol></div><div><b>GitHub: main</b><ol class="gb-remote"></ol></div></div></div><p class="demo-readout gb-read" aria-live="polite"></p>`,
        css: '.gb-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.gb-two ol{list-style:none;margin:6px 0 0;padding:0}.gb-two li{border:1px solid #64748b;border-radius:8px;padding:5px 9px;margin:0 0 5px;font-size:.9rem}.gb-two li.gb-bad-c{border-color:#dc2626}.gb-two li.gb-fix-c{border-color:#16a34a}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const info = { '5c0be77': 'Use 120 g starter', '73de980': 'Halve the sugar (40 g)', '945c638': 'Revert: sugar 80 g' };
          let local, remote, moves, made;
          const top = a => a[a.length - 1];
          const inside = (a, b) => a.length <= b.length && a.every((x, i) => b[i] === x);
          const list = (el, a) => G.put(el, [...a].reverse().map(h => G.el('li', { class: h === '73de980' ? 'gb-bad-c' : h === '945c638' ? 'gb-fix-c' : '' }, h + '  ' + info[h])));
          function draw(msg) { list($('.gb-local'), local); list($('.gb-remote'), remote); G.put($('.gb-read'), msg); }
          const move = next => { moves.push(local); local = next; };
          const on = (cls, fn) => $('.' + cls).addEventListener('click', () => draw(fn()));
          on('gb-bad', () => { if (made) return 'You have already made that commit once. Press start again to repeat.'; made = true; move([...local, '73de980']); return 'Committed locally. GitHub does not have it yet.'; });
          on('gb-push', () => { if (inside(local, remote)) return local.length === remote.length ? 'Everything up-to-date.' : 'Rejected: non-fast-forward. GitHub has a commit that your branch does not have.'; remote = [...local]; return 'Pushed. Others can have these commits now.'; });
          on('gb-revert', () => { if (top(local) !== '73de980') return 'In this demo only the sugar commit can be reverted.'; move([...local, '945c638']); return 'A new commit undoes the sugar change. Both stay in history. Now push.'; });
          on('gb-hard', () => { if (local.length < 2) return 'There is no earlier commit here.'; const gone = top(local); move(local.slice(0, -1)); return remote.includes(gone) ? 'Your branch moved back, but ' + gone + ' is still on GitHub. A pull would bring it back.' : 'Your branch moved back. ' + gone + ' is only in your reflog now.'; });
          on('gb-back', () => { if (!moves.length) return 'The reflog has no earlier position yet.'; move(moves[moves.length - 1]); return 'HEAD is back where it was one step before.'; });
          on('gb-pull', () => { if (inside(remote, local)) return 'Already up to date: you have everything that GitHub has.'; if (!inside(local, remote)) return 'Not possible to fast-forward: both sides have their own commits.'; move([...remote]); return 'Your branch moved forward to match GitHub.'; });
          function start() { local = ['5c0be77']; remote = ['5c0be77']; moves = []; made = false; draw('Both sides have the same commit.'); }
          $('.gb-reset').addEventListener('click', start); start();
        },
        read: 'This is a small model, not real Git. Try this: commit, push, then `reset --hard HEAD~1`, then push again. The push is rejected, because a reset removes a commit only from your own branch. Then pull, and use `revert` instead.'
      }
    ],
    mistakes: [
      { wrong: 'A branch is a copy of all the files.', right: 'It is a name that points to one commit. Making one is instant.' },
      { wrong: '`git pull` and `git fetch` are the same thing.', right: '`fetch` only downloads and updates `origin/...`. `pull` also changes your current branch.' },
      { wrong: 'The push was rejected, so I force it.', right: 'The remote has work that you do not have. Fetch, merge or rebase, and push again.' },
      { wrong: 'I deleted the password in a new commit, so it is gone.', right: 'The old commit still contains it. Revoke the password first.' },
      { wrong: '`git revert` removes the commit from history.', right: 'It adds a new commit with the opposite change. The old one stays.' },
      { wrong: 'Git saved my work, so `reset --hard` cannot hurt.', right: 'Git can only bring back what was committed. Uncommitted edits are lost.' },
      { wrong: 'No conflict means the merge is correct.', right: 'Git compares lines, not meaning. Read the result and run the tests.' }
    ],
    say: [
      'A commit is a snapshot with a pointer to its parent, and a branch is a movable name for one commit. I save small commits and check the staged difference first.',
      'Fetch only downloads, and pull also integrates. A merge keeps both lines of history. A rebase copies commits onto a new base, so I use it only on commits nobody else has.',
      'To undo, I ask where the mistake is. Unsaved edits: restore. Local commit: reset, with the reflog as a safety net. Shared commit: revert, because it only adds.',
      'I keep pull requests small and explain why. If a secret was committed, I revoke it at once and only then think about cleaning the history.'
    ],
    follow: [
      ['What is squash merging, and when is it useful?', 'It turns a branch into one new commit on `main`, useful when the branch is full of small "fix typo" commits. Git does not see the old branch as merged, so I delete it.'],
      ['What is a detached `HEAD`?', 'It means `HEAD` points straight at a commit and not at a branch, for example after `git switch --detach a5965e2`. To keep a commit made there, I create a branch with `git switch -c`, otherwise no name points to the new commit.'],
      ['I am in the middle of something and must fix an urgent mistake. What now?', '`git stash` puts my uncommitted changes to tracked files aside, and `git stash pop` brings them back. A temporary commit on a branch works too.'],
      ['Should `git pull` merge or rebase?', 'Either, if the team agrees. Rebasing unpushed commits avoids many small merge commits. I choose with `git pull --rebase` or the `pull.rebase` setting.'],
      ['Which command finds the commit that introduced a bug?', '`git bisect`. I give it one bad and one good commit, test what it checks out, and answer `git bisect good` or `bad` until one commit remains. With a test script, `git bisect run` does this by itself.']
    ],
    quiz: [
      ['Sam runs `git fetch` and then opens `sourdough.txt`. Does it show Rosa\'s new temperature?', 'No. Fetch updates `origin/main` but not his files or his branch. He must merge, rebase or pull.'],
      ['Rosa ran `git add sourdough.txt` and then edited the file again. What will the commit contain?', 'The version she staged. The later edit stays in the working tree until she adds it again.'],
      ['Sam has no new commits, and `main` on the remote has one. What kind of update does `git pull --ff-only` make?', 'A fast-forward: the name `main` moves to the new commit, and no merge commit is created.'],
      ['Ife rebases her commit `7a9ce45` and gets `a13fd07`. Why is the hash different?', 'The new commit has another parent (`cb810ca`) and another snapshot, and the hash is calculated from these.'],
      ['The sugar commit is on GitHub and others have pulled it. `reset` or `revert`?', '`revert`. It adds a correcting commit that everyone receives with a normal pull.'],
      ['A key was pushed an hour ago. What is the first thing to do?', 'Revoke it at the provider and create a new one. Cleaning the history comes later, if at all.'],
      ['After `git reset --hard` you want your commit back. Where do you look?', 'In `git reflog`, which lists where `HEAD` was before. It helps only for work that was committed.']
    ],
    takeaways: [
      'A commit is a snapshot with a parent. A branch is a movable name.',
      'Changes travel from working tree to staging area to repository to remote.',
      '`fetch` only downloads. `pull` downloads and integrates.',
      'Merge joins histories. Rebase copies commits, so never rebase what others have.',
      'In a conflict, make the file right, delete the markers, `add`, then commit.',
      '`revert` for shared commits, `reset` for your own, `reflog` as the safety net.',
      'Small pull requests that say why get better reviews.',
      'A committed secret is revoked first and cleaned up second.'
    ],
    related: ['npm-bundlers', 'testing-basics', 'security-basics', 'gitlab-ci-mfe-pipeline', 'lighthouse-ci-pipeline'],
    staff: [
      'Protect `main` with rules and fast checks.',
      'Merge small pieces often, and use feature flags for big features.',
      'Pick one merge style on purpose and keep it.',
      'Block secrets before the push, and make every key easy to replace.'
    ],
    sources: [
      ['Pro Git, the free official book', 'https://git-scm.com/book/en/v2'],
      ['Git reference: git reset', 'https://git-scm.com/docs/git-reset'],
      ['Git reference: git rebase', 'https://git-scm.com/docs/git-rebase'],
      ['Git reference: git push', 'https://git-scm.com/docs/git-push'],
      ['Git reference: git reflog', 'https://git-scm.com/docs/git-reflog'],
      ['GitHub Docs: Pull request merges', 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges'],
      ['GitHub Docs: Removing sensitive data from a repository', 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository']
    ],
    portal: {
      good: [
        'A commit is a snapshot with a parent, and a branch is a movable name. `fetch` only downloads, `pull` also integrates. Merge joins two lines of history, rebase copies commits and is only for commits nobody else has.',
        'Undo shared commits with `revert` and local ones with `reset`. Keep pull requests small. If a secret was committed, revoke it first.'
      ],
      code: { lang: 'bash', tags: ['git', 'github', 'branches', 'review'], src: 'git switch main\ngit pull --ff-only\ngit switch -c rye-loaf\ngit add rye.txt\ngit commit -m "Add a rye loaf"\ngit push -u origin rye-loaf\n\n# undo a commit that others already have\ngit revert HEAD' }
    }
  });
})();
