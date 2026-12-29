(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  registerGuide('eslint-prettier-husky', {
    schema: 3,
    id: 'eslint-prettier-husky',
    track: 'js',
    order: 40,
    level: 'Easy',
    title: 'ESLint, Prettier and Git hooks: catch mistakes and end style arguments',
    concepts: ['tooling', 'code-quality', 'git'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain the different jobs of a linter and a formatter, read an ESLint flat config, make ESLint and Prettier work together, and run them on every commit and in CI.',
    ask: ['What is the difference between **linting** and **formatting**?', 'What is in an `eslint.config.js`?', 'Why do ESLint and Prettier sometimes fight, and how do you stop it?', 'How do Git hooks and CI keep the rules from being skipped?'],
    plain: 'Code reviews in my team are full of comments about spaces, quotes and unused variables. Can tools take care of that?',
    start: {
      know: 'You know npm scripts and basic Git commits.',
      need: 'Split the problem in two. A **formatter** decides how code looks and changes it for you. A **linter** finds code that is probably wrong. Each tool should do only its own job.'
    },
    words: [
      ['Linter', 'A tool that reads code and reports patterns that are likely bugs or bad practice, such as an unused variable.'],
      ['Formatter', 'A tool that rewrites code into one fixed layout: spaces, line breaks, quotes and commas.'],
      ['Rule', 'One check of the linter, such as `no-unused-vars`. Each rule can be off, a warning or an error.'],
      ['Flat config', 'The current ESLint settings format: one `eslint.config.js` file that exports a list of setting objects.'],
      ['Git hook', 'A script that Git runs at a moment such as before a commit. If it fails, the commit stops.'],
      ['Staged files', 'The changed files that you added with `git add` and that the next commit will contain.']
    ],
    big: [
      { figure: 'layers' },
      'The editor shows problems while you type, the hook stops bad commits, and CI is the final check that nobody can skip.'
    ],
    lesson: [
      {
        title: 'Two different jobs',
        body: [
          { word: ['Formatter', 'Prettier is the common one. It has very few options on purpose. You run it, and every file looks the same, whoever wrote it.'] },
          { word: ['Linter', 'ESLint is the common one. It does not care about spaces. It cares about meaning: a variable that is never used, a promise that nobody waits for, a hook called inside an `if`.'] },
          { table: { title: 'Who handles what', head: ['Example', 'Tool'], rows: [['2 spaces or 4, single or double quotes', 'Prettier'], ['a line that is too long', 'Prettier'], ['an unused import', 'ESLint'], ['`==` instead of `===`', 'ESLint'], ['a missing dependency in `useEffect`', 'ESLint with the React hooks plugin'], ['`await` forgotten in an async function', 'ESLint with typescript-eslint']] } },
          { figure: 'split' },
          { think: { q: 'Why not use ESLint rules for spaces and quotes too?', a: 'It works, but it is slow and noisy, and the rules fight with each other. A formatter just rewrites the file, so there is nothing left to argue about.' } }
        ]
      },
      {
        title: 'Rules and a flat config',
        body: [
          { word: ['Rule', 'Each rule has a name and a level: `"off"`, `"warn"` or `"error"`. Errors make the lint command fail, warnings only report.'] },
          { word: ['Flat config', 'Since ESLint 9, the settings live in `eslint.config.js`. It exports an array, and later entries override earlier ones for the files they match.'] },
          { code: { label: 'eslint.config.js', lang: 'js', src: "import js from '@eslint/js';\nimport tseslint from 'typescript-eslint';\nimport reactHooks from 'eslint-plugin-react-hooks';\nimport prettier from 'eslint-config-prettier';\n\nexport default [\n  { ignores: ['dist/'] },\n  js.configs.recommended,\n  ...tseslint.configs.recommended,\n  {\n    files: ['src/**/*.{ts,tsx}'],\n    plugins: { 'react-hooks': reactHooks },\n    rules: {\n      'react-hooks/rules-of-hooks': 'error',\n      'react-hooks/exhaustive-deps': 'warn',\n      eqeqeq: 'error',\n    },\n  },\n  prettier,\n];", notes: ['**`ignores`** keeps built files out.', 'The recommended sets give a good start. Your own object adds or changes rules for `src`.', '**`prettier`** comes last. It turns off every rule that would fight with Prettier.'] } },
          { play: { id: 'rule', title: 'Try it: a tiny lint rule', task: 'Add a line with `==` to the source and run again. Then add a second unused variable.', js: "const source = [\n  'const total = 10;',\n  'const unused = 5;',\n  'if (total === 10) console.log(total);'\n];\n\nconst problems = [];\nsource.forEach((line, i) => {\n  if (/[^=!]==[^=]/.test(line)) problems.push(`line ${i + 1}: use === (eqeqeq)`);\n  const m = line.match(/^const (\\w+)/);\n  if (m && !source.some((l, j) => j !== i && l.includes(m[1]))) problems.push(`line ${i + 1}: '${m[1]}' is never used (no-unused-vars)`);\n});\nconsole.log(problems.length ? problems.join('\\n') : 'no problems');" } },
          { think: { q: 'A rule is set to `"warn"`, and the team has 400 warnings. What usually happens?', a: 'People stop reading them. Make rules you care about errors, turn the others off, and fix or remove the rest.' } }
        ]
      },
      {
        title: 'Make ESLint and Prettier get along',
        body: [
          'Some older ESLint rules also check layout, such as where a comma goes. Prettier may write it one way and ESLint complain about it.',
          { list: ['Put **`eslint-config-prettier`** last in the config. It switches off all layout rules.', 'Run Prettier on its own, with `prettier --check .` in CI and `prettier --write .` on your machine.', 'Add a **`.prettierignore`** for built files, and keep the options in **`.prettierrc`**, so editors and CI agree.'] },
          { code: { label: '.prettierrc', lang: 'json', src: "{\n  \"singleQuote\": true,\n  \"trailingComma\": \"all\",\n  \"printWidth\": 100\n}", notes: ['A short file is the point. Pick once, and nobody discusses it again.'] } },
          { think: { q: 'Why is `prettier --check` in CI better than reviewers asking for formatting?', a: 'It is exact and takes no human time. The review can then be about what the code does.' } }
        ]
      },
      {
        title: 'Run them before each commit',
        body: [
          { word: ['Git hook', 'Git can run a script before a commit. Husky stores hooks in a `.husky` folder inside the repository, so every developer gets them after `npm install`.'] },
          { word: ['Staged files', 'Checking the whole project on every commit is slow. lint-staged runs the tools only on the files in this commit.'] },
          { code: { label: 'setup', lang: 'bash', src: "npm install --save-dev husky lint-staged\nnpx husky init\necho \"npx lint-staged\" > .husky/pre-commit", notes: ['**`husky init`** creates `.husky/pre-commit` and adds a `prepare` script to `package.json`, which installs the hooks.', 'The last line makes the pre-commit hook run lint-staged.'] } },
          { code: { label: 'package.json (part)', lang: 'json', src: "\"lint-staged\": {\n  \"*.{ts,tsx,js}\": [\"eslint --fix\", \"prettier --write\"],\n  \"*.{css,md,json}\": \"prettier --write\"\n}", notes: ['Fixable problems are fixed and added to the commit. Real errors stop the commit with a message.'] } },
          { play: { id: 'staged', title: 'Try it: which files does lint-staged touch?', task: 'Stage `README.md` too by adding it to `staged`. Which command runs for it?', js: "const staged = ['src/cart.tsx', 'src/styles.css'];\nconst all = [...staged, 'src/old-page.tsx', 'docs/notes.md'];\n\nconst tasks = [\n  { match: f => /\\.(ts|tsx|js)$/.test(f), run: ['eslint --fix', 'prettier --write'] },\n  { match: f => /\\.(css|md|json)$/.test(f), run: ['prettier --write'] }\n];\n\nfor (const f of staged) {\n  const t = tasks.find(t => t.match(f));\n  console.log(f, '->', t ? t.run.join(' then ') : 'nothing');\n}\nconsole.log('not checked now:', all.filter(f => !staged.includes(f)));" } },
          { think: { q: 'A developer runs `git commit --no-verify`. What still catches their mistakes?', a: 'CI. Hooks are a convenience on one machine and can be skipped, so CI must run lint and format checks too.' } }
        ]
      },
      {
        title: 'CI: the check nobody can skip',
        body: [
          'Add the same commands to the pipeline, and make the merge wait for them:',
          { code: { label: 'package.json scripts', lang: 'json', src: "\"scripts\": {\n  \"lint\": \"eslint .\",\n  \"format:check\": \"prettier --check .\",\n  \"typecheck\": \"tsc --noEmit\"\n}", notes: ['CI runs `npm run lint`, `npm run format:check` and `npm run typecheck`. Any failure blocks the merge.', 'Use `eslint --max-warnings 0` if warnings should block too.'] } },
          { think: { q: 'You add ESLint to an old project and get 2,000 errors. How do you start without blocking everyone?', a: 'Turn on a few important rules first, fix them in one commit, then add more step by step. Some teams also lint only changed files at first.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Rules that need types', body: [
        'Some typescript-eslint rules, such as finding promises nobody waits for, need type information. They are slower, so many teams turn them on only for CI.'
      ] },
      { title: 'Writing your own rule', body: [
        'A custom rule walks the syntax tree of the code. Teams write them for their own patterns, such as "do not import from another team\'s folder".'
      ] }
    ],
    walk: [
      'What each layer does on a normal day:',
      { lines: { title: 'From typing to merging', lang: 'text', rows: [
        ['editor on save', 'Prettier formats the file, ESLint underlines problems.'],
        ['git commit', 'The pre-commit hook runs lint-staged on the staged files.'],
        ['git push', 'CI runs lint, format check, type check and tests.'],
        ['merge', 'Allowed only when every check is green.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Using ESLint rules for spaces and quotes next to Prettier.', right: 'Let Prettier format, and put eslint-config-prettier last.' },
      { wrong: 'Hundreds of warnings that nobody fixes.', right: 'Make important rules errors and turn the rest off.' },
      { wrong: 'Relying only on Git hooks.', right: 'Hooks can be skipped. Run the same checks in CI.' },
      { wrong: 'Linting the whole project in the pre-commit hook.', right: 'Use lint-staged, so only changed files are checked.' },
      { wrong: 'Keeping an old `.eslintrc` file with ESLint 9.', right: 'Move to `eslint.config.js`, the flat config format.' }
    ],
    say: [
      'A formatter like Prettier decides how code looks and rewrites it, and a linter like ESLint finds code that is likely wrong, such as unused variables or broken rules of hooks. I keep their jobs separate and put eslint-config-prettier last, so ESLint never complains about layout.',
      'ESLint 9 uses a flat config, eslint.config.js, which exports an array of settings, usually the recommended sets plus typescript-eslint and the React hooks plugin.',
      'Husky runs lint-staged before each commit on the staged files only, and CI runs lint, prettier --check and tsc --noEmit on every pull request, because hooks can be skipped.'
    ],
    follow: [
      ['What does `eslint --fix` do?', 'It rewrites the code for rules that have a safe automatic fix, such as removing an unused import.'],
      ['Why is `exhaustive-deps` often a warning and not an error?', 'It sometimes asks for dependencies that the author left out on purpose. Many teams still treat it as an error and fix the code instead.'],
      ['How do you stop a rule for one line?', 'With a comment such as `// eslint-disable-next-line no-console`, and a short reason after it.'],
      ['Should the formatter run in CI?', 'Yes, as `prettier --check`, so unformatted code cannot be merged.']
    ],
    quiz: [
      ['Which tool finds an unused variable?', 'ESLint, the linter.'],
      ['Which tool decides single or double quotes?', 'Prettier, the formatter.'],
      ['What is the name of the ESLint 9 config file?', '`eslint.config.js`.'],
      ['What does eslint-config-prettier do?', 'It turns off ESLint rules that would fight with Prettier.'],
      ['What does lint-staged check?', 'Only the files staged for the commit.'],
      ['Why run the checks in CI too?', 'Hooks can be skipped with `--no-verify`.']
    ],
    takeaways: [
      'Formatter for looks, linter for likely bugs.',
      'ESLint 9 uses eslint.config.js, a list of settings.',
      'Put eslint-config-prettier last.',
      'Husky plus lint-staged checks only the staged files.',
      'CI runs the same checks, because hooks can be skipped.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 150', title: 'Three places to check code',
        desc: 'The editor checks while typing, a pre-commit hook checks before each commit, and CI checks every pull request before merging.',
        caption: 'Fast feedback first, the strict check last.',
        svg: `${B(10, 40, 100, 60, 'f-blue', 'editor', 'while typing')}${A('M114 70 H126')}${B(130, 40, 100, 60, 'f-yellow', 'pre-commit', 'staged files')}${A('M234 70 H246')}${B(250, 40, 100, 60, 'f-green', 'CI', 'cannot be skipped')}${T(180, 130, 'same rules in all three places', 'd-dim d-small d-mid')}`
      },
      {
        id: 'split', viewBox: '0 0 360 130', title: 'Formatter and linter',
        desc: 'Prettier changes how code looks. ESLint reports code that is probably wrong. eslint-config-prettier removes the overlap.',
        caption: 'No overlap means no fights.',
        svg: `${B(10, 30, 150, 64, 'f-blue', 'Prettier', 'spaces, quotes, commas')}${B(200, 30, 150, 64, 'f-green', 'ESLint', 'unused, ===, hooks')}${T(180, 118, 'eslint-config-prettier turns layout rules off', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['git-basics', 'commits and branches'], ['npm-bundlers', 'npm scripts and dev dependencies']],
    related: ['rules-of-hooks', 'sonarqube-quality-gates-security', 'gitlab-ci-mfe-pipeline', 'tsconfig-declarations'],
    staff: [
      'Keep one shared config package for all repositories.',
      'Treat a new rule like a migration: fix, then turn it on as an error.',
      'Make lint, format and type checks required for merging.'
    ],
    sources: [
      ['ESLint: Configuration files', 'https://eslint.org/docs/latest/use/configure/configuration-files'],
      ['typescript-eslint: Getting started', 'https://typescript-eslint.io/getting-started/'],
      ['Prettier: Integrating with linters', 'https://prettier.io/docs/integrating-with-linters'],
      ['Husky: Get started', 'https://typicode.github.io/husky/get-started.html'],
      ['lint-staged', 'https://github.com/lint-staged/lint-staged']
    ],
    portal: {
      good: ['Prettier formats, ESLint finds likely bugs; put eslint-config-prettier last so they never fight. ESLint 9 uses a flat eslint.config.js array with recommended sets, typescript-eslint and react-hooks.', 'Husky plus lint-staged checks staged files before each commit; CI runs eslint, prettier --check and tsc --noEmit because hooks can be skipped.'],
      code: { lang: 'js', tags: ['tooling', 'eslint', 'prettier'], src: "export default [\n  js.configs.recommended,\n  ...tseslint.configs.recommended,\n  prettier,\n];" }
    }
  });
})();
