registerGuide("multi-step-form-wizard", {
  id: "multi-step-form-wizard",
  track: "machine",
  order: 19,
  level: "Medium",
  title: "Multi-step Form Wizard",
  concepts: ["react", "forms", "validation", "state management", "accessibility", "machine coding"],
  build: {
    time: "50 min",
    needs: [
      "Each step is checked before the next",
      "Going back keeps the answers",
      "Progress is visible",
      "Errors move the focus"
    ]
  },
  goal: "You will be able to build a checkout-style wizard (for example Shipping → Payment → Review) that keeps all answers in one place, validates each step before moving on, lets users go back without losing data, shows progress, manages focus between steps, survives a refresh and submits once at the end.",
  expects: "Interviewers want a sensible state design (one form data object, a step index or step config), per-step validation with clear errors, Back that keeps data, an accessible progress indicator, focus moved to the new step's heading, URL or storage persistence, and protection against double submission.",
  ask: [
    "Build a three-step form: details, address, review and submit.",
    "Where do you store the data across steps?",
    "How do you validate a step before moving on?",
    "What happens on refresh or when the user presses the browser Back button?"
  ],
  words: [
    ["Wizard", "A long form split into steps, shown one at a time."],
    ["Step config", "An array describing each step: id, title, fields and a validate function."],
    ["Form data", "One object holding every answer from all steps."],
    ["Per-step validation", "Checking only the current step's fields before allowing Next."],
    ["Error summary", "A list of errors at the top of the step, linked to the fields, announced to screen readers."],
    ["Progress indicator", "'Step 2 of 3' plus a list of step names, with the current one marked."],
    ["aria-current=\"step\"", "Marks the current step in the progress list for screen readers."],
    ["Focus management", "Moving focus to the new step's heading so keyboard and screen reader users know the content changed."],
    ["Persistence", "Saving progress in sessionStorage or the URL so a refresh does not lose answers."],
    ["URL step", "Keeping the step in the URL (?step=2) so the browser Back button moves between steps."],
    ["Idempotent submit", "Making sure the final submit runs once, by disabling the button and using a request id on the server."],
    ["Schema", "A validation description (for example with Zod) per step, reused on the server."]
  ],
  like: [
    "Filling in a passport application in sections",
    "The form is split into sections: personal details, address, photo. You finish one section before the clerk lets you move on, you can flip back to fix a page without rewriting the others, a tab at the top shows which section you are on, and the clerk only takes the whole application at the end.",
    [
      ["Form data", "The single application folder holding all pages."],
      ["Per-step validation", "The clerk checking each section before you continue."],
      ["Back", "Flipping back without losing pages."],
      ["Final submit", "Handing in the whole folder once."]
    ]
  ],
  flow: [
    "Describe steps in a config array",
    "Keep all answers in one formData object and a step index",
    "Next: validate current step; show errors or advance",
    "Back: go to previous step, data kept; focus the step heading",
    "Persist progress; submit once at the end with server validation"
  ],
  who: ["one data object", "step config", "validate per step", "focus on change", "persist and submit once"],
  read: "Describe steps in a config, keep every answer in one formData object, validate only the current step on Next (with an error summary), let Back keep data, show 'Step n of total' with aria-current, move focus to the new heading, persist progress, and submit once at the end with server-side validation.",
  explain: [
    "The key decision is where the data lives. Do not give each step its own state that disappears when the step unmounts. Keep one `formData` object at the wizard level (or in a reducer) and pass the relevant part and an update function to each step. Then going Back simply renders the earlier step with the same data, and the Review step can show everything.",
    "Describe steps as configuration: an array like `[{ id: 'details', title: 'Your details', fields: ['name', 'email'], validate }, ...]`. The wizard renders `steps[current]`. On Next, run that step's validate function (a schema such as Zod is ideal and can be shared with the server). If there are errors, show them next to fields and in an error summary at the top, and move focus to the summary; otherwise advance. Back never validates; it just moves back.",
    "Accessibility and resilience complete it. Show 'Step 2 of 3' and a list of step names with `aria-current=\"step\"` on the current one. When the step changes, move focus to the new step's heading (with tabIndex -1), because the content has changed without a page load. Persist progress in sessionStorage (or the URL for the step, so the browser Back button works), excluding sensitive data such as card numbers. The final submit disables the button, shows progress, and sends an idempotency key so a double click or retry does not create two orders; the server validates everything again."
  ],
  steps: [
    [
      "Step config and data",
      "`const STEPS = [{ id: 'details', title: 'Your details', validate: validateDetails }, ...]; const [step, setStep] = useState(0); const [data, setData] = useState(initial);`",
      "Data outlives steps, so nothing is lost when moving around."
    ],
    [
      "Render the current step",
      "`const Current = STEP_COMPONENTS[STEPS[step].id]; <Current data={data} onChange={(patch) => setData(d => ({ ...d, ...patch }))} errors={errors} />`",
      "Steps are simple, controlled components."
    ],
    [
      "Validate on Next",
      "`const errs = STEPS[step].validate(data); if (Object.keys(errs).length) { setErrors(errs); summaryRef.current.focus(); return; } setErrors({}); setStep(s => s + 1);`",
      "Only the current step's fields are checked."
    ],
    [
      "Back and focus",
      "Back: `setStep(s => s - 1)` with no validation. In an effect on `step`, focus the step heading (`tabIndex={-1}`).",
      "Screen readers announce the new heading; keyboard users start at the top of the step."
    ],
    [
      "Progress and persistence",
      "`<ol>` of step titles with `aria-current=\"step\"`; 'Step {step + 1} of {STEPS.length}'. Save `{ step, data }` to sessionStorage on change (excluding sensitive fields); optionally reflect step in `?step=`.",
      "A refresh or accidental Back keeps progress."
    ],
    [
      "Submit once",
      "On the Review step, submit with the button disabled while pending, an idempotency key, and server-side validation of all steps. Show success or clear errors, and send users back to the step with the problem.",
      "Never trust that earlier client validation still holds."
    ]
  ],
  detail: {
    gives: "A long form that feels manageable, never loses answers, guides users through errors, works with keyboard and screen readers, and submits exactly once.",
    not: "Splitting a form into steps does not reduce what users must do; ask only for what you need, and consider a single page for short forms."
  },
  tables: [
    {
      at: 3,
      title: "Navigation rules",
      head: ["Action", "Validates?", "Data", "Focus"],
      rows: [
        ["Next", "Current step only", "Kept", "New step heading (or error summary if invalid)"],
        ["Back", "No", "Kept", "Previous step heading"],
        ["Jump to completed step (from progress list)", "No", "Kept", "That step's heading"],
        ["Submit", "All steps on the server", "Sent once", "Success message or first error"]
      ],
      note: "Do not let users jump ahead to steps whose prerequisites are incomplete."
    }
  ],
  more: {
    3: {
      how: "Per-step validation with a config:",
      lang: "js",
      code: "const STEPS = [\n  { id: 'details', validate: (d) => (d.email && d.email.includes('@') ? {} : { email: 'Enter a valid email' }) },\n  { id: 'address', validate: (d) => (d.postcode ? {} : { postcode: 'Enter a postcode' }) },\n  { id: 'review', validate: () => ({}) },\n];\nfunction next(step, data) {\n  const errors = STEPS[step].validate(data);\n  return Object.keys(errors).length ? { step, errors } : { step: step + 1, errors: {} };\n}\nconsole.log(next(0, { email: 'ana' }));\nconsole.log(next(0, { email: 'ana@x.com' }));\nconsole.log(next(1, { email: 'ana@x.com' }));",
      out: "{ step: 0, errors: { email: 'Enter a valid email' } }\n{ step: 1, errors: {} }\n{ step: 1, errors: { postcode: 'Enter a postcode' } }",
      see: "Next only advances when the current step's own rules pass."
    }
  },
  staff: [
    "Once you're comfortable with the basics, drive the wizard from a schema per step shared with the server, so client and server validation never disagree.",
    "Use a state machine when steps branch (for example business versus personal accounts) so allowed transitions are explicit.",
    "Track drop-off per step in analytics and simplify the steps where users abandon.",
    "Never persist sensitive data (card numbers, passwords) to storage; use the payment provider's hosted fields."
  ],
  deeper: {
    titles: [
      "Shared per-step schemas",
      "State machines for branching steps",
      "Measuring drop-off per step",
      "Keeping sensitive data out of storage"
    ],
    next: ["react19-forms-actions", "refactor-form-usereducer", "choosing-state-management"]
  },
  practice: {
    title: "Wizard checklist",
    after: 3,
    points: [
      ["Data", "One object; Back keeps everything."],
      ["Errors", "Next validates current step; summary focused."],
      ["Resilience", "Refresh keeps progress; submit once."]
    ]
  },
  senior: {
    layers: {
      title: "Wizard problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Back loses answers", "State inside step components", "Lift data to the wizard"],
        ["Errors only appear on final submit", "No per-step validation", "Validate on Next"],
        ["Screen reader silent after Next", "No focus management", "Focus the new step heading"],
        ["Refresh starts over", "No persistence", "sessionStorage or URL step"],
        ["Two orders created", "Double submit", "Disable while pending + idempotency key"]
      ],
      note: "Data at the top, validation per step, focus on change."
    },
    groups: [
      [
        "Error summary",
        [
          ["Content", "A list of errors linking to each field."],
          ["Behaviour", "Focused when Next fails, with role=\"alert\" or tabIndex -1."]
        ]
      ]
    ],
    measure: [
      "Completion rate and drop-off per step; error frequency per field."
    ],
    code: {
      lang: "js",
      src: "const steps = ['Details', 'Address', 'Review'];\nconst current = 1;\nconsole.log('Step', current + 1, 'of', steps.length + ':', steps[current]);",
      see: "`Step 2 of 3: Address`. Show both the number and the name."
    },
    add: "A strong answer keeps all answers in one object with a step config, validates the current step on Next with an error summary, lets Back keep data, marks progress with aria-current, focuses the new step heading, persists safely, and submits once with server validation."
  },
  sources: [
    ["GOV.UK Design System: Question pages and error summary", "https://design-system.service.gov.uk/components/error-summary/"],
    ["W3C WAI: Multi-page forms", "https://www.w3.org/WAI/tutorials/forms/multi-page/"],
    ["React Docs: Sharing State Between Components", "https://react.dev/learn/sharing-state-between-components"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { id: 'details', title: 'Your details', validate: (d) => (d.email?.includes('@') ? {} : { email: 'Enter a valid email address' }) },
  { id: 'address', title: 'Delivery address', validate: (d) => (d.postcode ? {} : { postcode: 'Enter a postcode' }) },
  { id: 'review', title: 'Review and confirm', validate: () => ({}) },
];

const saved = () => JSON.parse(sessionStorage.getItem('checkout') || 'null');

export function CheckoutWizard({ onSubmit }) {
  const [step, setStep] = useState(() => saved()?.step ?? 0);
  const [data, setData] = useState(() => saved()?.data ?? { email: '', postcode: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const headingRef = useRef(null);
  const summaryRef = useRef(null);

  useEffect(() => { sessionStorage.setItem('checkout', JSON.stringify({ step, data })); }, [step, data]);
  useEffect(() => { headingRef.current?.focus(); }, [step]);          // announce the new step

  const update = (patch) => setData((d) => ({ ...d, ...patch }));

  function next() {
    const errs = STEPS[step].validate(data);
    if (Object.keys(errs).length) { setErrors(errs); requestAnimationFrame(() => summaryRef.current?.focus()); return; }
    setErrors({});
    setStep((s) => s + 1);
  }

  async function submit() {
    setSubmitting(true);
    try { await onSubmit(data, crypto.randomUUID()); sessionStorage.removeItem('checkout'); }
    finally { setSubmitting(false); }
  }

  return (
    <section>
      <ol className="progress">
        {STEPS.map((s, i) => <li key={s.id} aria-current={i === step ? 'step' : undefined}>{s.title}</li>)}
      </ol>
      <h2 ref={headingRef} tabIndex={-1}>Step {step + 1} of {STEPS.length}: {STEPS[step].title}</h2>

      {Object.keys(errors).length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="error-summary">
          <p>There is a problem</p>
          <ul>{Object.entries(errors).map(([f, msg]) => <li key={f}><a href={\`#\${f}\`}>{msg}</a></li>)}</ul>
        </div>
      )}

      {step === 0 && (
        <><label htmlFor="email">Email</label>
          <input id="email" type="email" value={data.email} onChange={(e) => update({ email: e.target.value })}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} />
          {errors.email && <p id="email-error">{errors.email}</p>}</>
      )}
      {step === 1 && (
        <><label htmlFor="postcode">Postcode</label>
          <input id="postcode" value={data.postcode} onChange={(e) => update({ postcode: e.target.value })}
            aria-invalid={!!errors.postcode} aria-describedby={errors.postcode ? 'postcode-error' : undefined} />
          {errors.postcode && <p id="postcode-error">{errors.postcode}</p>}</>
      )}
      {step === 2 && <dl><dt>Email</dt><dd>{data.email}</dd><dt>Postcode</dt><dd>{data.postcode}</dd></dl>}

      {step > 0 && <button type="button" onClick={() => setStep((s) => s - 1)}>Back</button>}
      {step < STEPS.length - 1
        ? <button type="button" onClick={next}>Continue</button>
        : <button type="button" onClick={submit} disabled={submitting}>{submitting ? 'Placing order…' : 'Place order'}</button>}
    </section>
  );
}`,
  walk: [
    "STEPS describes each step's title and validation; one `data` object holds every answer.",
    "Progress is saved to sessionStorage (no sensitive fields here) and restored on refresh.",
    "Whenever the step changes, focus moves to the heading 'Step n of total', which screen readers announce.",
    "Continue validates only the current step; errors appear next to fields and in a focused error summary with links to the fields.",
    "Back moves to the previous step without validating and keeps all data.",
    "The final submit is disabled while pending and sends an idempotency key; storage is cleared on success."
  ],
  blocks: {
    main: ["jsx", "Wizard with shared data, per-step validation, focus management and persistence"],
    intro: "Per-step validation driven by a config:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Next only when the current step passes",
        src: "const STEPS = [\n  { id: 'details', validate: (d) => (d.email && d.email.includes('@') ? {} : { email: 'Enter a valid email' }) },\n  { id: 'address', validate: (d) => (d.postcode ? {} : { postcode: 'Enter a postcode' }) },\n  { id: 'review', validate: () => ({}) },\n];\nfunction next(step, data) {\n  const errors = STEPS[step].validate(data);\n  return Object.keys(errors).length ? { step, errors } : { step: step + 1, errors: {} };\n}\nconsole.log(next(0, { email: 'ana' }));\nconsole.log(next(0, { email: 'ana@x.com' }));\nconsole.log(next(1, { email: 'ana@x.com' }));",
        out: "{ step: 0, errors: { email: 'Enter a valid email' } }\n{ step: 1, errors: {} }\n{ step: 1, errors: { postcode: 'Enter a postcode' } }",
        notes: [
          "A schema library per step can replace these small functions."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "step", label: "Current step (0 details, 1 address, 2 review)", min: 0, max: 2, value: 0 },
      { id: "valid", label: "Current step valid (0/1)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.step === 2) return "Review step: 'Place order' submits once with an idempotency key.";
      return v.valid
        ? `<b style='color:#4ade80'>Continue → step ${v.step + 2}</b>; focus moves to its heading.`
        : "<b style='color:#f87171'>Stays on this step</b>; error summary shown and focused.";
    }
  },
  exercises: [
    [
      "Data lost on Back",
      "Each step component keeps its own useState, and going Back shows empty fields. Fix?",
      "Where should state live?",
      "Lift all answers into one object in the wizard and pass values and onChange to each step."
    ],
    [
      "Screen reader confusion",
      "After pressing Continue, screen reader users hear nothing. What is missing?",
      "Content changed without a page load.",
      "Move focus to the new step's heading (tabIndex -1), which announces the step."
    ],
    [
      "Browser Back",
      "Users press the browser Back button expecting the previous step but leave the checkout. How can you support it?",
      "URL.",
      "Reflect the step in the URL (?step=2 or a route per step) so history entries exist for each step."
    ]
  ],
  myths: [
    ["Each step should manage its own state.", "It disappears on unmount; keep data at the wizard level."],
    ["Validate everything only at the end.", "Validate each step on Next for earlier, clearer feedback."],
    ["Back should validate too.", "Going back should never be blocked."],
    ["Client validation is enough.", "The server validates all steps again."],
    ["Persist everything to localStorage.", "Never store sensitive data; prefer sessionStorage for progress."]
  ],
  mistakes: [
    "State inside steps.",
    "No error summary or focus handling.",
    "No progress indication.",
    "Losing progress on refresh.",
    "Double submissions."
  ],
  say: "I describe steps in a config with a title and a validate function, and keep every answer in one formData object at the wizard level, so steps are simple controlled components and Back never loses data. Continue validates only the current step: errors appear next to fields with aria-invalid and in an error summary that receives focus; Back moves without validation. A progress list marks the current step with aria-current=\"step\" and the heading says 'Step 2 of 3'; on every step change I move focus to that heading so screen readers announce it. Progress is saved to sessionStorage, excluding sensitive data, and the step can live in the URL so the browser Back button works. The final submit is disabled while pending, sends an idempotency key and the server validates everything again.",
  follow: [
    "Close with: data at the top, validate per step, focus on change, submit once.",
    ["When would you use a state machine?", "When steps branch or have conditions, so allowed transitions are explicit and testable."],
    ["How do you let users jump back via the progress list?", "Make completed steps links or buttons; disable future steps until prerequisites are complete."],
    ["Should Continue be disabled until valid?", "Usually no; let users press it and show errors, because disabled buttons give no explanation."],
    ["How do React 19 Actions fit?", "Each step can be a form with an action that validates and returns errors, and the final step's action submits."]
  ],
  check: [
    ["Where should wizard data live?", "In one object at the wizard level (or a reducer), not inside each step."],
    ["What happens to focus when the step changes?", "It moves to the new step's heading."]
  ],
  quiz: [
    ["What does Next validate?", "Only the current step's fields."],
    ["Which attribute marks the current step?", "aria-current=\"step\"."],
    ["Where can progress be saved?", "sessionStorage (no sensitive data) and/or the URL step."],
    ["How do you prevent double orders?", "Disable while pending and send an idempotency key the server checks."]
  ],
  keys: [
    "One formData object; steps described in config.",
    "Validate current step on Next; error summary focused.",
    "Back keeps data; focus the new step heading; aria-current progress.",
    "Persist safely; submit once; server validates."
  ],
  moreKeys: [
    "Step in the URL for browser Back.",
    "State machine for branching steps."
  ],
  rule: "One folder of answers, check each section, announce every move, submit once.",
  portal: {
    good: [
      "Step config + one formData object at the wizard level; Next validates current step (error summary focused), Back keeps data.",
      "Progress with aria-current=step, focus new step heading, persist to sessionStorage/URL (no sensitive data), submit once with idempotency key + server validation."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "machine coding"],
      src: "const errs = STEPS[step].validate(data);\nif (Object.keys(errs).length) return showErrors(errs);\nsetStep((s) => s + 1);"
    }
  }
});
