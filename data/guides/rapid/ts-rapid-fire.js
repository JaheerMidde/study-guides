(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-rapid-fire', {
    schema: 3,
    id: 'ts-rapid-fire',
    track: 'rapid',
    order: 12,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'TypeScript rapid-fire: 15 quick questions',
    concepts: ['typescript', 'types', 'revision'],
    goal: 'After this guide you can answer 15 short TypeScript questions, each in about twenty seconds, with one use and one limit.',
    ask: ['**Basics:** `type` or `interface`? `any`, `unknown` or `never`? What remains at runtime?', '**Narrowing:** What is a type guard, and what is a discriminated union?', '**Reuse:** What is a generic? What do `Partial`, `Pick` and `Record` do?', '**From values:** `typeof`, `keyof`, `as const`, `satisfies`?', '**React:** How do you type props, events and refs?'],
    plain: 'If a job advert says TypeScript, quick questions about it come early. You use it every day, but can you also explain it in two sentences?',
    start: {
      know: 'You have written some TypeScript: types for variables, functions and objects.',
      need: 'Read each question, answer aloud, and only then open the answer. The form is always: what it is, one use, stop.'
    },
    words: [
      ['Structural typing', 'A value fits a type if it has the right shape. The name of the type does not matter.'], ['Type erasure', 'All types are removed while compiling. At runtime there is only JavaScript.'], ['Narrowing', 'After a check, TypeScript knows a more exact type.'], ['Discriminated union', 'Several shapes with one common field whose value says which shape it is.'], ['Generic', 'A type with a placeholder that is filled in at the use.'], ['Utility type', 'A ready-made type that makes a new type out of another one, such as `Partial`.'], ['Literal type', 'A type with exactly one value, such as `"red"`.'], ['Mapped type', 'A type that goes through all keys of another type.']
    ],
    big: [
      { figure: 'when' },
      { table: { title: 'The 15 questions', head: ['Basics', 'Narrowing and reuse', 'From values, and React'], rows: [['1. What does TypeScript add?', '6. Narrowing', '11. `typeof` and `keyof`'], ['2. `type` or `interface`', '7. Discriminated union', '12. `as const`, `satisfies`'], ['3. `any`, `unknown`, `never`', '8. Generics', '13. `as` and `!`'], ['4. Structural typing', '9. Utility types', '14. Data from outside'], ['5. Enum or union', '10. Mapped, conditional', '15. Typing React']] } }
    ],
    lesson: [
      { title: 'Basics: questions 1 to 5', body: [
        { word: ['Type erasure', 'The most important fact behind half of these questions: at runtime, there are no types.'] },
        { think: { q: '1. What does TypeScript give you, and what does it not give you?', a: 'It finds mistakes before the code runs, and it powers completion and safe renaming in the editor. It checks nothing at runtime: types are erased, so data from a server can still have the wrong shape.' } },
        { think: { q: '2. `type` or `interface`?', a: 'For object shapes both work. An `interface` can be extended and reopened: two declarations with the same name merge, which libraries use. A `type` can also describe unions, tuples and mapped types. I pick one for objects in a project and use `type` for everything else.' } },
        { think: { q: '3. `any`, `unknown` or `never`?', a: '`any` switches checking off. `unknown` also accepts everything, but I must check before I use it. `never` has no value at all: a function that always throws, or a case that cannot happen. So: `unknown` instead of `any`, and `never` for exhaustive checks.' } },
        { word: ['Structural typing', 'TypeScript compares shapes and not names.'] },
        { think: { q: '4. A function wants `{ id: string }` and you hand over a user with ten fields. Is that allowed?', a: 'Yes, because the shape contains what is needed. The one exception: an object **literal** written directly in the call may not have extra fields. This excess property check catches typing mistakes.' } },
        { word: ['Literal type', '`type Size = "S" | "M"` allows exactly two values.'] },
        { think: { q: '5. Enum or union of literals?', a: 'I prefer a union of strings. It disappears at runtime and works with plain values from JSON. An `enum` creates a real object, and a numeric one is easy to misuse. If I need the values at runtime too, I use an `as const` object.' } }
      ] },
      { title: 'Narrowing: questions 6 and 7', body: [
        { word: ['Narrowing', '`typeof`, `in`, `instanceof`, `===` and `Array.isArray` are normal JavaScript checks. TypeScript reads along.'] },
        { think: { q: '6. What is a type guard?', a: 'A check that narrows a type. Built in: `typeof x === "string"`. My own one: a function with the return type `x is User`. TypeScript believes it without checking it, so a wrong guard is a hidden `as`.' } },
        { word: ['Discriminated union', '`{ status: "ok", data } | { status: "error", message }`.'] },
        { play: { id: 'union', title: 'Try it: the check that TypeScript reads', task: 'Remove `case "error"`. At runtime the last line throws. TypeScript would already complain while writing. Why?', js: '// type Result = { status: \'loading\' } | { status: \'ok\', data: string[] } | { status: \'error\', message: string }\nfunction text(result) {\n  switch (result.status) {\n    case \'loading\': return \'Loading…\';\n    case \'ok\': return result.data.length + \' found\';       // data exists only here\n    case \'error\': return \'Failed: \' + result.message;       // message exists only here\n    default: { const missing /* : never */ = result; throw new Error(\'unknown \' + missing.status); }\n  }\n}\nfor (const r of [{ status: \'loading\' }, { status: \'ok\', data: [\'a\', \'b\'] }, { status: \'error\', message: \'offline\' }]) console.log(text(r));' } },
        { think: { q: '7. Why a discriminated union instead of three optional fields?', a: 'With `data?`, `error?` and `loading?`, impossible combinations are allowed, for example data and error together. The union allows only the three real states. In a `switch`, a `never` in the default case makes the compiler report a forgotten state.' } }
      ] },
      { title: 'Reuse: questions 8 to 10', body: [
        { word: ['Generic', '`function first<T>(list: T[]): T | undefined`. `T` is filled in by the call.'] },
        { think: { q: '8. When do you need a generic?', a: 'When two places must have the **same** type that I do not know yet, for example input and output. With `any` this connection gets lost. A constraint such as `T extends { id: string }` says what I need from it. If `T` occurs only once, I do not need a generic.' } },
        { word: ['Utility type', '`Partial` makes all fields optional, `Pick` and `Omit` choose fields, `Record<K, V>` is a table, `ReturnType` takes the result of a function.'] },
        { think: { q: '9. Which utility types do you really use?', a: '`Partial<User>` for an update, `Omit<User, "id">` for a new user without an id, `Record<Status, string>` for a table that must contain every status, `Awaited<ReturnType<typeof load>>` for what a function loads. So a change in `User` reaches all of them.' } },
        { word: ['Mapped type', '`{ [K in keyof T]: … }` is a loop over keys. This is how `Partial` is built.'] },
        { think: { q: '10. Mapped type and conditional type, each in one sentence?', a: 'A mapped type makes a new type by going through every key of another one. A conditional type is an if: `T extends string ? A : B`, and with `infer` it can take a part out, such as the element type of an array. I use both in libraries and rarely in application code.' } }
      ] },
      { title: 'From values: questions 11 to 14', body: [
        { think: { q: '11. What do `typeof` and `keyof` do with types?', a: '`typeof config` gives the type of an existing value. `keyof` gives the names of the keys as a union. Together, `keyof typeof icons` is "all names of icons", without a second list that could become outdated.' } },
        { play: { id: 'const', title: 'Try it: what is left at runtime', task: 'All comments with types would disappear. Does `as const` protect the object? Try to change it.', js: 'const sizes = [\'S\', \'M\', \'L\'] /* as const */;\n// type Size = (typeof sizes)[number]        ->  \'S\' | \'M\' | \'L\'\nconst isSize = x => sizes.includes(x);       // : x is Size\nconsole.log(isSize(\'M\'), isSize(\'XL\'));\n\nsizes.push(\'XL\');                            // TypeScript would refuse this\nconsole.log(isSize(\'XL\'), Object.isFrozen(sizes));' } },
        { think: { q: '12. `as const` and `satisfies`?', a: '`as const` keeps the exact values as literal types and makes everything readonly, for the compiler only. `satisfies` checks a value against a type **without** changing its own, more exact type. So a table of routes is checked, and I still know each single key.' } },
        { think: { q: '13. What is wrong with `as` and `!`?', a: 'Both tell the compiler to be silent, and neither checks anything. `value!` says "not null", and at runtime it may be null all the same. I use them only where I know more than the compiler, for example after a test, and prefer a real check.' } },
        { think: { q: '14. How do you type the answer of a server?', a: 'As `unknown`, and then I check it at the border, for example with Zod: one schema gives me the check at runtime and the type through `z.infer`. After that border, the rest of the app can trust the type. `as User` would only be a promise.' } }
      ] },
      { title: 'React: question 15', body: [
        { lines: { title: 'The five that come up', lang: 'tsx', rows: [
          ['type Props = { title: string; children?: React.ReactNode };', 'Props as a type. `ReactNode` is everything that can be rendered.'],
          ["type BoxProps = React.ComponentProps<'button'> & { busy?: boolean };", 'All props of a button, plus one of your own.'],
          ['const [user, setUser] = useState<User | null>(null);', 'Write the type if the first value does not show it.'],
          ['const input = useRef<HTMLInputElement>(null);', 'A ref to an element. `current` can be null.'],
          ['(e: React.ChangeEvent<HTMLInputElement>) => …', 'An event handler. Written inline, TypeScript knows the type by itself.']
        ] } },
        { think: { q: '15. How do you type a generic list component?', a: '`function List<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode })`. The type of `items` flows into `render`, so inside the callback `item` is known exactly. I do not use `React.FC`, because it does not allow such type parameters.' } }
      ] }
    ],
    deeper: [
      { title: 'strict, and what it switches on', body: [
        '`"strict": true` is a bundle of options. The two most important ones: `strictNullChecks` makes `null` and `undefined` types of their own, and `noImplicitAny` forbids forgotten types. `noUncheckedIndexedAccess` is not part of it: with it, `list[0]` has the type `T | undefined`, which is more honest.'
      ] },
      { title: 'Which mistakes TypeScript does not find', body: [
        'Wrong logic, wrong data from outside, reading beyond the end of an array, and everything behind an `any`. One `any` spreads: whatever you calculate from it is `any` as well. Look for `any` first if an error surprises you although "everything is typed".'
      ] },
      { title: 'Types and build', body: [
        'Vite, esbuild and Next.js only remove the types. They do not check them during development. So `tsc --noEmit` belongs into the pipeline as a step of its own. An app can start even though the types are wrong.'
      ] },
      { title: 'When a type becomes too clever', body: [
        'If colleagues cannot read a type, it costs more than it saves. Slow completion is a second sign. Often two simple types are better than one with three conditions. Saying this in an interview shows more experience than a complicated type on the board.'
      ] }
    ],
    walk: [
      'Three answers in the form that works on the telephone. Read them aloud, and look at the clock:',
      { code: { label: 'twenty seconds each', lang: 'text', src: '"unknown or any?"\nany switches the type checker off. unknown accepts everything too,\nbut I have to narrow it before I can use it.\nI use unknown for data from outside, for example after JSON.parse.\n\n"What is a discriminated union?"\nSeveral object types with one common field that tells them apart.\nFor example a request state with status loading, ok or error.\nIn each case of a switch, TypeScript knows exactly which fields exist.\n\n"When do you use generics?"\nWhen input and output share a type that the caller decides,\nfor example a useLocalStorage hook. If the type parameter is used\nonly once, I leave it out.', notes: ['**First what it is**, then one use from your own work, then stop.', '**The third answer also names a limit.** That shows that you have really used it.'] } }
    ],
    mistakes: [
      { wrong: '"TypeScript checks the data from the API."', right: 'Types are erased. Check at the border.' },
      { wrong: '`as User` after `response.json()`', right: '`unknown`, then a schema or a guard.' },
      { wrong: 'Three optional fields for loading, data and error.', right: 'A discriminated union.' },
      { wrong: '"`interface` is faster" or other half-knowledge.', right: 'Name the real difference: merging and extending against unions.' }
    ],
    say: [
      'TypeScript checks at compile time and is erased afterwards, so anything from outside is unknown until I validate it, usually with a schema.',
      'I model states as discriminated unions and add a never check in the default case, so the compiler tells me when a case is missing.',
      'I derive types from values with typeof, keyof and as const, and I use satisfies to check a value without widening it.',
      'Generics are for connecting types that the caller decides. If a type parameter appears only once, it is not needed.'
    ],
    follow: [
      ['How would you bring TypeScript into an old project?', 'File by file: `allowJs`, then rename, beginning with helpers that many files use. `strict` from the start for new files, if possible. No large rewrite, and a counter for `any` that may only go down.'],
      ['What does `extends` mean in three places?', 'With an interface it adds fields. After a type parameter it is a condition: "T must at least be this". In a conditional type it is the question "does it fit?".'],
      ['What is a branded type?', 'A `string` with an invisible mark, so that a `UserId` cannot be handed over as an `OrderId`. It costs nothing at runtime. Useful for ids and for checked values.'],
      ['How do you type `Object.keys`?', 'It returns `string[]`, on purpose: at runtime an object can have more keys than its type says. If I am sure, I write a small helper with `as (keyof T)[]` in one place.']
    ],
    quiz: [
      ['What remains of an interface at runtime?', 'Nothing.'],
      ['Which type forces you to check before use?', '`unknown`'],
      ['What does `keyof typeof icons` give?', 'The names of all keys of `icons` as a union.'],
      ['Does `as const` freeze an object?', 'Not at runtime. Only the compiler refuses changes.'],
      ['Which utility type makes all fields optional?', '`Partial`'],
      ['What does `!` after a value check?', 'Nothing. It only silences the compiler.']
    ],
    takeaways: [
      'What, one use, stop.',
      'Types are gone at runtime.',
      '`unknown` at the border, exact types inside.',
      'Unions for states, `never` for completeness.',
      'Derive types from values.'
    ],
    figures: [
      { id: 'when', viewBox: '0 0 360 130', title: 'When does TypeScript check?', desc: 'Writing and building with types, the browser without types, data from outside unchecked.', caption: 'Everything to the right of the line knows no types. Data that arrive there must be checked by code.',
        svg: `${B(4, 20, 86, 46, 'f-blue', 'editor')}${A('M92 43 H110')}${B(114, 20, 86, 46, 'f-blue', 'tsc')}${L('M218 8 V122')}${A('M202 43 H234')}${B(238, 20, 118, 46, 'f-yellow', 'browser', 'only JavaScript')}${B(238, 80, 118, 40, 'f-red', 'API data')}${A('M297 78 V68')}${T(108, 100, 'types exist', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'narrow', viewBox: '0 0 360 120', title: 'How a type becomes narrower', desc: 'From unknown to object to user.',
        svg: frames([['unknown', 'The value comes from outside. Nothing may be done with it.'], ['object | null', 'After `typeof x === "object"`: it is an object, or null.'], ['object', 'After `x !== null`: it is really an object.'], ['{ id: unknown }', 'After `"id" in x`: the field exists, but its type is open.'], ['{ id: string }', 'After `typeof x.id === "string"`: now `x.id.length` is allowed.']].map(([s, t], i) => [t, `${B(30 + i * 12, 30, 300 - i * 24, 56, i === 4 ? 'f-green' : i ? 'f-blue' : 'f-red', s)}`])) }
    ],
    after: [{ stepper: 'narrow' }],
    demos: [],
    prereqs: [['ts-basics', 'types for values and functions'], ['ts-narrowing-unions', 'checks and unions'], ['ts-types-from-values', '`typeof`, `keyof`, `as const`'], ['ts-typing-react', 'props and events'], ['ts-conditional-mapped-types', 'mapped and conditional types']],
    related: ['ts-narrowing-unions', 'ts-types-from-values', 'ts-typing-react', 'ts-branded-zod', 'unknown'],
    staff: ['Speak about where types stop: at the borders of the system.', 'Say what strictness you would demand in a team, and how you would get there.', 'Prefer types that others can read.'],
    sources: [
      ['TypeScript Handbook: Narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
      ['TypeScript Handbook: Generics', 'https://www.typescriptlang.org/docs/handbook/2/generics.html'],
      ['TypeScript Handbook: Utility Types', 'https://www.typescriptlang.org/docs/handbook/utility-types.html'],
      ['React: Using TypeScript', 'https://react.dev/learn/typescript']
    ],
    portal: { good: ['Types are erased, so outside data is `unknown` until a schema has checked it. `any` switches checking off; `never` marks impossible cases. Model states as discriminated unions.', '`typeof`, `keyof` and `as const` derive types from values; `satisfies` checks without widening; `as` and `!` check nothing. Generics connect types that the caller decides.'], code: { lang: 'tsx', tags: ['typescript', 'revision'], src: 'type Result<T> = { status: \'loading\' } | { status: \'ok\'; data: T } | { status: \'error\'; message: string };\n\nconst sizes = [\'S\', \'M\', \'L\'] as const;\ntype Size = (typeof sizes)[number];                       // \'S\' | \'M\' | \'L\'\nconst isSize = (x: unknown): x is Size => sizes.includes(x as Size);\n\nconst routes = { home: \'/\', cart: \'/cart\' } satisfies Record<string, string>;\ntype Route = keyof typeof routes;                         // \'home\' | \'cart\'\n\nfunction List<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode }) {\n  return <>{items.map(render)}</>;\n}' } }
  });
})();
