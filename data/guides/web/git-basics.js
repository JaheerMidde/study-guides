(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('git-basics', {
    schema: 3,
    id: 'git-basics',
    track: 'web',
    order: 12,
    level: 'Easy',
    title: 'Git and GitHub: commits, branches, merges and pull requests',
    concepts: ['git', 'github', 'branches', 'review'],
    verified: '2026-12-29',
    goal: 'After this guide you can save your work with Git, work on a branch, share it on GitHub, and undo a mistake safely.',
    ask: ['What is a **commit**, and what is a **branch**?', 'What is the difference between **`git fetch`** and **`git pull`**?', 'When do you **merge** and when do you **rebase**?', 'How do you undo a commit that is **only on your machine**, and one that is **already pushed**?', 'What makes a good **pull request**, and what do you do if a **secret** was committed?'],
    plain: 'How do I save different versions of my code, and how do several people work on the same code?',
    start: {
      know: 'You can create files in an editor. You need no experience with Git.',
      need: 'Install Git first. Step 1 shows you the terminal. Then type the commands of steps 1 to 4 yourself, in an empty folder. You cannot break anything there.'
    },
    words: [
      ['Repository', 'A project folder in which Git saves the history.'], ['Commit', 'One saved version of the whole project.'], ['Staging area', 'The list of changes that go into the next commit.'], ['Branch', 'A name that points to a commit. You work on it separately from others.'], ['Remote', 'A copy of the repository on a server, for example on GitHub.'], ['Merge', 'Bringing two branches together.'], ['Conflict', 'Two people changed the same line in different ways.'], ['Rebase', 'Moving your commits so that they start at a newer point.'], ['Pull request', 'You ask others to check your branch and take it over.'],
      ['Terminal', 'A window in which you type commands as text.'],
      ['Path', 'The way to a file or folder, such as `projects/shop`.'],
      ['Hash', 'The id of a commit. It is calculated from its content.'],
      ['Stash', 'A place for unfinished changes.'],
      ['Tag', 'A fixed name for one commit, such as `v1.2.0`.']
    ],
    big: [
      '**Git** is a program on your computer. It saves versions of your project. You can go back to each version, and you can see who changed what and when.',
      '**GitHub** is a website. It stores a copy of the repository, so that a team can work together. Git also works without GitHub.',
      'A change goes through four places. Each command moves it one place further:',
      { figure: 'places' },
      'If you understand this picture, you understand most of the commands.'
    ],
    lesson: [
      {
        title: 'The terminal',
        body: [
          { word: ['Terminal', 'A window in which you type commands instead of clicking. The computer answers with text.'] },
          'On a Mac, open the program **Terminal**. On Windows, installing Git also gives you **Git Bash**. In the editor VS Code, there is one under **Terminal**, then **New Terminal**.',
          'The terminal is always in one folder. Every command works there. So the first question is: where am I?',
          { word: ['Path', 'The way to a file or folder. The names are separated by slashes: `projects/shop/index.html`.'] },
          { lines: { title: 'Four commands are enough', lang: 'bash', rows: [
            ['pwd', 'Shows the folder where you are. The letters stand for "print working directory".'],
            ['ls', 'Lists the files in it. The letters come from "list".'],
            ['cd projects', 'Goes into the folder `projects`. The letters stand for "change directory".'],
            ['cd ..', 'Goes one folder up. Two dots mean the folder above.'],
            ['mkdir shop', 'Creates a new folder.']
          ] } },
          'A command often has extra words. In `git commit -m "Add page"`, `git` is the program, `commit` is what it should do, and `-m` is an **option**. Options start with a hyphen. If you type nothing after a command, or something wrong, usually nothing breaks. You only get a message.',
          'If the terminal shows a long text and does not react any more, press **q**. That leaves the text. With **Ctrl + C** you stop a program that runs.',
          { think: { q: 'You type `git status` and get "not a git repository". What is the most likely reason?', a: 'You are in the wrong folder. Check with `pwd`, and go into your project with `cd`.' } }
        ]
      },
      {
        title: 'Saving the first version',
        body: [
          { word: ['Repository', 'You create it once per project. Git stores the history in a hidden folder called `.git`.'] },
          { word: ['Staging area', 'Here you collect what you want to save. So you can save some changes now and others later.'] },
          { word: ['Commit', 'A version of **all** files at this moment, with a message, your name and the date.'] },
          { lines: { title: 'In the terminal', lang: 'bash', rows: [
            ['git init', 'Makes the current folder a repository.'],
            ['git status', 'Shows what has changed. Use this command often. It never changes anything.'],
            ['git add index.html', 'Puts the changes of this file into the staging area.'],
            ['git commit -m "Add start page"', 'Saves everything from the staging area as a commit. The text is the message.'],
            ['git log --oneline', 'Shows all commits, one per line, the newest first.']
          ] } },
          { demo: 0 },
          'A good message says what the commit does, in one short line: "Add search field", not "changes".',
          { think: { q: 'You changed two files, but used `git add` for only one. What is in the commit?', a: 'Only the change of that one file. The other change stays in your folder and is not lost. You can save it in the next commit.' } }
        ]
      },
      {
        title: 'What a commit is',
        body: [
          'Every commit has an id, a long number such as `9f2c1ab…`. The first seven characters are usually enough.',
          { word: ['Hash', 'The id of a commit. Git calculates it from the content: all files, the message, the author, the date and the parent.'] },
          '**What does calculated mean?** A **hash function** turns any amount of data into a short number of fixed length. The same data always gives the same number. If only one letter is different, the number is completely different.',
          'That has two consequences. You cannot change an old commit secretly, because its id would change, and with it the ids of all commits after it. And Git sees at once whether two files are the same: it only compares their hashes.',
          'Every commit also knows the commit before it. This one is called its **parent**. So the commits form a chain, and that is the history:',
          { figure: 'chain' },
          { lines: { title: 'Looking at the history', lang: 'bash', rows: [
            ['git show 9f2c1ab', 'Shows what this commit changed.'],
            ['git diff', 'Shows what you have changed, but not yet added.'],
            ['git diff --staged', 'Shows what is in the staging area. Read it before every commit.']
          ] } },
          'In a diff, a line with `-` was removed, and a line with `+` was added. A changed line appears twice: old with `-`, new with `+`.',
          { think: { q: 'Can you change a commit later?', a: 'No. Commands that seem to change a commit create a **new** one with a new id. This will be important at the end of this guide.' } }
        ]
      },
      {
        title: 'Working on a branch',
        body: [
          'The main branch is called `main`. It should always work. So you do not try out new things there. You create a branch.',
          { word: ['Branch', 'Only a name that points to a commit. When you make a new commit, the name moves on with it. Nothing is copied, so a branch is created at once.'] },
          { lines: { title: 'A new branch', lang: 'bash', rows: [
            ['git switch -c search', 'Creates the branch `search` and changes to it. `-c` stands for "create".'],
            ['git commit -am "Add search field"', 'A commit on `search`. `main` stays where it was. `-a` adds all files that Git already knows.'],
            ['git switch main', 'Back to `main`. Your files change: the search field is gone.'],
            ['git switch search', 'And here it is again.']
          ] } },
          { figure: 'branch' },
          'Git remembers where you are with the name **HEAD**. Normally HEAD points to your current branch.',
          { think: { q: 'Is a branch a copy of all files?', a: 'No. It is only a name for one commit. That is why you can have a hundred branches without a problem.' } }
        ]
      },
      {
        title: 'Putting unfinished work aside',
        body: [
          'You are in the middle of something, and then a colleague needs a quick repair on `main`. Your changes are not ready for a commit. If you switch now, Git may refuse, because your changes would be overwritten.',
          { word: ['Stash', 'A place for unfinished changes. Git takes them away and keeps them for you.'] },
          { lines: { title: 'Away and back', lang: 'bash', rows: [
            ['git stash push -m "half of the search"', 'Puts your changes aside. The folder looks like after the last commit. The text helps you to recognise them.'],
            ['git switch main', 'Now you can switch and do the repair.'],
            ['git switch search', 'Back to your work.'],
            ['git stash pop', 'Brings the changes back and removes them from the stash.'],
            ['git stash list', 'Shows everything that you have put aside.']
          ] } },
          'New files that Git does not know yet stay in the folder. If they should come along, add `-u`, for "untracked".',
          'A stash is only for a short time. It belongs to no branch, it is only on your computer, and it is easily forgotten. For a longer break, make a normal commit on your branch with the message "WIP" (work in progress).',
          { think: { q: 'What can happen when you use `git stash pop` after somebody has changed the same lines?', a: 'A conflict, exactly as with a merge. In this case the stash is not removed, so nothing is lost.' } }
        ]
      },
      {
        title: 'Sharing with others',
        body: [
          { word: ['Remote', 'The copy on the server. Its name is normally `origin`.'] },
          { lines: { title: 'Between your computer and GitHub', lang: 'bash', rows: [
            ['git clone <address>', 'Downloads a complete repository for the first time.'],
            ['git push -u origin search', 'Uploads the branch `search`. Later, `git push` is enough.'],
            ['git fetch', 'Downloads what is new. **Your files stay as they are.**'],
            ['git pull', 'Does a fetch, and then also brings the changes into your current branch.']
          ] } },
          { figure: 'fetch' },
          'After a `fetch`, the new commits are in `origin/main`. That is your picture of the branch on the server. With `git log main..origin/main` you can look at them before you take them.',
          { word: ['Pull request', 'On GitHub, you ask: please take my branch into `main`. Others read the changes, write comments and agree.'] },
          'Keep a pull request small, and explain why you made the change. A small one is read carefully. A large one is only skimmed.',
          { think: { q: '`git push` is rejected, because the remote has commits that you do not have. What do you do?', a: 'First `git pull`, then `git push` again. Do not force it. With force you would delete the work of others.' } }
        ]
      },
      {
        title: 'Bringing branches together',
        body: [
          { word: ['Merge', 'Joins two branches. If both have new commits, a merge commit with two parents is created. The history stays as it was.'] },
          { lines: { title: 'Merge search into main', lang: 'bash', rows: [
            ['git switch main', 'Go to the branch that should **receive** the changes.'],
            ['git merge search', 'Take over the commits of `search`.'],
            ['git branch -d search', 'Delete the name. The commits stay, because `main` has them now.']
          ] } },
          { word: ['Rebase', 'Copies your commits and puts them on top of the newest `main`. The history becomes a straight line.'] },
          { figure: 'merge' },
          '**The rule:** only rebase commits that nobody else has. The copies have new ids. If a colleague already works with the old ones, there is a mess.',
          { think: { q: 'Your branch exists only on your computer, and `main` has moved on. Merge or rebase?', a: 'Both work. A rebase is fine here, because nobody else has your commits, and the history stays simple.' } },
          '**Taking only one commit.** Sometimes you do not want a whole branch, but one single commit from it, for example an urgent repair. For that there is `git cherry-pick`:',
          { lines: { lang: 'bash', rows: [
            ['git switch release', 'Go to the branch that needs the repair.'],
            ['git cherry-pick 9f2c1ab', 'Copies this one commit to here. The copy has a new id.']
          ] } }
        ]
      },
      {
        title: 'Solving a conflict',
        body: [
          { word: ['Conflict', 'Git cannot know which version is right. So it asks you.'] },
          'Git writes both versions into the file:',
          { lines: { title: 'index.html', lang: 'text', rows: [
            ['<<<<<<< HEAD', 'Here your current branch begins.'],
            ['<h1>Welcome</h1>', 'Your version.'],
            ['=======', 'The line between both versions.'],
            ['<h1>Hello</h1>', 'The version of the other branch.'],
            ['>>>>>>> search', 'The end.']
          ] } },
          { ordered: ['Open the file and write the line as it should be.', 'Delete the three marker lines.', 'Run your program and check that it works.', '`git add index.html`, then `git commit`.'] },
          'If you are lost, `git merge --abort` brings you back to the state before the merge.',
          { think: { q: 'Must you always choose one of the two versions?', a: 'No. Often the right solution contains something from both. You decide how the file should look at the end.' } }
        ]
      },
      {
        title: 'Undoing mistakes',
        body: [
          'First ask one question: **where is the mistake?** Then you know the command.',
          { table: { title: 'Which command?', head: ['Where is it?', 'Command', 'What it does'], rows: [['Changed, not added', '`git restore file`', 'Throws your change away. **It cannot be brought back.**'], ['Added, not committed', '`git restore --staged file`', 'Takes it out of the staging area. The change stays.'], ['Committed, not pushed', '`git reset --soft HEAD~1`', 'Removes the last commit. The changes stay in the staging area.'], ['Already pushed', '`git revert 9f2c1ab`', 'Makes a **new** commit that does the opposite. Safe for everybody.']] } },
          { demo: 1 },
          { think: { q: 'Why `revert` and not `reset` after a push?', a: 'Others already have the commit. `reset` changes the history, and then your history does not fit theirs. `revert` only adds something.' } }
        ]
      },
      {
        title: 'Finding the commit with the mistake',
        body: [
          'Last week it worked, today it does not. There are 60 commits in between. Reading all of them takes hours. Git can search for you, with `git bisect`.',
          'The idea: take the commit in the **middle** and test it. Does it work? Then the mistake came later. Does it not? Then it was there earlier. Each test throws away half of the commits.',
          { lines: { title: 'Searching by halves', lang: 'bash', rows: [
            ['git bisect start', 'Begin the search.'],
            ['git bisect bad', 'The current commit is broken.'],
            ['git bisect good 4e1a7c2', 'This old commit still worked. Git now goes to the one in the middle.'],
            ['git bisect good', 'You test it and answer `good` or `bad`. Git goes to the next one.'],
            ['git bisect reset', 'At the end Git names the first bad commit. This command brings you back.']
          ] } },
          'With 60 commits you need only about 6 tests, because 60 can be halved about six times. This way of searching is called **binary search**. The guide on Big-O explains it.',
          'It works best with small commits that each run. If the first bad commit has 2,000 changed lines, you know only a little more than before.',
          { think: { q: 'About how many tests do you need for 1,000 commits?', a: 'About 10. 1,000 halved ten times is about 1.' } }
        ]
      },
      {
        title: 'Marking a version',
        body: [
          'A branch moves on with every commit. Sometimes you need a name that stays, for example for the version that your customers have.',
          { word: ['Tag', 'A fixed name for one commit. It does not move.'] },
          { lines: { lang: 'bash', rows: [
            ['git tag -a v1.2.0 -m "Search added"', 'Gives the current commit the name `v1.2.0`. `-a` also stores who did it, when, and the message.'],
            ['git push origin v1.2.0', 'Tags are not uploaded by themselves. You have to push them.'],
            ['git switch --detach v1.2.0', 'Looks at exactly this version again.']
          ] } },
          'On GitHub, you can make a **release** from a tag. That is a page with the version, a description of the changes, and files to download.',
          'The three numbers have a meaning. Take `1.2.0`. The first one grows when something old no longer works. The second one grows when something new is added, and the third one when a mistake is repaired. The next guide, on npm, needs exactly this.',
          { think: { q: 'What is the difference between a tag and a branch?', a: 'Both are names for a commit. A branch moves on when you make a new commit. A tag stays where it is.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A password was committed', body: [
        'Deleting it in a new commit does not help. It is still in the history, and on GitHub maybe thousands could already have read it. So:',
        { ordered: ['**Make the password or key invalid at once** and create a new one.', 'Then remove it from the code, and read it from a file that is not in Git.', 'Put this file into `.gitignore`.', 'If necessary, clean the history afterwards. Talk to your team first.'] }
      ] },
      { title: 'reflog: the safety net', body: [
        '`git reflog` lists all commits on which your HEAD has been, also those that no branch has any more. With `git switch -c rescue <id>` you get such a commit back. This does not work for changes that were never committed.'
      ] },
      { title: 'Safer force', body: [
        'After a rebase of a branch that you have already pushed, a normal push is rejected. If only you work on this branch, use `git push --force-with-lease`. It stops if somebody else has pushed something in the meantime.'
      ] },
      { title: 'Three ways to merge a pull request', body: [
        { list: ['**Merge commit:** all commits stay, plus one that joins them.', '**Squash:** all commits of the branch become a single one on `main`.', '**Rebase:** the commits are placed on `main` one by one, without a merge commit.'] },
        'A team should choose one way and keep it.'
      ] }
    ],
    walk: [
      'This is a normal working day with Git, from the start to the pull request:',
      { code: { label: 'terminal', lang: 'bash', src: 'git switch main\ngit pull\ngit switch -c fix-title\n\n# change index.html in your editor\n\ngit status\ngit diff\ngit add index.html\ngit diff --staged\ngit commit -m "Fix title on start page"\n\ngit push -u origin fix-title', notes: [
        '**Begin** with the newest `main`, and create a branch for exactly one task.',
        '**Before the commit**, read your own change with `git diff`. You will often find a mistake yourself.',
        '**After the push**, open a pull request on GitHub. When it is merged, go back to `main` and use `git pull` again.'
      ] } },
      { stepper: 'day' },
      { callout: { kind: 'tip', title: 'Do it yourself', paras: ['Create a folder, run `git init`, and make three commits. Then create a branch, change the same line on both branches, and merge them. So you solve your first conflict without any pressure.'] } }
    ],
    mistakes: [
      { wrong: 'A branch is a copy of all files.', right: 'It is a name that points to a commit.' },
      { wrong: '`git pull` and `git fetch` are the same.', right: '`fetch` only downloads. `pull` also changes your current branch.' },
      { wrong: 'The push was rejected, so I use `--force`.', right: 'Others have pushed something. Pull first, then push.' },
      { wrong: 'I deleted the password in a new commit, so it is gone.', right: 'It is still in the history. Make it invalid at once.' },
      { wrong: 'One commit with all changes of the week.', right: 'Make small commits, one for each idea. They are easy to read and easy to undo.' },
      { wrong: 'Leaving work in the stash for weeks.', right: 'It is easily forgotten and exists only on your computer. Make a commit on a branch.' },
      { wrong: '`git push` also uploads my tags.', right: 'It does not. Use `git push origin v1.2.0`, or `git push --tags`.' }
    ],
    say: [
      'A commit is a saved version of the project and knows its parent. A branch is only a name that points to a commit and moves on with each new one. I make small commits and read the staged diff before.',
      'Fetch only downloads, and pull also brings the changes into my branch. Merge joins two histories. Rebase copies my commits onto a newer base, so I use it only for commits that nobody else has.',
      'To undo something, I ask where the mistake is. For a local commit I use reset, for a pushed one I use revert, because it only adds a new commit. If a secret was committed, I make it invalid first.'
    ],
    follow: [
      ['What is a squash merge?', 'All commits of the branch become one commit on `main`. That is useful when the branch has many small commits such as "fix typo".'],
      ['What does "detached HEAD" mean?', 'HEAD points directly to a commit and not to a branch. If you want to keep new commits there, create a branch with `git switch -c name`.'],
      ['How do you keep a branch up to date for a long time?', 'I bring `main` into it often. It is even better to keep branches short and merge them after a few days.'],
      ['What belongs in `.gitignore`?', 'Things that can be created again, such as `node_modules` and the build folder, and files with secrets.'],
      ['How do you find the commit that introduced a mistake?', 'With `git bisect`. I name one good and one bad commit. Git always gives me the one in the middle, and I say good or bad. So 1,000 commits need only about ten tests.'],
      ['When do you use `git stash`?', 'When I have to change the branch quickly and my work is not ready for a commit. I get it back with `git stash pop`. For anything longer, I make a commit on my branch.'],
      ['What is `git cherry-pick`?', 'It copies one single commit to my current branch. I use it for example to bring an urgent repair into an older version. The copy gets a new id.'],
      ['What is the hash of a commit?', 'Its id. Git calculates it from the files, the message, the author, the date and the parent. If anything changes, the hash changes too. That is why a rebase creates new commits.']
    ],
    quiz: [
      ['Which command shows what has changed, without changing anything?', '`git status`. For the exact lines, `git diff`.'],
      ['What does `git add` do?', 'It puts changes into the staging area, for the next commit.'],
      ['What is the difference between Git and GitHub?', 'Git is the program that saves versions. GitHub is a website where you store and share repositories.'],
      ['A commit is already pushed and has a mistake. What do you use?', '`git revert`.'],
      ['Which commits may you rebase?', 'Only those that nobody else has.'],
      ['What do you do first when an API key was committed?', 'Make the key invalid.'],
      ['Which command shows the folder where the terminal is?', '`pwd`.'],
      ['Why does a rebased commit get a new hash?', 'Because it has another parent, and the parent is part of the calculation.'],
      ['Which command brings back what you put aside with `git stash`?', '`git stash pop`.'],
      ['Which name stays at its commit: a branch or a tag?', 'A tag. A branch moves on with each new commit.']
    ],
    takeaways: [
      'A change goes from the folder to the staging area, to a commit, to the remote.',
      'A commit is a version with a parent. A branch is a name for a commit.',
      '`fetch` downloads, `pull` downloads and brings the changes into your branch.',
      'Merge keeps the history. Rebase copies commits, so use it only for your own.',
      '`reset` for local commits, `revert` for pushed ones.',
      'A committed secret must be made invalid.',
      'The hash of a commit is calculated from its content. A changed commit is a new commit.',
      '`git stash` puts unfinished work aside for a short time.',
      '`git bisect` finds a bad commit with few tests.',
      'A tag marks a version and does not move.'
    ],
    figures: [
      {
        id: 'places', viewBox: '0 0 360 262', title: 'The four places of a change',
        desc: 'Four boxes one below the other: your folder, staging area, local repository, GitHub. The commands git add, git commit and git push lead from one to the next.',
        caption: 'Each command moves the change one place further.',
        svg: `${B(70, 6, 220, 40, 'f-grey', 'your folder')}${A('M130 48 V70')}${T(146, 65, 'git add', 'd-text')}${B(70, 74, 220, 40, 'f-yellow', 'staging area')}${A('M130 116 V138')}${T(146, 133, 'git commit', 'd-text')}${B(70, 142, 220, 40, 'f-blue', 'local repository')}${A('M130 184 V206')}${T(146, 201, 'git push', 'd-text')}${B(70, 210, 220, 44, 'f-green', 'GitHub')}`
      },
      {
        id: 'chain', viewBox: '0 0 360 130', title: 'Commits form a chain',
        desc: 'Three commits. An arrow leads from each commit to its parent on the left. The name main points to the newest one.',
        caption: 'Each commit points back to its parent. The branch name points to the newest commit.',
        svg: `${B(8, 60, 90, 56, 'f-blue', '1a4e7b0', 'start')}${B(134, 60, 90, 56, 'f-blue', '9f2c1ab', 'menu')}${B(260, 60, 90, 56, 'f-blue', 'c03d55e', 'footer')}${A('M130 88 H102')}${A('M256 88 H228')}${B(272, 6, 66, 30, 'f-yellow', 'main')}${A('M305 38 V56')}`
      },
      {
        id: 'branch', viewBox: '0 0 360 180', title: 'A second branch',
        desc: 'The branch main has two commits. From the second one, the branch search goes on with two more commits.',
        caption: 'main stays where it is, while search moves on.',
        svg: `${B(10, 58, 60, 40, 'f-blue', '1')}${B(104, 58, 60, 40, 'f-blue', '2')}${B(198, 118, 60, 40, 'f-green', '3')}${B(290, 118, 60, 40, 'f-green', '4')}${A('M100 78 H74')}${A('M194 132 L154 101')}${A('M286 138 H262')}${T(134, 24, 'main', 'd-bold d-mid')}${A('M134 32 V54')}${T(320, 84, 'search', 'd-bold d-mid')}${A('M320 92 V114')}`
      },
      {
        id: 'fetch', viewBox: '0 0 360 190', title: 'fetch and pull',
        desc: 'GitHub at the top. The arrow fetch goes to origin/main on your computer. The arrow pull goes on to your branch main and to your files.',
        caption: 'fetch stops at origin/main. pull goes on into your branch.',
        svg: `${B(10, 10, 100, 170, 'f-green', 'GitHub')}${B(216, 10, 134, 56, 'f-grey', 'origin/main')}${B(216, 124, 134, 56, 'f-blue', 'main', 'your files')}${A('M114 38 H210')}${T(162, 28, 'fetch')}${A('M114 152 H210')}${T(162, 142, 'pull')}${A('M283 68 V120')}${T(293, 99, 'merge', 'd-dim d-small')}`
      },
      {
        id: 'merge', viewBox: '0 0 360 230', title: 'The result of merge and of rebase',
        desc: 'Above, after a merge: two lines that meet in a merge commit M. Below, after a rebase: one straight line with the copied commits 3 and 4 at the end.',
        caption: 'Merge keeps both lines. Rebase makes copies, here 3* and 4*.',
        svg: `${T(10, 20, 'merge', 'd-bold')}${B(10, 32, 50, 34, 'f-blue', '1')}${B(90, 32, 50, 34, 'f-blue', '2')}${B(210, 32, 50, 34, 'f-blue', '5')}${B(130, 88, 50, 34, 'f-green', '3')}${B(210, 88, 50, 34, 'f-green', '4')}${B(300, 32, 50, 34, 'f-yellow', 'M')}${L('M60 49 H90')}${L('M140 49 H210')}${L('M260 49 H300')}${L('M122 66 L146 88')}${L('M180 105 H210')}${L('M260 100 L306 66')}${T(10, 168, 'rebase', 'd-bold')}${[['1', 'f-blue'], ['2', 'f-blue'], ['5', 'f-blue'], ['3*', 'f-green'], ['4*', 'f-green']].map(([n, c], i) => (i ? L(`M${i * 72 - 12} 199 H${i * 72 + 10}`) : '') + B(10 + i * 72, 182, 50, 34, c, n)).join('')}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 360 170', title: 'One change on its way',
      desc: 'Five pictures of the four places folder, staging, local and GitHub. The change moves from the folder to GitHub.',
      svg: frames([
        ['You change index.html. The change exists only in your folder.', ['change', '', '', '']],
        ['git add: a copy of the change is in the staging area.', ['', 'change', '', '']],
        ['git commit: the change is saved in the local repository, with a message.', ['', '', 'commit', '']],
        ['git push: the commit is on GitHub now. Others can see your branch.', ['', '', 'commit', 'commit']],
        ['The pull request is merged. The commit is part of main.', ['', '', 'commit', 'in main']]
      ].map(([c, on]) => [c, ['folder', 'staging', 'local', 'GitHub'].map((n, i) => T(48 + i * 88, 30, n) + B(8 + i * 88, 44, 80, 90, on[i] ? ['f-grey', 'f-yellow', 'f-blue', 'f-green'][i] : 'f-grey d-dash', on[i])).join('')]))
    }],
    demos: [
      {
        title: 'Where is the change?',
        intro: 'You have changed one file. Use the buttons like commands, and read what `git status` says.',
        markup: `<div class="demo-controls"><button type="button" class="gs-e">change the file</button><button type="button" class="gs-a">git add</button><button type="button" class="gs-c">git commit</button><button type="button" class="gs-p">git push</button></div><div class="demo-stage"><p>In your folder: <b class="gs-1"></b></p><p>In the staging area: <b class="gs-2"></b></p><p>Commits on your computer: <b class="gs-3"></b></p><p>Commits on GitHub: <b class="gs-4"></b></p></div><p class="demo-readout gs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let w = 1, s = 0, l = 0, r = 0;
          const n = x => x === 0 ? 'nothing new' : x === 1 ? '1 change' : x + ' changes';
          function draw(t) { G.put($('.gs-1'), n(w)); G.put($('.gs-2'), n(s)); G.put($('.gs-3'), l); G.put($('.gs-4'), r); G.put($('.gs-r'), t); }
          $('.gs-e').addEventListener('click', () => { w++; draw('git status: Changes not staged for commit.'); });
          $('.gs-a').addEventListener('click', () => { if (!w) return draw('There is nothing to add. Change the file first.'); s += w; w = 0; draw('git status: Changes to be committed.'); });
          $('.gs-c').addEventListener('click', () => { if (!s) return draw(w ? 'No changes added to commit. Use git add first.' : 'Nothing to commit, working tree clean.'); l++; s = 0; draw(w ? 'Saved. The change that you did not add is still in your folder.' : 'Saved. git status: nothing to commit, working tree clean.'); });
          $('.gs-p').addEventListener('click', () => { if (r === l) return draw('Everything up-to-date.'); r = l; draw('Your commits are on GitHub now.'); });
          draw('git status: Changes not staged for commit.');
        },
        read: 'Try to commit without `git add`. Then change the file again after `git add`, and commit. The second change is not in the commit.'
      },
      {
        title: 'Which command undoes it?',
        intro: 'Answer the question "where is the mistake?" and see what you should type.',
        markup: `<div class="demo-controls"><label>The mistake is <select class="un-s"><option value="0">changed, not added</option><option value="1">added, not committed</option><option value="2">committed, not pushed</option><option value="3">already pushed</option></select></label></div><div class="demo-stage"><b class="un-c"></b></div><p class="demo-readout un-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const M = [['git restore index.html', 'Be careful: your change is thrown away for good. Git has never saved it.'], ['git restore --staged index.html', 'Nothing is lost. The change is only taken out of the staging area.'], ['git reset --soft HEAD~1', 'The commit is gone, but its changes are in the staging area. You can commit again.'], ['git revert <id>', 'A new commit does the opposite. The old one stays in the history, and nobody gets a problem.']];
          function draw() { const m = M[$('.un-s').value]; G.put($('.un-c'), m[0]); G.put($('.un-r'), m[1]); }
          $('.un-s').addEventListener('change', draw); draw();
        },
        read: 'Only the first command really destroys something. What is committed can nearly always be found again.'
      }
    ],
    prereqs: [['html-basics', 'files that you edit in an editor']],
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
      ['GitHub Docs: Removing sensitive data from a repository', 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository'],
      ['Git: git-bisect', 'https://git-scm.com/docs/git-bisect'],
      ['Git: git-stash', 'https://git-scm.com/docs/git-stash'],
      ['Git: git-tag', 'https://git-scm.com/docs/git-tag']
    ],
    portal: { good: ['A commit is a snapshot with a parent, and a branch is a movable name. `fetch` only downloads, `pull` also integrates. Merge joins two lines of history, rebase copies commits and is only for commits nobody else has.', 'Undo shared commits with `revert` and local ones with `reset`. Keep pull requests small. If a secret was committed, revoke it first.'], code: { lang: 'bash', tags: ['git', 'github', 'branches', 'review'], src: 'git switch main\ngit pull --ff-only\ngit switch -c rye-loaf\ngit add rye.txt\ngit commit -m "Add a rye loaf"\ngit push -u origin rye-loaf\n\n# undo a commit that others already have\ngit revert HEAD' } },
  });
})();
