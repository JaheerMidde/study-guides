registerGuide("react19-forms-actions", {
  id: "react19-forms-actions",
  track: "modern-react",
  order: 4,
  level: "Medium",
  title: "React 19 forms: Actions, useActionState, useFormStatus and useOptimistic",
  replacesTitle: "How do Actions change forms in React 19?",
  concepts: ["react", "forms", "actions", "useActionState", "useFormStatus", "useOptimistic"],
  goal: "You will be able to build a form the React 19 way: pass a function to `<form action>`, keep its result and pending state with `useActionState`, let a submit button know the form is busy with `useFormStatus`, and show an instant preview with `useOptimistic`, explaining each piece in plain words.",
  expects: "The interviewer wants to see that you know what problem these hooks remove: hand-written `isLoading`, `error` and `onSubmit` boilerplate. Explain each hook's job in one sentence, show how they fit together, and mention that forms using actions can work before JavaScript loads.",
  ask: [
    "What is an Action in React 19, and what does `<form action={fn}>` do?",
    "What does `useActionState` return, and why does the action receive the previous state?",
    "Why must `useFormStatus` be called in a child component of the form?",
    "When would you add `useOptimistic` to a form?"
  ],
  words: [
    ["Action", "A function, often async, that React runs inside a transition when you submit a form or call it with startTransition. React tracks its pending state for you."],
    ["form action prop", "`<form action={saveComment}>`: instead of a URL, you pass a function. React calls it with the form's data when the form is submitted."],
    ["FormData", "A built-in browser object holding the form's fields. Read a field with `formData.get('email')`."],
    ["useActionState", "A hook: `const [state, formAction, isPending] = useActionState(action, initialState)`. It runs your action, stores what it returns, and tells you if it is running."],
    ["Previous state", "The value your action returned last time. React passes it as the action's first argument, which is handy for counters or keeping earlier errors."],
    ["useFormStatus", "A hook from `react-dom` that tells a component inside a form whether that form is submitting: `const { pending } = useFormStatus()`."],
    ["useOptimistic", "A hook that shows a temporary value while an action runs, such as a new comment appearing instantly. React drops it when the action finishes."],
    ["Pending state", "The time between submitting and getting a result. Used to disable buttons and show 'Saving…'."],
    ["Progressive enhancement", "The page works in a basic way before JavaScript loads. With Server Actions, a form can submit even before hydration."],
    ["Server Action", "An action marked with `'use server'` that runs on the server. In frameworks like Next.js you can pass it directly to a form."],
    ["Form reset", "After a successful action submitted through `<form action>`, React automatically resets uncontrolled fields."],
    ["Validation result", "Data your action returns, such as `{ error: 'Email is required' }`, which you then display."]
  ],
  like: [
    "Posting a letter at a post office counter",
    "You hand over a letter (submit the form). The clerk takes it (the action runs), a light above the counter says 'busy' (pending), and you get a receipt or a note saying what was wrong (the returned state). A friend waiting with you already pretends it has been delivered (optimistic UI).",
    [
      ["form action", "Handing the letter to the clerk instead of explaining the address of the sorting office."],
      ["useActionState", "The receipt or the 'missing stamp' note you get back."],
      ["useFormStatus", "The 'busy' light that anyone near the counter can see."],
      ["useOptimistic", "Telling everyone 'it has been sent' before the clerk confirms."]
    ]
  ],
  flow: [
    "1. Write an action that receives the previous state and FormData, and returns a result",
    "2. Connect it with `useActionState` and pass `formAction` to `<form action>`",
    "3. Show errors and success from the returned `state`",
    "4. Disable the submit button with `useFormStatus` (or `isPending`)",
    "5. Optionally show an instant preview with `useOptimistic`"
  ],
  who: ["form action", "useActionState", "useFormStatus", "useOptimistic", "works before JS"],
  read: "Pass an action to `<form action>`. `useActionState` runs it and keeps its returned result and pending flag, `useFormStatus` lets a child button see that its form is submitting, and `useOptimistic` shows a temporary preview that React removes when the action ends.",
  explain: [
    "Before React 19, a form usually needed an `onSubmit` handler that called `event.preventDefault()`, a `useState` for loading, another for errors, a try/catch, and code to reset fields. Every form repeated that. React 19 adds Actions: you give the form a function, `<form action={myAction}>`, and React calls it with the form's data. Because React runs it inside a transition, it already knows when the action is in progress.",
    "`useActionState` is the main helper. You give it your action and a starting state; it gives back the latest state, a wrapped action to pass to the form, and an `isPending` flag. Your action receives two arguments: the previous state and the FormData, and whatever it returns becomes the new state. So validation becomes 'return `{ error: 'Please enter an email' }`', and the component shows `state.error`. No separate error or loading state needed.",
    "Two smaller hooks fill the gaps. `useFormStatus` lets a component inside the form, typically a reusable SubmitButton, read whether that form is submitting, without passing props down. It must be called in a child of the `<form>`, because it reads the nearest parent form. `useOptimistic` is for actions where you want an instant result, such as posting a comment: it shows the new comment straight away, and when the action finishes React shows the real list again. Used with Server Actions in a framework such as Next.js, these forms can even submit before JavaScript has loaded."
  ],
  steps: [
    [
      "Write the action",
      "`async function subscribe(prevState, formData) { const email = formData.get('email'); if (!email.includes('@')) return { error: 'Please enter a valid email.' }; await save(email); return { error: null, done: true }; }`",
      "Return results for expected problems instead of throwing, so the form can show them."
    ],
    [
      "Connect it with useActionState",
      "`const [state, formAction, isPending] = useActionState(subscribe, { error: null });` then `<form action={formAction}>`.",
      "React now runs the action on submit, stores its return value in `state`, and sets `isPending` while it runs."
    ],
    [
      "Show the result",
      "Render `{state.error && <p role=\"alert\">{state.error}</p>}` and `{state.done && <p>Thanks for subscribing!</p>}`. Give inputs a `name` attribute, because FormData reads fields by name.",
      "`role=\"alert\"` makes screen readers announce the error."
    ],
    [
      "Make a reusable SubmitButton with useFormStatus",
      "`function SubmitButton() { const { pending } = useFormStatus(); return <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>; }` and place it inside the form.",
      "It must be a separate component inside the form. Calling `useFormStatus` in the same component that renders the `<form>` does not see that form."
    ],
    [
      "Add useOptimistic where instant feedback matters",
      "For a comment list: `const [optimistic, addOptimistic] = useOptimistic(comments, (list, newText) => [...list, { text: newText, sending: true }]);`. Inside the same action that saves, call `addOptimistic(text)` before awaiting the save, so the preview lasts exactly as long as the save.",
      "Show sending items in a lighter style. If saving fails, they disappear automatically when the action ends, so show a message."
    ],
    [
      "Keep it working without JavaScript where possible",
      "With a framework that supports Server Actions, pass a server action to `useActionState`, and optionally a permalink (third argument) so the form still posts before hydration.",
      "Test by disabling JavaScript once: a progressive form still submits."
    ]
  ],
  detail: {
    gives: "Forms with less code: no manual loading or error state, automatic pending tracking, reusable submit buttons, automatic reset after success, and optional instant previews.",
    not: "These hooks do not validate for you or replace a form library for very complex forms with many dynamic fields; they remove the plumbing around submitting."
  },
  tables: [
    {
      at: 2,
      title: "What each piece does",
      head: ["API", "Job", "Where to call it"],
      rows: [
        ["`<form action={fn}>`", "Runs the action with FormData on submit", "On the form element"],
        ["useActionState", "Keeps the action's last result and pending flag", "In the component that renders the form"],
        ["useFormStatus", "Tells children that the parent form is submitting", "In a component inside the form"],
        ["useOptimistic", "Shows a temporary value while the action runs", "In the component that shows the list or value"]
      ],
      note: "useFormStatus comes from `react-dom`; the others come from `react`."
    },
    {
      at: 1,
      title: "Before and after React 19",
      head: ["Concern", "Before", "React 19"],
      rows: [
        ["Submitting", "`onSubmit` + `preventDefault()`", "`<form action={fn}>`"],
        ["Loading state", "`useState(false)` and manual toggling", "`isPending` or `useFormStatus`"],
        ["Errors", "`useState(null)` and try/catch", "Returned from the action into `state`"],
        ["Reset after success", "Manual", "Automatic for uncontrolled fields"]
      ],
      note: "You can still use `onSubmit` when you need it; Actions are an option, not a requirement."
    }
  ],
  more: {
    1: {
      how: "This models how useActionState feeds each result back in as the previous state:",
      lang: "js",
      code: "function signup(prev, data) {\n  if (!data.email.includes('@')) return { error: 'Please enter a valid email.', attempts: prev.attempts + 1 };\n  return { error: null, attempts: prev.attempts + 1 };\n}\nlet state = { error: null, attempts: 0 };\nstate = signup(state, { email: 'ana' });\nconsole.log(state.error, '| attempts:', state.attempts);\nstate = signup(state, { email: 'ana@example.com' });\nconsole.log(state.error, '| attempts:', state.attempts);",
      out: "Please enter a valid email. | attempts: 1\nnull | attempts: 2",
      see: "Each call receives what the previous call returned, so the action can count attempts or keep earlier information."
    }
  },
  staff: [
    "Once you're comfortable with the hooks, standardise a result shape for every action, such as `{ ok, fieldErrors, message }`, so all forms display errors the same way.",
    "Validate on both sides: quick checks in the browser for feedback, and the real validation (for example with a schema library) inside the action, because Server Actions are public endpoints.",
    "Use useOptimistic only where failure is rare and cheap; for payments or bookings, show an honest pending state.",
    "Keep accessibility in mind: move focus to the error summary after a failed submit, and announce success, since the page does not reload."
  ],
  deeper: {
    titles: [
      "One result shape for every action",
      "Validating in the browser and in the action",
      "Where optimistic UI is not appropriate",
      "Focus and announcements after submit"
    ],
    next: ["optimistic-add-to-cart-server-actions", "controlled-vs-uncontrolled", "use-transition-deferred"]
  },
  practice: {
    title: "Convert an old form",
    after: 4,
    points: [
      ["Remove", "onSubmit, preventDefault, isLoading and error useState."],
      ["Add", "An action that returns a result, plus useActionState."],
      ["Extract", "A SubmitButton using useFormStatus."]
    ]
  },
  senior: {
    layers: {
      title: "React 19 form pitfalls",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["useFormStatus always says not pending", "Called in the component that renders the form", "Move it into a child inside the form"],
        ["Field values are null", "Inputs have no `name` attribute", "Add `name` to every input"],
        ["Error shows as a crash page", "Action throws for validation", "Return an error result instead"],
        ["Optimistic item stays after failure", "Real state updated anyway", "Only update real state on success"],
        ["Form does not reset", "Inputs are controlled with useState", "Use uncontrolled inputs or reset state yourself"]
      ],
      note: "Most bugs come from where a hook is called or how fields are named."
    },
    groups: [
      [
        "Action signature",
        [
          ["With useActionState", "`(previousState, formData) => newState`."],
          ["Plain form action", "`(formData) => void`."]
        ]
      ]
    ],
    measure: [
      "Time from submit to visible feedback (pending state should appear immediately)."
    ],
    code: {
      lang: "js",
      src: "const fields = { email: 'ana@example.com', name: '' };\nconst missing = Object.entries(fields).filter(([, v]) => !v).map(([k]) => k);\nconsole.log(missing.length ? 'missing: ' + missing.join(', ') : 'valid');",
      see: "`missing: name`. Return a result like this from the action and show it next to the field."
    },
    add: "A strong answer explains each hook's single job, the action signature with previous state, why useFormStatus lives in a child, returning errors instead of throwing, validating on the server, and progressive enhancement."
  },
  sources: [
    ["React Docs: useActionState", "https://react.dev/reference/react/useActionState"],
    ["React Docs: useFormStatus", "https://react.dev/reference/react-dom/hooks/useFormStatus"],
    ["React Docs: <form> (action prop)", "https://react.dev/reference/react-dom/components/form"]
  ],
  code: `import { useActionState, useOptimistic } from 'react';
import { useFormStatus } from 'react-dom';

async function postComment(prevState, formData) {
  const text = String(formData.get('text') || '').trim();
  if (!text) return { ...prevState, error: 'Please write something first.' };
  try {
    const saved = await saveComment(text);           // your API or Server Action
    return { comments: [...prevState.comments, saved], error: null };
  } catch {
    return { ...prevState, error: 'Could not post. Please try again.' };
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();                // reads the parent <form>
  return <button disabled={pending}>{pending ? 'Posting…' : 'Post'}</button>;
}

export function Comments({ initial }) {
  const [state, formAction] = useActionState(async (prevState, formData) => {
    // Runs on submit (after this render), so addOptimistic below is ready by then
    addOptimistic(String(formData.get('text') || ''));  // appears instantly
    return postComment(prevState, formData);            // pending until saved
  }, { comments: initial, error: null });

  const [optimistic, addOptimistic] = useOptimistic(
    state.comments,
    (list, text) => [...list, { id: 'temp', text, sending: true }]
  );

  return (
    <section>
      <ul>
        {optimistic.map((c) => (
          <li key={c.id} style={{ opacity: c.sending ? 0.5 : 1 }}>{c.text}</li>
        ))}
      </ul>
      <form action={formAction}>
        <textarea name="text" />
        <SubmitButton />
        {state.error && <p role="alert">{state.error}</p>}
      </form>
    </section>
  );
}`,
  walk: [
    "`postComment` receives the previous state and the FormData. It returns a new state with either the saved comment added or an error message.",
    "`useActionState` keeps that returned state and gives back `formAction`, which runs the action and tracks pending.",
    "`SubmitButton` is a separate component inside the form, so `useFormStatus` can see that this form is submitting.",
    "Inside the action, `addOptimistic` adds the new comment to the visible list immediately, shown faded while sending. Because it is called inside the same action that saves, the preview stays until saving finishes.",
    "When the action finishes, React shows `state.comments` again: with the saved comment on success, or without it on failure, plus the error message."
  ],
  blocks: {
    main: ["jsx", "Comments form with useActionState, useFormStatus and useOptimistic"],
    intro: "Here is the previous-state idea in a small model, and the most common useFormStatus mistake:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Each result becomes the next previous state",
        src: "function signup(prev, data) {\n  if (!data.email.includes('@')) return { error: 'Please enter a valid email.', attempts: prev.attempts + 1 };\n  return { error: null, attempts: prev.attempts + 1 };\n}\nlet state = { error: null, attempts: 0 }; // initial state\nstate = signup(state, { email: 'ana' });\nconsole.log(state.error, '| attempts:', state.attempts);\nstate = signup(state, { email: 'ana@example.com' });\nconsole.log(state.error, '| attempts:', state.attempts);",
        out: "Please enter a valid email. | attempts: 1\nnull | attempts: 2",
        notes: [
          "React does this for you: each submit calls your action with the last returned state."
        ]
      },
      {
        lang: "jsx",
        title: "useFormStatus in the wrong place",
        src: "function Signup() {\n  const { pending } = useFormStatus(); // WRONG: this component renders the form itself\n  return (\n    <form action={signup}>\n      <button disabled={pending}>Sign up</button>\n    </form>\n  );\n}",
        notes: [
          "Move the button into its own component inside the form, and call useFormStatus there."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "valid", label: "Input (0 = empty, 1 = valid text)", min: 0, max: 1, value: 1 },
      { id: "server", label: "Server result (0 = fails, 1 = saves)", min: 0, max: 1, value: 1 },
      { id: "optimistic", label: "useOptimistic (0 = off, 1 = on)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.valid) return "<b style='color:#facc15'>Validation:</b> the action returns <code>{ error: 'Please write something first.' }</code> and nothing is sent.";
      const instant = v.optimistic ? 'The comment appears instantly (faded), the button shows Posting…' : 'The button shows Posting…, the comment appears after the server replies';
      return v.server
        ? `<b style='color:#4ade80'>Saved.</b> ${instant}, then it turns solid.`
        : `<b style='color:#f87171'>Failed.</b> ${instant}; then it disappears and 'Could not post' is shown.`;
    }
  },
  exercises: [
    [
      "Why is pending always false?",
      "A component calls `useFormStatus()` and renders `<form>` in the same JSX. The button never disables. Why?",
      "Which form does useFormStatus read?",
      "It reads the nearest parent form of the component calling it. Move the button and the hook into a child component inside the form."
    ],
    [
      "Show a validation error",
      "How should an action report 'email is required' so the form can display it?",
      "Throw or return?",
      "Return a result such as `{ error: 'Email is required' }`; useActionState stores it in `state`, and the component renders `state.error`."
    ],
    [
      "Where does the optimistic comment go on failure?",
      "With useOptimistic, the server rejects the comment. Do you need code to remove it?",
      "What does React show when the action ends?",
      "No. When the action ends React shows the real state again, which does not include the comment. You only show an error message."
    ]
  ],
  myths: [
    ["Actions only work with Server Actions.", "Any function can be an action, including a client-side async function."],
    ["useFormStatus can be called anywhere.", "It only reports on the parent form of the component that calls it."],
    ["You must still call preventDefault.", "With `<form action={fn}>`, React handles submission for you."],
    ["useActionState's action only receives FormData.", "It receives the previous state first, then the FormData."],
    ["Optimistic updates need manual rollback code.", "React drops the optimistic value automatically when the action finishes."]
  ],
  mistakes: [
    "Forgetting `name` attributes on inputs.",
    "Calling useFormStatus in the component that renders the form.",
    "Throwing errors for expected validation problems.",
    "Mixing controlled inputs and expecting automatic reset.",
    "Trusting browser validation alone for Server Actions."
  ],
  say: "React 19 Actions let me pass a function to a form's action prop; React calls it with the FormData inside a transition, so it tracks pending state for me. useActionState wraps that action: it gives me the latest returned state, a form action to pass to the form, and isPending. My action receives the previous state and the FormData and returns the new state, so validation errors are just returned objects that I render. useFormStatus, from react-dom, lets a reusable SubmitButton inside the form read whether its parent form is submitting; it must be called in a child of the form. useOptimistic shows an instant preview, like a new comment, and React removes it automatically when the action finishes, so on failure I only show a message. With Server Actions these forms can even submit before JavaScript loads, and I still validate inside the action because it is a public endpoint.",
  follow: [
    "Finish with: action does the work, useActionState keeps the result, useFormStatus shows busy, useOptimistic shows the guess.",
    ["What is the third argument to useActionState?", "An optional permalink URL, used so the form can submit to the right page before JavaScript loads."],
    ["Do uncontrolled fields reset after a successful action?", "Yes, React resets the form automatically after a successful action submitted via the action prop."],
    ["Can you call an action without a form?", "Yes, call it inside `startTransition`, for example from a button's onClick."],
    ["What extra information does useFormStatus provide?", "Besides `pending`, it gives `data` (the FormData being submitted), `method` and `action`."]
  ],
  check: [
    ["What does useActionState return?", "`[state, formAction, isPending]`."],
    ["Why must useFormStatus be in a child component of the form?", "It reads the status of the nearest parent form, not a form rendered by the same component."]
  ],
  quiz: [
    ["Which package exports useFormStatus?", "`react-dom`."],
    ["What arguments does a useActionState action receive?", "The previous state and the FormData."],
    ["How should an action report a validation error?", "By returning it as part of the new state."],
    ["What happens to an optimistic value when the action finishes?", "React stops showing it and displays the real state."]
  ],
  keys: [
    "`<form action={fn}>` runs your action with FormData; React tracks pending.",
    "useActionState keeps the returned result and isPending; actions get previous state first.",
    "useFormStatus belongs in a child of the form, such as a SubmitButton.",
    "useOptimistic shows a temporary preview that React removes when the action ends."
  ],
  moreKeys: [
    "Return errors instead of throwing for expected problems.",
    "Validate inside the action too; Server Actions are public."
  ],
  rule: "Action works, state remembers, status shows busy, optimistic shows the guess.",
  portal: {
    good: [
      "Pass an action to `<form action>`; useActionState returns [state, formAction, isPending] and the action gets (prevState, formData).",
      "useFormStatus in a child SubmitButton; useOptimistic for instant previews that React drops when the action ends."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "useActionState"],
      src: "const [state, formAction, isPending] = useActionState(subscribe, { error: null });\n<form action={formAction}>...</form>"
    }
  }
});
