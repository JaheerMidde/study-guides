registerGuide("progress-bar", {
  id: "progress-bar",
  track: "machine",
  order: 4,
  level: "Easy",
  title: "Progress Bar (determinate and indeterminate)",
  concepts: ["react", "accessibility", "css", "animation", "machine coding"],
  build: {
    time: "20 min",
    needs: [
      "Shows a value from 0 to 100",
      "A second mode for unknown length",
      "Correct progressbar role and values",
      "Smooth without moving the layout"
    ]
  },
  goal: "You will be able to build a progress bar that shows exact progress when you know it (determinate, such as 40% uploaded) and a moving 'busy' animation when you do not (indeterminate), with correct accessibility attributes, smooth animation, clamping of bad values and respect for reduced motion.",
  expects: "Interviewers check that you know the two modes, reach for the native `<progress>` element or role=\"progressbar\" with the right aria-value attributes, animate width cheaply (transform: scaleX), clamp values and handle the switch between modes.",
  ask: [
    "Build a progress bar that takes a value from 0 to 100.",
    "What is the difference between determinate and indeterminate, and how does each look to a screen reader?",
    "How would you animate it smoothly?",
    "How do you show progress for several files at once?"
  ],
  words: [
    ["Determinate", "Progress is known, like 40 of 100 MB uploaded. Shown as a filled bar."],
    ["Indeterminate", "Work is happening but the amount left is unknown, like waiting for a server. Shown as a moving stripe."],
    ["<progress>", "The native HTML element for progress. Without a value attribute it is indeterminate."],
    ["role=\"progressbar\"", "ARIA role for custom progress bars."],
    ["aria-valuenow", "The current value, such as 40. Leave it out for indeterminate progress."],
    ["aria-valuemin / aria-valuemax", "The range, usually 0 and 100."],
    ["aria-valuetext", "A friendlier description, such as '40 of 100 MB uploaded'."],
    ["aria-label / aria-labelledby", "Names the bar, such as 'Uploading photo.jpg'."],
    ["Clamp", "Keeping the value within 0 to 100 so bad input cannot break the layout."],
    ["transform: scaleX()", "Scales the fill horizontally; cheaper to animate than width because it avoids layout."],
    ["Aggregate progress", "Combined progress of several tasks, usually weighted by size."],
    ["Reduced motion", "Users can ask for less animation; the indeterminate stripe can become a gentle pulse or static text."]
  ],
  like: [
    "A loading bar at a petrol pump versus a 'please wait' light",
    "When filling your tank, the pump shows litres rising towards the total (determinate). When the card machine is talking to the bank, it just shows a blinking 'processing' light (indeterminate), because it cannot know how long it will take.",
    [
      ["Determinate", "Litres rising to the total."],
      ["Indeterminate", "A blinking 'processing' light."],
      ["aria-valuenow", "The number on the pump's display."],
      ["aria-valuetext", "The attendant saying '40 litres of 50'."]
    ]
  ],
  flow: [
    "Accept value (0–100) or none for indeterminate",
    "Clamp the value",
    "Render the fill with transform: scaleX(value / 100)",
    "Set role and aria values (omit aria-valuenow when indeterminate)",
    "Label it, add text for sighted users, respect reduced motion"
  ],
  who: ["two modes", "clamp", "scaleX animation", "aria values", "label and motion"],
  read: "Show a filled bar when progress is known and a moving stripe when it is not. Clamp the value, animate with transform: scaleX, use `<progress>` or role=\"progressbar\" with aria-valuenow, min and max (no valuenow when indeterminate), label it, and calm the animation for reduced-motion users.",
  explain: [
    "A progress bar has two modes. Determinate means you know how far along you are, for example an upload reporting bytes sent; you show a bar filled to that percentage. Indeterminate means you only know work is in progress, for example waiting for a server response; you show a looping animation so users can see the app is not frozen. Pick the mode from the data you have: do not fake a determinate bar that sits at 99% for a minute.",
    "The native `<progress value=\"40\" max=\"100\">` element is accessible out of the box, and `<progress>` with no value is indeterminate. It is harder to style consistently across browsers, so many teams build a custom one: an outer track with role=\"progressbar\", aria-valuemin=\"0\", aria-valuemax=\"100\" and aria-valuenow, plus an inner fill. For indeterminate progress, leave out aria-valuenow; screen readers then announce it as busy rather than '0 percent'. Always give it a name (aria-label or aria-labelledby) such as 'Uploading invoice.pdf', and consider aria-valuetext like '4 of 10 MB'.",
    "For smooth animation, scale the fill with `transform: scaleX(0.4)` and `transform-origin: left` instead of changing width, because transforms do not trigger layout. Clamp incoming values to 0–100 so a server sending 120 or NaN cannot break the bar. The indeterminate stripe is a CSS keyframe animation; for users who prefer reduced motion, slow it down or replace it with a subtle pulse and visible 'Loading…' text. For several uploads, show each bar plus an overall bar weighted by file size."
  ],
  steps: [
    [
      "Decide the mode from the data",
      "If you have loaded and total values, compute a percentage (determinate). If not, render indeterminate.",
      "Honest progress builds trust; fake progress frustrates."
    ],
    [
      "Clamp the value",
      "`const pct = Math.min(100, Math.max(0, Number(value) || 0));`",
      "Protects the layout from bad input."
    ],
    [
      "Render track and fill",
      "Track: `role=\"progressbar\" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}`. Fill: an inline style setting transform to scaleX(pct / 100), with transform-origin left.",
      "Or use native <progress> when default styling is acceptable."
    ],
    [
      "Indeterminate mode",
      "Omit aria-valuenow, add a class that runs a sliding stripe keyframe animation, and keep the accessible name.",
      "Screen readers announce it as in progress without a misleading 0%."
    ],
    [
      "Label and visible text",
      "`aria-label=\"Uploading photo.jpg\"` and visible text like '40%' or '4 of 10 MB' next to the bar.",
      "Sighted users also benefit from numbers."
    ],
    [
      "Reduced motion and completion",
      "In `prefers-reduced-motion: reduce`, replace the stripe with a gentle opacity pulse. When done, show 'Upload complete' text and announce it politely.",
      "Do not rely on the bar disappearing to signal success."
    ]
  ],
  detail: {
    gives: "Clear, honest feedback during long tasks that works for sighted, screen reader and motion-sensitive users.",
    not: "A progress bar does not make work faster. If something takes under a second, a bar may just flash; consider showing it only after a short delay."
  },
  tables: [
    {
      at: 4,
      title: "Accessibility attributes by mode",
      head: ["Attribute", "Determinate", "Indeterminate"],
      rows: [
        ["role", "progressbar (or <progress>)", "progressbar (or <progress> without value)"],
        ["aria-valuenow", "Current value", "Omitted"],
        ["aria-valuemin / max", "0 / 100", "Optional"],
        ["aria-valuetext", "Optional friendly text", "Optional, e.g. 'Loading'"],
        ["Name", "aria-label or aria-labelledby", "aria-label or aria-labelledby"]
      ],
      note: "Leaving out aria-valuenow is how screen readers know it is indeterminate."
    }
  ],
  more: {
    6: {
      how: "Aggregate progress for several files, weighted by size:",
      lang: "js",
      code: "const files = [\n  { name: 'a.jpg', size: 2000, sent: 2000 },\n  { name: 'b.mov', size: 8000, sent: 2000 },\n];\nconst total = files.reduce((n, f) => n + f.size, 0);\nconst sent = files.reduce((n, f) => n + f.sent, 0);\nconst clamp = (n) => Math.min(100, Math.max(0, n));\nconsole.log('overall:', clamp(Math.round((sent / total) * 100)) + '%');\nconsole.log('naive average:', Math.round((100 + 25) / 2) + '%');",
      out: "overall: 40%\nnaive average: 63%",
      see: "Averaging percentages ignores file sizes; weight by bytes for honest overall progress."
    }
  },
  staff: [
    "Once you're comfortable with the component, avoid flashing bars: show progress only if a task takes longer than about 300–500 ms.",
    "For uploads, compute progress from real bytes (XMLHttpRequest upload events or streamed fetch), and handle stalled or failed states visibly.",
    "Announce start and completion, not every percentage change, to screen reader users.",
    "Keep the indeterminate animation compositor-friendly (transform), so it stays smooth while the main thread is busy."
  ],
  deeper: {
    titles: [
      "Delay before showing progress",
      "Real byte progress for uploads",
      "Announcing start and completion",
      "Compositor-friendly indeterminate animation"
    ],
    next: ["textarea-character-counter", "reflow-repaint-composite", "counter-quantity-stepper"]
  },
  practice: {
    title: "Two modes, one component",
    after: 3,
    points: [
      ["value=40", "Fill at 40%, aria-valuenow=40."],
      ["value=undefined", "Stripe animation, no aria-valuenow."],
      ["value=130", "Clamped to 100."]
    ]
  },
  senior: {
    layers: {
      title: "Progress bar problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Screen reader says '0 percent' while waiting", "aria-valuenow=0 in indeterminate mode", "Omit aria-valuenow"],
        ["Bar overflows its track", "Value above 100", "Clamp"],
        ["Animation janky", "Animating width", "transform: scaleX"],
        ["Overall progress misleading", "Averaging percentages", "Weight by bytes"],
        ["Bar flashes for fast tasks", "Shown immediately", "Delay showing by ~300 ms"]
      ],
      note: "Honest data, correct attributes, cheap animation."
    },
    groups: [
      [
        "Native option",
        [
          ["<progress value max>", "Accessible by default; styling varies by browser."],
          ["<progress> without value", "Indeterminate."]
        ]
      ]
    ],
    measure: [
      "Screen reader check of both modes; Performance panel for animation smoothness."
    ],
    code: {
      lang: "js",
      src: "const clamp = (n) => Math.min(100, Math.max(0, Number(n) || 0));\nconsole.log([clamp(40), clamp(130), clamp(-5), clamp('abc')].join(', '));",
      see: "`40, 100, 0, 0`. Bad input never breaks the bar."
    },
    add: "A strong answer separates determinate from indeterminate, uses progress or role progressbar with aria-valuenow only when known, clamps values, animates with scaleX, labels the bar, aggregates by size and respects reduced motion."
  },
  sources: [
    ["MDN: <progress>", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress"],
    ["MDN: ARIA progressbar role", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role"],
    ["web.dev: Animations and performance", "https://web.dev/articles/animations-guide"]
  ],
  code: `export function ProgressBar({ value, label, valueText }) {
  const indeterminate = value === undefined || value === null;
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="progress-wrap">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : pct}   /* omit when unknown */
        aria-valuetext={valueText}
        className={\`track \${indeterminate ? 'indeterminate' : ''}\`}
      >
        <div className="fill" style={indeterminate ? undefined : { transform: \`scaleX(\${pct / 100})\` }} />
      </div>
      <span className="progress-text">{indeterminate ? 'Loading…' : \`\${Math.round(pct)}%\`}</span>
    </div>
  );
}

/* CSS
.track { position: relative; height: 8px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
.fill { height: 100%; background: #2563eb; transform-origin: left; transition: transform 200ms ease; }
.indeterminate .fill { width: 40%; animation: slide 1.2s ease-in-out infinite; }
@keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (prefers-reduced-motion: reduce) {
  .fill { transition: none; }
  .indeterminate .fill { animation: pulse 2s ease-in-out infinite; width: 100%; transform: none; }
  @keyframes pulse { 50% { opacity: 0.4; } }
}
*/

// <ProgressBar value={40} label="Uploading photo.jpg" valueText="4 of 10 MB" />
// <ProgressBar label="Contacting the bank" />   // indeterminate`,
  walk: [
    "With no value the bar is indeterminate; otherwise the value is clamped to 0–100.",
    "The track has role=\"progressbar\", a label and min/max; aria-valuenow is omitted when indeterminate.",
    "The fill scales with transform: scaleX, which animates without layout work.",
    "Visible text shows the percentage or 'Loading…'.",
    "The CSS slides a stripe for indeterminate mode, and switches to a gentle pulse for reduced-motion users."
  ],
  blocks: {
    main: ["jsx", "Accessible progress bar with determinate and indeterminate modes"],
    intro: "Combine several uploads honestly:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Weighted overall progress",
        src: "const files = [\n  { name: 'a.jpg', size: 2000, sent: 2000 },\n  { name: 'b.mov', size: 8000, sent: 2000 },\n];\nconst total = files.reduce((n, f) => n + f.size, 0);\nconst sent = files.reduce((n, f) => n + f.sent, 0);\nconst clamp = (n) => Math.min(100, Math.max(0, n));\nconsole.log('overall:', clamp(Math.round((sent / total) * 100)) + '%');\nconsole.log('naive average:', Math.round((100 + 25) / 2) + '%');",
        out: "overall: 40%\nnaive average: 63%",
        notes: [
          "The small file finishing early should not make the whole job look nearly done."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "known", label: "Progress known (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "value", label: "Value", min: -10, max: 130, value: 40 }
    ],
    run: v => {
      if (!v.known) return "<b style='color:#60a5fa'>Indeterminate:</b> moving stripe, no aria-valuenow; announced as busy.";
      const pct = Math.min(100, Math.max(0, v.value));
      return `<b style='color:#4ade80'>Determinate: ${pct}%</b> (input ${v.value}, clamped). aria-valuenow=${pct}.`;
    }
  },
  exercises: [
    [
      "Which mode?",
      "You are waiting for a payment provider to respond. Determinate or indeterminate?",
      "Do you know how much is left?",
      "Indeterminate: show a busy animation and a label like 'Contacting your bank', without aria-valuenow."
    ],
    [
      "Fix the announcement",
      "A screen reader keeps saying '0 percent' while data loads. Why?",
      "Which attribute implies a known value?",
      "aria-valuenow=0 is set during indeterminate loading. Remove aria-valuenow when progress is unknown."
    ],
    [
      "Smooth the animation",
      "The fill animates with width and stutters during heavy rendering. What do you change?",
      "Compositor-friendly properties.",
      "Animate transform: scaleX with transform-origin: left instead of width."
    ]
  ],
  myths: [
    ["Every loading state needs a percentage.", "If you do not know, use indeterminate."],
    ["aria-valuenow=0 is fine for indeterminate.", "It tells users nothing has happened; omit it."],
    ["Animating width is fine.", "It triggers layout; scaleX is cheaper."],
    ["Average percentages for multiple files.", "Weight by size for honest totals."],
    ["Fake progress improves UX.", "It erodes trust when it stalls at 99%."]
  ],
  mistakes: [
    "No accessible name.",
    "aria-valuenow in indeterminate mode.",
    "Unclamped values.",
    "Width animations.",
    "Ignoring reduced motion."
  ],
  say: "I support two modes: determinate when I know progress, like bytes uploaded, and indeterminate when I only know work is happening. The native progress element handles both, value for determinate and no value for indeterminate; for custom styling I use role=\"progressbar\" with aria-valuemin, aria-valuemax and aria-valuenow, omitting valuenow when indeterminate so screen readers don't announce 0 percent, plus an aria-label like 'Uploading photo.jpg' and optional aria-valuetext. I clamp values to 0–100, animate the fill with transform: scaleX and transform-origin left instead of width, show visible percentage text, and replace the sliding stripe with a gentle pulse for reduced-motion users. For multiple files I compute overall progress weighted by bytes, and I avoid flashing bars for very quick tasks.",
  follow: [
    "Close with: honest mode, correct attributes, cheap animation.",
    ["How do you get upload progress with fetch?", "XMLHttpRequest's upload.onprogress is the simplest; fetch upload streaming is limited, so many uploaders still use XHR."],
    ["Should you announce every percent?", "No; announce start, maybe milestones, and completion."],
    ["Why transform-origin: left?", "So scaleX grows the fill from the left edge, not the centre."],
    ["When is a spinner better?", "For short, unknown waits in small spaces, like a button; bars suit longer tasks."]
  ],
  check: [
    ["What makes a progress bar indeterminate for screen readers?", "No aria-valuenow (or <progress> without value)."],
    ["Why animate scaleX instead of width?", "Transforms avoid layout and animate more smoothly."]
  ],
  quiz: [
    ["Which native element shows progress?", "<progress>."],
    ["What should 130 become?", "100 (clamped)."],
    ["How do you weight overall progress?", "By bytes or task size, not by averaging percentages."],
    ["What should reduced-motion users see in indeterminate mode?", "A calmer animation, like a gentle pulse, plus text."]
  ],
  keys: [
    "Determinate when known, indeterminate when not.",
    "progress element or role progressbar; omit aria-valuenow when unknown.",
    "Clamp values; animate scaleX.",
    "Label it, show text, respect reduced motion."
  ],
  moreKeys: [
    "Weight overall progress by size.",
    "Delay showing for quick tasks."
  ],
  rule: "Show what you know, admit what you don't, animate cheaply.",
  portal: {
    good: [
      "Determinate (known) vs indeterminate (unknown); <progress> or role=progressbar with aria-valuenow/min/max, omitting valuenow when unknown; aria-label.",
      "Clamp 0–100, animate transform: scaleX, visible text, reduced-motion pulse, weight multi-file progress by bytes."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "machine coding"],
      src: "<div role=\"progressbar\" aria-label=\"Uploading\" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>\n  <div className=\"fill\" style={{ transform: `scaleX(${pct / 100})` }} />\n</div>"
    }
  }
});
