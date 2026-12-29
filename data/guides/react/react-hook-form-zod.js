(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  registerGuide('react-hook-form-zod', {
    schema: 3,
    id: 'react-hook-form-zod',
    track: 'react',
    order: 43,
    level: 'Medium',
    title: 'Forms with React Hook Form and Zod: fewer re-renders, one set of rules',
    concepts: ['react', 'forms', 'validation', 'typescript'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a form with React Hook Form, describe its rules once in a Zod schema, show accessible error messages, and reuse the same schema on the server.',
    ask: ['Why does React Hook Form re-render less than a form built with `useState`?', 'What does `register` give an input?', 'What is a **schema**, and how does Zod connect to the form?', 'Why must the server check the data again?'],
    plain: 'My signup form has ten `useState` calls, a check function and error flags, and it lags when I type. How do teams build bigger forms?',
    start: {
      know: 'You know controlled and uncontrolled inputs, and basic TypeScript types.',
      need: 'Two ideas carry the whole guide. React Hook Form lets the **browser** hold the input values, so React does not render on every key. Zod writes the **rules once** as data, and both the form and the server use them.'
    },
    words: [
      ['register', 'A function from React Hook Form. `register(\'email\')` returns the props an input needs: `name`, `onChange`, `onBlur` and `ref`.'],
      ['Uncontrolled input', 'An input whose current value lives in the DOM, not in React state.'],
      ['Schema', 'A description of what valid data looks like: which fields, which types, which limits.'],
      ['Resolver', 'The bridge that lets React Hook Form check values with a schema library such as Zod.'],
      ['Validation mode', 'When the form checks the fields: on submit, on blur, or on every change.'],
      ['Controller', 'A React Hook Form component for inputs that cannot take a ref, such as many date pickers from UI libraries.']
    ],
    big: [
      { figure: 'flow' },
      'Typing does not render the form. Only the parts that show an error or a changed state render again.'
    ],
    lesson: [
      {
        title: 'Why useState forms get slow',
        body: [
          'With a controlled input, every key press calls `setState`, and the whole form component renders again. With twenty fields and a few heavy children, typing starts to lag.',
          { word: ['Uncontrolled input', 'The browser already keeps the value of every input. React Hook Form reads it only when needed, for example on submit or when a check runs.'] },
          { play: { id: 'renders', title: 'Try it: count the renders', task: 'Type the word "hello" in both models by adding letters to `keys`. How many renders does each make?', js: "const keys = ['h', 'i'];\n\n// Controlled: state changes on every key, so the form renders every time.\nlet controlled = 1;\nfor (const k of keys) controlled++;\n\n// Uncontrolled: the DOM keeps the text. React renders only on submit with errors.\nlet uncontrolled = 1;\nconst hasErrorOnSubmit = false;\nif (hasErrorOnSubmit) uncontrolled++;\n\nconsole.log('controlled renders:', controlled);\nconsole.log('uncontrolled renders:', uncontrolled);" } },
          { think: { q: 'Does this mean controlled inputs are wrong?', a: 'No. They are fine for small forms, and needed when each key must change something on screen, such as a live preview.' } }
        ]
      },
      {
        title: 'useForm and register',
        body: [
          { word: ['register', 'Spread it onto an input: `<input {...register(\'email\')} />`. The ref lets the library read the value, and `onChange` and `onBlur` tell it when to check.'] },
          { code: { label: 'signup.jsx', lang: 'jsx', src: "import { useForm } from 'react-hook-form';\n\nexport function Signup() {\n  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({\n    defaultValues: { email: '', age: '' },\n  });\n\n  async function onValid(values) {\n    await saveUser(values);\n  }\n\n  return (\n    <form onSubmit={handleSubmit(onValid)} noValidate>\n      <label htmlFor=\"email\">Email</label>\n      <input id=\"email\" type=\"email\" {...register('email', { required: 'Enter your email' })} />\n      {errors.email && <p role=\"alert\">{errors.email.message}</p>}\n      <button disabled={isSubmitting}>Sign up</button>\n    </form>\n  );\n}", notes: ['**`handleSubmit(onValid)`** runs the checks first. `onValid` is called only when every field passes.', '**`isSubmitting`** is true while `onValid` runs, so the button cannot be pressed twice.', '`noValidate` turns off the browser bubbles, because the form shows its own messages.'] } },
          { word: ['Validation mode', 'The default mode is `onSubmit`: nothing is checked until the first submit. After that, a field is checked again on each change. `mode: \'onTouched\'` checks a field when the user leaves it, which many people find friendlier.'] },
          { think: { q: 'A user fills in a wrong email and moves on. With the default mode, when do they see the message?', a: 'Only after pressing submit. After that first submit, the message updates as they type.' } }
        ]
      },
      {
        title: 'Rules in one place with Zod',
        body: [
          { word: ['Schema', 'With Zod you write the rules as an object. `schema.safeParse(data)` gives either the clean data or a list of problems, each with a field and a message.'] },
          { play: { id: 'schema', title: 'Try it: a tiny schema checker', task: 'Change the age to "17". Then remove the email. Which messages appear?', js: "// A small model of what a schema library does.\nconst rules = {\n  email: v => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v) || 'Enter a valid email',\n  age: v => (Number.isInteger(Number(v)) && Number(v) >= 18) || 'You must be 18 or older',\n};\n\nfunction safeParse(data) {\n  const problems = Object.entries(rules)\n    .map(([field, check]) => [field, check(data[field] ?? '')])\n    .filter(([, ok]) => ok !== true);\n  return problems.length ? { success: false, problems } : { success: true, data: { ...data, age: Number(data.age) } };\n}\n\nconsole.log(safeParse({ email: 'asha@example.com', age: '21' }));\nconsole.log(safeParse({ email: 'asha@', age: '21' }));" } },
          'The real Zod code is shorter and gives you a TypeScript type for free:',
          { code: { label: 'signup-schema.ts', lang: 'ts', src: "import { z } from 'zod';\n\nexport const signupSchema = z.object({\n  email: z.email({ error: 'Enter a valid email' }),\n  age: z.coerce.number().int().min(18, { error: 'You must be 18 or older' }),\n});\n\nexport type Signup = z.infer<typeof signupSchema>;   // { email: string; age: number }", notes: ['**`z.coerce.number()`** turns the text from the input into a number before it checks the limits.', '**`z.infer`** builds the type from the rules, so the type and the checks can never disagree.'] } },
          { think: { q: 'Why is a schema better than an `if` for each field inside `onSubmit`?', a: 'The rules are data, so the same schema checks the form, types the values and checks the request on the server. Hand-written `if`s drift apart.' } }
        ]
      },
      {
        title: 'Connect them with a resolver',
        body: [
          { word: ['Resolver', '`zodResolver(schema)` from `@hookform/resolvers` lets React Hook Form ask Zod. Errors from Zod appear in `formState.errors`, under the field names.'] },
          { code: { label: 'signup-form.tsx', lang: 'tsx', src: "import { useForm } from 'react-hook-form';\nimport { zodResolver } from '@hookform/resolvers/zod';\nimport { signupSchema, type Signup } from './signup-schema';\n\nexport function SignupForm() {\n  const { register, handleSubmit, formState: { errors } } = useForm({\n    resolver: zodResolver(signupSchema),\n    mode: 'onTouched',\n  });\n\n  const onValid = (values: Signup) => saveUser(values);\n\n  return (\n    <form onSubmit={handleSubmit(onValid)} noValidate>\n      <label htmlFor=\"age\">Age</label>\n      <input id=\"age\" inputMode=\"numeric\" aria-invalid={!!errors.age} aria-describedby=\"age-error\" {...register('age')} />\n      <p id=\"age-error\">{errors.age?.message}</p>\n      <button>Sign up</button>\n    </form>\n  );\n}", notes: ['With a resolver, rules such as `required` do not go into `register`. The schema holds all of them.', '**`aria-invalid`** and **`aria-describedby`** tell screen readers that the field is wrong and which text explains it.'] } },
          { figure: 'shared' },
          { think: { q: 'The form passes in the browser. Can the server trust the data?', a: 'No. Anyone can send a request without the form. Run the same schema on the server, and answer with field errors if it fails.' } }
        ]
      },
      {
        title: 'Inputs that are not plain inputs',
        body: [
          { word: ['Controller', 'Some components from UI libraries only offer `value` and `onChange`, with no ref to the real input. Wrap them in `<Controller>`, which connects them to the form for you.'] },
          { code: { label: 'date-field.tsx', lang: 'tsx', src: "<Controller\n  name=\"birthday\"\n  control={control}\n  render={({ field, fieldState }) => (\n    <DatePicker\n      value={field.value}\n      onChange={field.onChange}\n      onBlur={field.onBlur}\n      error={fieldState.error?.message}\n    />\n  )}\n/>", notes: ['**`field`** carries the value and the handlers, **`fieldState`** carries this field\'s error.', 'Use `Controller` only where needed. Plain inputs stay faster with `register`.'] } },
          { think: { q: 'You need a field that shows the total price live as the user types the amount. What do you use?', a: '`useWatch` or `watch` for that one value. It renders only the part that reads it, not the whole form.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Lists of fields', body: [
        '`useFieldArray` handles fields that the user can add and remove, such as several phone numbers. Each row gets a stable `id` to use as the React key.'
      ] },
      { title: 'Server errors', body: [
        'When the server says "this email is taken", call `setError(\'email\', { message })`. The message appears where the field\'s own errors appear.'
      ] },
      { title: 'React 19 Actions', body: [
        'React 19 forms with Actions and `useActionState` work well for small forms that post to the server. React Hook Form still helps with many fields, rules per field and complex inputs.'
      ] }
    ],
    walk: [
      'The same schema on the server, in a Route Handler:',
      { code: { label: 'app/api/signup/route.ts', lang: 'ts', src: "import { z } from 'zod';\nimport { signupSchema } from '@/lib/signup-schema';\n\nexport async function POST(req: Request) {\n  const result = signupSchema.safeParse(await req.json());\n  if (!result.success) {\n    return Response.json({ errors: z.flattenError(result.error).fieldErrors }, { status: 422 });\n  }\n  await createUser(result.data);\n  return Response.json({ ok: true }, { status: 201 });\n}", notes: ['**`safeParse`** never throws. It gives either `data` or `error`.', '**422** says that the request was readable but the values were not allowed.', 'The schema file is shared, so the browser and the server always agree on the rules.'] } }
    ],
    mistakes: [
      { wrong: 'Keeping every field in `useState` for a large form.', right: 'Let React Hook Form keep values in the DOM with `register`.' },
      { wrong: 'Mixing `required` in `register` with a resolver.', right: 'With a resolver, all rules live in the schema.' },
      { wrong: 'Trusting the browser check and skipping it on the server.', right: 'Run the same schema on the server for every request.' },
      { wrong: 'Showing errors without connecting them to the field.', right: 'Use `aria-invalid` and `aria-describedby`, and a visible message.' },
      { wrong: 'Using `Controller` for every input.', right: 'Use it only for components without a ref. `register` is faster.' }
    ],
    say: [
      'React Hook Form keeps input values in the DOM, as uncontrolled inputs. register gives each input a name, a ref and change and blur handlers, so typing does not render the whole form, and handleSubmit runs the checks before my submit function.',
      'I describe the rules once with a Zod schema and connect it with zodResolver. z.infer gives me the TypeScript type from the same rules, and errors arrive in formState.errors per field.',
      'I connect messages with aria-invalid and aria-describedby, use Controller only for components without a ref, and run the same schema again on the server, because the browser check can be skipped.'
    ],
    follow: [
      ['When would you not use React Hook Form?', 'For a form with one or two fields, or a simple Server Action form, plain React or React 19 Actions are enough.'],
      ['How do you reset the form after saving?', 'Call `reset()`, or `reset(newValues)` to load fresh defaults.'],
      ['How do you check one field against another, such as two passwords?', 'With a schema rule on the whole object, for example Zod\'s `refine`, which points the error at one of the fields.'],
      ['What does `mode: \'onTouched\'` change?', 'A field is checked the first time the user leaves it, and on each change after that.']
    ],
    quiz: [
      ['What does `register(\'email\')` return?', 'The props for the input: name, onChange, onBlur and ref.'],
      ['Why does typing not render the form?', 'The values live in the DOM, not in React state.'],
      ['What is the default validation mode?', '`onSubmit`.'],
      ['What connects Zod to React Hook Form?', 'A resolver: `zodResolver(schema)`.'],
      ['What does `z.infer` give you?', 'A TypeScript type built from the schema.'],
      ['Must the server check again?', 'Yes, with the same schema.']
    ],
    takeaways: [
      'register keeps values in the DOM, so typing does not render the form.',
      'handleSubmit checks first, then calls your function with clean values.',
      'Write rules once in a Zod schema, and get the type from it.',
      'Connect errors to fields with aria-invalid and aria-describedby.',
      'Run the same schema on the server.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 170', title: 'From typing to saving',
        desc: 'The input keeps its value in the DOM. On submit, React Hook Form reads the values and asks the Zod schema. Valid values go to your function, errors go back to the fields.',
        caption: 'One schema decides, both in the browser and on the server.',
        svg: `${B(10, 20, 100, 50, 'f-grey', 'inputs', 'value in DOM')}${A('M114 45 H136')}${B(140, 20, 100, 50, 'f-blue', 'useForm', 'reads values')}${A('M244 45 H266')}${B(270, 20, 80, 50, 'f-yellow', 'Zod', 'schema')}${A('M310 74 V100')}${B(220, 104, 130, 46, 'f-green', 'onValid(values)')}${B(10, 104, 180, 46, 'f-red', 'errors per field')}${A('M266 60 L190 104')}`
      },
      {
        id: 'shared', viewBox: '0 0 360 130', title: 'One schema, two places',
        desc: 'The schema file is used by the form in the browser and by the request handler on the server.',
        caption: 'The browser check is for comfort. The server check is for safety.',
        svg: `${B(120, 10, 120, 44, 'f-yellow', 'signupSchema')}${A('M150 58 L80 82')}${A('M210 58 L280 82')}${B(10, 84, 140, 40, 'f-blue', 'form: resolver')}${B(210, 84, 140, 40, 'f-green', 'server: safeParse')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['controlled-vs-uncontrolled', 'who holds the value of an input'], ['html-forms', 'labels and built-in form checks']],
    related: ['ts-branded-zod', 'react19-forms-actions', 'multi-step-form-wizard', 'contact-form', 'server-actions-route-handlers'],
    staff: [
      'Keep schemas in a shared package used by the app and the API.',
      'Agree on one error format from the server, mapped to fields with setError.',
      'Test forms with a screen reader, not only with unit tests.'
    ],
    sources: [
      ['React Hook Form: useForm', 'https://react-hook-form.com/docs/useform'],
      ['React Hook Form: Controller', 'https://react-hook-form.com/docs/usecontroller/controller'],
      ['Zod documentation', 'https://zod.dev/'],
      ['GitHub: react-hook-form/resolvers', 'https://github.com/react-hook-form/resolvers']
    ],
    portal: {
      good: ['React Hook Form keeps values in the DOM via register (name, ref, onChange, onBlur), so typing does not re-render; handleSubmit validates first. Default mode is onSubmit.', 'Zod schema plus zodResolver holds all rules and z.infer gives the type; link errors with aria-invalid/aria-describedby; Controller for ref-less inputs; same schema on the server.'],
      code: { lang: 'tsx', tags: ['react', 'forms', 'zod'], src: "const { register, handleSubmit, formState: { errors } } = useForm({\n  resolver: zodResolver(signupSchema),\n});\n<input {...register('email')} aria-invalid={!!errors.email} />" }
    }
  });
})();
