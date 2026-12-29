(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  registerGuide('tsconfig-declarations', {
    schema: 3,
    id: 'tsconfig-declarations',
    track: 'ts',
    order: 7,
    level: 'Easy',
    title: 'tsconfig.json, strict mode and .d.ts files: set up TypeScript in a frontend project',
    concepts: ['typescript', 'tooling'],
    verified: '2026-12-29',
    goal: 'After this guide you can read a tsconfig.json for a Vite or Next.js app, explain what strict turns on, and add types for a library or a global value with a .d.ts file.',
    ask: ['What do the most common `tsconfig.json` options do?', 'What does **`strict`** turn on, and why should it stay on?', 'Who turns TypeScript into JavaScript in a bundler project?', 'What is a **`.d.ts`** file, and when do you write one?'],
    plain: 'Every new project comes with a tsconfig.json full of options I do not understand. Which ones matter, and what do I do when a library has no types?',
    start: {
      know: 'You know basic types, interfaces and unions in TypeScript.',
      need: 'TypeScript does two separate jobs: **checking** your code, and **turning** it into JavaScript. In most frontend projects, TypeScript only checks, and the bundler turns. Many options make sense once you know which job they belong to.'
    },
    words: [
      ['tsconfig.json', 'The settings file of a TypeScript project. Editors and `tsc` read it.'],
      ['Strict mode', 'The `strict` option, which turns on a family of stricter checks, such as no hidden `any` and no forgotten `null`.'],
      ['Type checking', 'Finding type mistakes without running the code. `tsc --noEmit` does only this.'],
      ['Declaration file', 'A `.d.ts` file. It contains only types, no code, and describes JavaScript that exists elsewhere.'],
      ['@types package', 'An npm package with declaration files for a library that has no types of its own, such as `@types/lodash`.'],
      ['Module resolution', 'How TypeScript finds the file behind an import like `\'./util\'` or `\'react\'`.']
    ],
    big: [
      { figure: 'jobs' },
      'If the bundler builds the JavaScript, TypeScript errors do not stop the dev server. Run `tsc --noEmit` in CI, so that a type error still fails the pipeline.'
    ],
    lesson: [
      {
        title: 'Reading a tsconfig.json',
        body: [
          { word: ['tsconfig.json', 'It has `compilerOptions` (how to check) and `include` (which files). Many projects start from a template, so read it once and keep the parts you understand.'] },
          { lines: { title: 'A typical tsconfig.json for a Vite and React app', lang: 'json', rows: [
            ['"target": "ES2022",', 'Which JavaScript features the output may use.'],
            ['"lib": ["ES2022", "DOM", "DOM.Iterable"],', 'Which built-in types exist: the language plus the browser APIs.'],
            ['"module": "ESNext",', 'Write `import` and `export` as they are.'],
            ['"moduleResolution": "bundler",', 'Find files like a bundler does, so imports need no `.js` endings.'],
            ['"jsx": "react-jsx",', 'Understand JSX with the modern React transform.'],
            ['"strict": true,', 'Turn on the strict family of checks.'],
            ['"noEmit": true,', 'Only check. The bundler writes the JavaScript.'],
            ['"skipLibCheck": true,', 'Do not check the `.d.ts` files inside `node_modules`, which saves time.'],
            ['"include": ["src"]', 'Check the files in the `src` folder.']
          ] } },
          { think: { q: 'A project has `"noEmit": true`. Where does the JavaScript in the browser come from?', a: 'From the bundler, such as Vite or Next.js. It removes the types itself, very fast, and leaves the checking to TypeScript.' } }
        ]
      },
      {
        title: 'Strict mode: keep it on',
        body: [
          { word: ['Strict mode', 'One switch that turns on several checks. In TypeScript 6.0 and later it is on by default. Older projects need `"strict": true`.'] },
          { table: { title: 'The checks you notice first', head: ['Check', 'Catches'], rows: [['`strictNullChecks`', 'using a value that may be `null` or `undefined`'], ['`noImplicitAny`', 'a parameter with no type that silently became `any`'], ['`strictFunctionTypes`', 'passing a function that accepts too little'], ['`useUnknownInCatchVariables`', 'treating a caught error as if you knew its type']] } },
          { play: { id: 'nulls', title: 'Try it: the bug that strictNullChecks finds', task: 'Search for an id that does not exist, such as 9. What happens at run time?', js: "const users = [{ id: 1, name: 'Asha' }, { id: 2, name: 'Ravi' }];\n\n// Without strict, TypeScript lets this pass: find() looks like it returns a user.\n// With strict, the type is User | undefined, and the next line is an error.\nfunction nameOf(id) {\n  const user = users.find(u => u.id === id);\n  return user.name.toUpperCase();\n}\n\nconsole.log(nameOf(1));\ntry { console.log(nameOf(9)); } catch (e) { console.log('crash:', e.message); }" } },
          { think: { q: 'A team turns strict off because it shows 300 errors. What is a better plan?', a: 'Keep strict on for new files, or turn it on and fix the errors folder by folder. Each of those errors is a place where the code may crash.' } }
        ]
      },
      {
        title: 'Two options worth adding',
        body: [
          { list: ['**`noUncheckedIndexedAccess`:** `list[5]` and `record[key]` get the type `T | undefined`, because the item may not exist. It catches the same kind of crash as above, for arrays and objects.', '**`verbatimModuleSyntax`:** imports that are only types must be written `import type { User } from \'./types\'`. Then every tool knows which imports to remove, and nothing is removed by mistake.'] },
          { code: { label: 'with noUncheckedIndexedAccess', lang: 'ts', src: "const prices: Record<string, number> = { pen: 20 };\nconst p = prices['pencil'];   // number | undefined\nconsole.log(p.toFixed(2));    // error: p may be undefined\nconsole.log((p ?? 0).toFixed(2));", notes: ['The error shows up while you write, not as a crash in production.'] } },
          { play: { id: 'index', title: 'Try it: the crash that noUncheckedIndexedAccess prevents', task: 'Ask for the price of "pen" instead. Then change the last line to use `?? 0`.', js: "const prices = { pen: 20, book: 150 };\nconst item = 'pencil';\n\n// Without the option, TypeScript says prices[item] is a number.\n// With it, the type is number | undefined, and the next line is flagged.\ntry {\n  console.log(prices[item].toFixed(2));\n} catch (e) {\n  console.log('crash:', e.message);\n}" } },
          { think: { q: 'Why would a team not turn on `noUncheckedIndexedAccess`?', a: 'It adds checks in many places where you already know the item exists, such as a loop over the array\'s own indexes. Many teams accept that cost.' } }
        ]
      },
      {
        title: 'Declaration files: types without code',
        body: [
          { word: ['Declaration file', 'A `.d.ts` file only says what exists and what types it has. It is never run. Libraries ship them next to their JavaScript.'] },
          { word: ['@types package', 'Some libraries are plain JavaScript. The community writes their types in the DefinitelyTyped project, published as `@types/name`. Install it as a dev dependency.'] },
          { stepper: 'lookup' },
          { think: { q: 'You import a library, and TypeScript says "Could not find a declaration file". What do you try first?', a: 'Check for `@types/name` on npm and install it. Only if none exists, write a small declaration yourself.' } }
        ]
      },
      {
        title: 'Writing your own .d.ts',
        body: [
          'Three cases come up again and again in frontend projects:',
          { code: { label: 'src/types/global.d.ts', lang: 'ts', src: "// 1. A library without types: describe only what you use.\ndeclare module 'tiny-confetti' {\n  export default function confetti(options?: { count?: number }): void;\n}\n\n// 2. Files that the bundler can import, such as SVG or CSS modules.\ndeclare module '*.svg' {\n  const url: string;\n  export default url;\n}\n\n// 3. A value that a script puts on window, such as an analytics function.\ndeclare global {\n  interface Window {\n    dataLayer: unknown[];\n  }\n}\nexport {};", notes: ['**`declare module`** gives types to an import path.', '**`declare global`** adds to built-in types. The `export {}` makes the file a module, which this form needs.', 'Make sure the file is inside `include`, or TypeScript never reads it.'] } },
          { word: ['Module resolution', 'With `"moduleResolution": "bundler"`, TypeScript reads a package\'s `exports` field and its `types` entries, the same way the bundler finds the JavaScript.'] },
          { think: { q: 'Why describe only the functions you use, and not the whole library?', a: 'It is quick and honest. Types you guess for parts you never call can be wrong, and nobody would notice.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Path aliases', body: [
        '`"paths": { "@/*": ["./src/*"] }` lets you import `@/components/Button`. The bundler needs the same alias, or the build fails although the editor is happy.'
      ] },
      { title: 'Project references', body: [
        'Large repositories split code into several tsconfig files that point to each other with `references`. `tsc --build` then checks only what changed.'
      ] }
    ],
    walk: [
      'The scripts that make type errors fail the pipeline, in package.json:',
      { word: ['Type checking', '`tsc --noEmit` reads every file, reports type mistakes and writes nothing. It is the step that makes a type error fail the pipeline.'] },
      { code: { label: 'package.json', lang: 'json', src: "{\n  \"scripts\": {\n    \"dev\": \"vite\",\n    \"build\": \"tsc --noEmit && vite build\",\n    \"typecheck\": \"tsc --noEmit\"\n  }\n}", notes: ['**`tsc --noEmit`** checks every file and writes nothing. If it finds an error, the `&&` stops the build.', 'Vite itself only removes types and does not check them, so this step is what keeps errors out of production.'] } }
    ],
    mistakes: [
      { wrong: 'Turning `strict` off to make errors go away.', right: 'Keep it on and fix the errors. Each one is a possible crash.' },
      { wrong: 'Thinking the dev server checks types.', right: 'Vite and similar tools only remove types. Run `tsc --noEmit` in CI.' },
      { wrong: 'Writing a huge `.d.ts` for a library you barely use.', right: 'Look for `@types/name` first, then describe only what you call.' },
      { wrong: 'A `declare global` file that TypeScript never reads.', right: 'Put it inside `include`, and add `export {}`.' },
      { wrong: 'Adding a path alias only in tsconfig.json.', right: 'Add the same alias to the bundler config.' }
    ],
    say: [
      'In a bundler project TypeScript only checks, with noEmit, and the bundler turns the code into JavaScript. So I run tsc --noEmit in CI, because the dev server does not stop on type errors.',
      'The important options are target and lib for what exists, module and moduleResolution bundler for imports, jsx for React, and strict, which turns on strictNullChecks, noImplicitAny and the rest. I also like noUncheckedIndexedAccess and verbatimModuleSyntax.',
      'A .d.ts file holds only types for code that exists elsewhere. For an untyped library I first install @types, and otherwise write declare module for the parts I use. declare global adds things like a field on Window.'
    ],
    follow: [
      ['What is the difference between `target` and `lib`?', '`target` decides which syntax the output uses. `lib` decides which built-in APIs TypeScript knows about.'],
      ['What does `skipLibCheck` skip?', 'Type checking of `.d.ts` files, mostly those in `node_modules`. Your own code is still checked.'],
      ['How do you type environment variables in Vite?', 'Extend the `ImportMetaEnv` interface in a `.d.ts` file, so `import.meta.env.VITE_API_URL` gets a type.'],
      ['Why `import type`?', 'It says the import is only for types, so tools can remove it safely, and nothing runs at import time.']
    ],
    quiz: [
      ['What does `noEmit` mean?', 'Only check, write no JavaScript.'],
      ['Name two checks that `strict` turns on.', '`strictNullChecks` and `noImplicitAny`, for example.'],
      ['Does Vite stop on type errors?', 'No. Run `tsc --noEmit` for that.'],
      ['What is in a `.d.ts` file?', 'Only types, no code.'],
      ['Where do types for an untyped library usually come from?', 'An `@types/name` package.'],
      ['How do you add a field to `Window`?', 'With `declare global { interface Window { … } }`.']
    ],
    takeaways: [
      'TypeScript checks, the bundler builds. Run tsc --noEmit in CI.',
      'Keep strict on. It finds the crashes before users do.',
      'noUncheckedIndexedAccess and verbatimModuleSyntax are worth adding.',
      'A .d.ts file holds types only. Try @types first.',
      'declare module for untyped imports, declare global for Window.'
    ],
    figures: [
      {
        id: 'jobs', viewBox: '0 0 360 160', title: 'Checking and building are separate',
        desc: 'Your TypeScript files go two ways. tsc with noEmit checks them and reports errors. The bundler removes the types and writes JavaScript for the browser.',
        caption: 'If only the bundler runs, type errors are never reported.',
        svg: `${B(10, 55, 90, 50, 'f-blue', '.ts files')}${A('M104 70 L150 40')}${A('M104 90 L150 120')}${B(154, 15, 120, 50, 'f-yellow', 'tsc --noEmit', 'checks types')}${B(154, 95, 120, 50, 'f-green', 'bundler', 'removes types')}${A('M278 120 H296')}${B(300, 95, 50, 50, 'f-grey', '.js')}`
      }
    ],
    steppers: [
      {
        id: 'lookup', viewBox: '0 0 360 130', title: 'Where TypeScript looks for types',
        desc: 'For an import, TypeScript first looks for types shipped with the package, then for an @types package, then for your own declare module. If none exists, it reports a missing declaration.',
        svg: `<g class="step-frame" data-caption="1. Types shipped with the package, found through its exports or types field.">${B(20, 30, 320, 64, 'f-green', 'package ships .d.ts', 'react, zod, vite')}</g><g class="step-frame" data-caption="2. If there are none, an @types package installed in node_modules.">${B(20, 30, 320, 64, 'f-blue', '@types/name', 'from DefinitelyTyped')}</g><g class="step-frame" data-caption="3. If there is none, a declare module in one of your own .d.ts files.">${B(20, 30, 320, 64, 'f-yellow', 'your global.d.ts', 'declare module')}</g><g class="step-frame" data-caption="4. Otherwise: an error, or an implicit any if strict is off.">${B(20, 30, 320, 64, 'f-red', 'no types found', 'Could not find a declaration file')}</g>`
      }
    ],
    demos: [],
    prereqs: [['ts-basics', 'types, interfaces and unions'], ['npm-bundlers', 'what a bundler does']],
    related: ['unknown', 'ts-narrowing-unions', 'vite-dev-vs-prod', 'ts-typing-react'],
    staff: [
      'Make tsc --noEmit a required CI step.',
      'Turn on strict for new packages from the start.',
      'Keep path aliases in one shared config used by all tools.'
    ],
    sources: [
      ['TypeScript: TSConfig reference', 'https://www.typescriptlang.org/tsconfig/'],
      ['TypeScript: Declaration files introduction', 'https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html'],
      ['DefinitelyTyped', 'https://github.com/DefinitelyTyped/DefinitelyTyped'],
      ['Vite: TypeScript', 'https://vite.dev/guide/features.html#typescript']
    ],
    portal: {
      good: ['In bundler projects TypeScript only checks (noEmit) and the bundler strips types, so run tsc --noEmit in CI. Key options: target, lib, module, moduleResolution bundler, jsx, strict.', 'strict turns on strictNullChecks, noImplicitAny and more; .d.ts files hold types only: try @types first, then declare module, and declare global for Window.'],
      code: { lang: 'ts', tags: ['typescript', 'tsconfig'], src: "declare module 'tiny-confetti' {\n  export default function confetti(o?: { count?: number }): void;\n}\ndeclare global { interface Window { dataLayer: unknown[] } }\nexport {};" }
    }
  });
})();
