registerGuide("star-rating", {
  id: "star-rating",
  track: "machine",
  order: 22,
  level: "Hard",
  title: "Star Rating Widget (half stars, keyboard, read-only, form-ready)",
  concepts: ["react", "forms", "accessibility", "radio group", "pointer events", "machine coding"],
  build: {
    time: "45 min",
    needs: [
      "Whole and half stars",
      "Preview on hover",
      "Arrow keys change the value",
      "Read-only mode and form value"
    ]
  },
  goal: "You will be able to build a star rating that users can set with mouse, touch or keyboard, supports half stars, shows a hover preview, can be cleared, submits with a form, and has a separate read-only display mode announced as 'Rated 3.5 out of 5', building it on native radio buttons so most accessibility comes for free.",
  expects: "This senior round checks whether you pick the right foundation (a radio group, not clickable spans), compute half values from pointer position, keep hover preview separate from the committed value, handle read-only and disabled states, and integrate with forms and validation.",
  ask: [
    "Build a 5-star rating input with half stars.",
    "Why build it on radio inputs?",
    "How do you know whether the user hovered the left or right half of a star?",
    "How should a read-only rating be announced?"
  ],
  words: [
    ["Radio group", "A set of options where exactly one can be selected; arrow keys move and select natively."],
    ["fieldset and legend", "Group related inputs and give the group a name, such as 'Rate this product'."],
    ["Half stars", "Values in steps of 0.5; typically 10 radios (0.5 to 5) or a computed value from pointer position."],
    ["Hover preview", "Temporarily showing what rating you would give while the pointer moves, without committing it."],
    ["Committed value", "The rating actually selected and submitted."],
    ["Pointer position maths", "Comparing the pointer's x with the star's middle to decide a half or full star."],
    ["Read-only display", "Showing an average rating that cannot be changed, as an image with a text alternative."],
    ["role=\"img\" with aria-label", "Makes a group of star icons a single image announced as 'Rated 4.5 out of 5'."],
    ["Clearable", "Letting users remove their rating, for example by clicking the selected star again or a Clear button."],
    ["Visually hidden radios", "Native radios kept for keyboard and screen readers, hidden visually while stars are shown."],
    ["CSS clip or gradient fill", "Showing a partially filled star, for example 50% for a half."],
    ["Form integration", "Using a name on the radios (or a hidden input) so the value submits and supports required validation."]
  ],
  like: [
    "Marking a score on a paper feedback card",
    "On a paper card you circle one score from a row of options (a radio group). Before circling, you hover your pen over different numbers (preview). If the card says 'average customer rating: 4.5', that is printed, not something you can change (read-only display).",
    [
      ["Radio group", "Circling exactly one score."],
      ["Hover preview", "Pen hovering before you circle."],
      ["Half star", "Circling between two numbers."],
      ["Read-only display", "A printed average you cannot change."]
    ]
  ],
  flow: [
    "Interactive mode: fieldset + legend + radios (0.5 steps) styled as stars",
    "Committed value from the checked radio; preview value from hover",
    "Half detection: pointer x left of star middle → .5",
    "Keyboard: native arrow keys; focus ring visible; clearable",
    "Read-only mode: role=img with 'Rated x out of 5'; forms via name"
  ],
  who: ["radios underneath", "value vs preview", "half from pointer x", "keyboard native", "read-only image"],
  read: "Build the input on a radio group (fieldset, legend, visually hidden radios labelled '3.5 stars') so keyboard and screen reader support is native, show stars filled from the preview value when hovering or the committed value otherwise, compute half values from the pointer position, allow clearing, submit via the radios' name, and render read-only ratings as a single image labelled 'Rated 4.5 out of 5'.",
  explain: [
    "A star rating looks like a row of icons, but semantically it is choosing one value from a set: exactly what a radio group is. Build it as a `<fieldset>` with a `<legend>` ('Rate this product') and one radio per value, each labelled '1 star', '1.5 stars' and so on, visually hidden but still focusable. Native radios give you Tab into the group, arrow keys to change the value, the right announcements ('3 stars, radio button, 3 of 10') and form submission through the shared `name`. The stars you draw are just the visual layer driven by the selected value.",
    "Keep two values: the committed `value` (the checked radio) and a temporary `hover` value. While the pointer moves over the stars, compute the hovered value: for star k (1-based), if the pointer is in the left half, it is k − 0.5, otherwise k. Show stars filled according to `hover ?? value`. On click, commit that value. On pointer leave, clear the hover so the display returns to the committed value. Draw a half star by clipping a filled star to 50% width or with a gradient. Allow clearing: clicking the currently selected value again or a small 'Clear' button sets it back to null.",
    "Read-only mode is different: an average such as 4.3 shown on a product card is not an input. Render the icons inside an element with `role=\"img\"` and `aria-label=\"Rated 4.3 out of 5\"`, hiding the individual icons from assistive technology, and fill stars proportionally. Also handle disabled state, required validation (a radio group with `required` on one radio), and make sure the focus ring is visible on the star corresponding to the focused radio."
  ],
  steps: [
    [
      "Radio foundation",
      "`<fieldset><legend>Rate this product</legend>{values.map(v => <label><input type=\"radio\" name=\"rating\" value={v} className=\"visually-hidden\" />…</label>)}</fieldset>` with values 0.5, 1, …, 5.",
      "Keyboard, announcements and forms come for free."
    ],
    [
      "Value and preview",
      "`const [value, setValue] = useState(null); const [hover, setHover] = useState(null); const shown = hover ?? value ?? 0;`",
      "Preview never overwrites the committed choice."
    ],
    [
      "Half from pointer position",
      "On pointermove over star k: `const rect = e.currentTarget.getBoundingClientRect(); const half = e.clientX - rect.left < rect.width / 2; setHover(half ? k - 0.5 : k);`",
      "Pointer events work for mouse and pen; touch users tap directly."
    ],
    [
      "Commit and clear",
      "On click: `setValue(v => (v === hover ? null : hover))` to allow clearing by clicking the same value; or a Clear button. Sync the checked radio with value.",
      "Make clearing discoverable if your product needs it."
    ],
    [
      "Render the stars",
      "For each star k, fill = clamp(shown − (k − 1), 0, 1); render full, half or empty icons (aria-hidden), and show a focus ring on the star for the focused radio via :focus-visible on the input and a sibling selector.",
      "Icons are decoration; radios carry the meaning."
    ],
    [
      "Read-only display",
      "A span with `role=\"img\"` and an aria-label such as 'Rated 4.3 out of 5', containing aria-hidden icons filled proportionally, plus visible text like '4.3 (128 reviews)'.",
      "Never render the read-only average as disabled radios."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Pointer position to half-star value",
      boxes: {
        rect: ["Measure star box", 0, 1],
        ratio: ["x / width (0..1)", 1, 1],
        half: ["<= 0.5 ? -0.5 : 0", 2, 1],
        clamp: ["clamp to [min, max]", 3, 1]
      },
      arrows: [["rect", "ratio"], ["ratio", "half"], ["half", "clamp"]],
      frames: [
        {
          caption: "When a pointer moves or clicks star `n` (say star 4), measure that star's box with `getBoundingClientRect()`.",
          on: ["rect"],
          hide: ["ratio", "half", "clamp"]
        },
        {
          caption: "Compute `ratio = (clientX - rect.left) / rect.width`. In RTL languages, flip it to `1 - ratio`.",
          on: ["rect", "ratio"],
          hide: ["half", "clamp"]
        },
        {
          caption: "If `allowHalf` is enabled and `ratio <= 0.5`, subtract `0.5` (`4 -> 3.5`). Otherwise keep `4.0`.",
          on: ["ratio", "half"],
          hide: ["clamp"]
        },
        {
          caption: "Clamp to `[0.5, max]` (or `[0, max]` when clearable). Show `preview ?? value` visually while leaving committed `value` untouched until click or Arrow key.",
          on: ["half", "clamp"]
        }
      ]
    },
    gives: "A rating input that works for mouse, touch, keyboard and screen readers, supports half stars and previews, submits with forms, and a clear read-only display for averages.",
    not: "Stars alone do not explain what the numbers mean; consider labels such as 'Poor' to 'Excellent' for clarity."
  },
  tables: [
    {
      at: 1,
      title: "Interactive versus read-only",
      head: ["", "Interactive input", "Read-only display"],
      rows: [
        ["Element", "fieldset + radios", "role=\"img\" container"],
        ["Announcement", "'3.5 stars, radio button, 7 of 10'", "'Rated 4.3 out of 5'"],
        ["Keyboard", "Tab into group, arrows change", "Not focusable"],
        ["Form", "Submits via name", "No value"]
      ],
      note: "Do not reuse the input in disabled mode for averages."
    },
    {
      at: 5,
      title: "Fill per star",
      head: ["Shown value", "Star 3", "Star 4", "Star 5"],
      rows: [
        ["3.5", "Full", "Half", "Empty"],
        ["4.3 (read-only)", "Full", "Full", "30%"],
        ["5", "Full", "Full", "Full"]
      ],
      note: "fill = clamp(value − (k − 1), 0, 1)."
    }
  ],
  more: {
    3: {
      how: "Half-star value from the pointer position and fill per star:",
      lang: "js",
      code: "function hoverValue(starIndex, pointerX, rect) {\n  const half = pointerX - rect.left < rect.width / 2;\n  return half ? starIndex - 0.5 : starIndex;\n}\nconst fills = (value) => [1, 2, 3, 4, 5].map((k) => Math.min(1, Math.max(0, value - (k - 1))));\nconst rect = { left: 100, width: 24 };\nconsole.log(hoverValue(4, 105, rect), hoverValue(4, 118, rect));\nconsole.log(fills(3.5).join(' '));",
      out: "3.5 4\n1 1 1 0.5 0",
      see: "Left half of star 4 gives 3.5; right half gives 4. The fill array drives full, half and empty icons."
    }
  },
  staff: [
    "Once you're comfortable with the widget, offer it in the design system with consistent sizes and labels, and support descriptive labels per value for clarity and localisation.",
    "Round averages sensibly for display (to the nearest 0.1 or 0.5) and show the count, because 5.0 from 2 reviews means less than 4.6 from 2,000.",
    "Ensure star icons meet contrast requirements against the background, including the empty state outline.",
    "Test with keyboard (arrows within the group), screen readers and touch devices."
  ],
  deeper: {
    titles: [
      "Design system rating component with labels",
      "Displaying averages honestly",
      "Contrast for star icons",
      "Cross-device testing"
    ],
    next: ["toggle-switch", "nested-checkbox-tree", "semantic-html-landmarks"]
  },
  practice: {
    title: "Rating checklist",
    after: 3,
    points: [
      ["Keyboard", "Tab into group, arrows change value."],
      ["Mouse", "Hover preview with halves; click commits; leave restores."],
      ["Display", "Read-only says 'Rated 4.3 out of 5'."]
    ]
  },
  senior: {
    layers: {
      title: "Star rating problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Keyboard users cannot rate", "Clickable spans", "Native radio group"],
        ["Preview sticks after leaving", "Hover not cleared on pointerleave", "Clear hover; show committed value"],
        ["Screen reader reads five 'star' images", "Icons not hidden", "aria-hidden icons; role=img wrapper for read-only"],
        ["Value not submitted", "No name or hidden input", "Radios share a name"],
        ["Average shown as disabled inputs", "Reusing interactive mode", "Separate read-only display"]
      ],
      note: "Radios underneath, stars on top."
    },
    groups: [
      [
        "Half-star options",
        [
          ["10 radios", "0.5 steps, all values keyboard-reachable."],
          ["5 radios + pointer maths", "Halves only by pointer; keyboard gets whole stars."]
        ]
      ]
    ],
    measure: [
      "Keyboard and screen reader checks; submission tests."
    ],
    code: {
      lang: "js",
      src: "const avg = 4.26;\nconsole.log('Rated', Math.round(avg * 10) / 10, 'out of 5');",
      see: "`Rated 4.3 out of 5`. The accessible name for a read-only rating."
    },
    add: "A strong answer builds on a fieldset of labelled radios, separates committed and preview values, computes halves from pointer position, supports clearing and forms, hides decorative icons, and uses a role=img read-only display."
  },
  scenario: {
    title: "clickable SVG stars that keyboard and screen-reader users cannot rate",
    text: [
      "A product page renders five clickable `<svg>` icons with `onMouseEnter` hover highlights. Automated accessibility checks flag five unlabeled clickables, Tab skips right past the widget, and mobile users tapping the left edge of star 4 accidentally submit 4.0 instead of 3.5."
    ],
    code: {
      lang: "jsx",
      src: "[1, 2, 3, 4, 5].map((n) => (\n  <svg key={n} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}>\n    <path d=\"...\" fill={n <= (hover || value) ? 'gold' : 'gray'} />\n  </svg>\n)); // no focus, no keyboard arrows, no ARIA label, no half stars"
    },
    asks: [
      "Which native HTML structure gives you Tab navigation, Arrow keys and selection semantics for free?",
      "How do you keep `hover` preview separate from the committed `value`?",
      "How do you compute a half-star rating accurately from a pointer event?"
    ]
  },
  prereqs: ["dropdown-menu-button", "keyboard-navigation-focus", "accessible-modal-component"],
  edge: [
    {
      q: "How should screen readers read the rating when it is read-only (for example `4.3 out of 5`)?",
      a: "Do NOT render interactive radio inputs for read-only displays. Render a plain container with `role=\"img\"` and `aria-label=\"Rated 4.3 out of 5 stars\"`, and hide the decorative SVGs with `aria-hidden=\"true\"`."
    },
    {
      q: "What happens if a user selects 3 stars and wants to clear their rating back to 0?",
      a: "Allow either clicking the already-selected value to clear (when `allowClear` is true) or provide an explicit 'Clear rating' button for discoverability, and announce the reset politely."
    },
    {
      q: "Why should the radio inputs be visually hidden (`sr-only`), NOT `display: none`?",
      a: "`display: none` and `visibility: hidden` remove the inputs from the Tab order and accessibility tree. Visually hidden inputs remain focusable so keyboard users get native ArrowUp/Down/Left/Right support."
    },
    {
      q: "How do you draw a clean 4.3-star fill without custom SVG paths for every decimal?",
      a: "Layer two identical SVGs inside one relative box: the empty gray star underneath, and the filled gold star clipped to `width: ${(fill * 100)}%` with `overflow: hidden` on top."
    },
    {
      q: "Why must a star rating work properly in RTL (`dir=\"rtl\"`) layouts?",
      a: "Stars run right-to-left in RTL, so the 'first half' of a star is on the right edge (`rect.right - clientX`). Inverting the ratio fixes both hover previews and click values."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["W3C WAI: Radio Group Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/radio/"],
    ["MDN: <fieldset>", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset"],
    ["MDN: Element.getBoundingClientRect()", "https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect"]
  ],
  code: `import { useId, useState } from 'react';

const VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const fill = (shown, k) => Math.min(1, Math.max(0, shown - (k - 1)));

function Star({ amount }) {   // amount: 0, 0.5 or 1 (or any fraction in read-only)
  return (
    <span className="star" aria-hidden="true">
      <span className="star-fill" style={{ width: \`\${amount * 100}%\` }}>★</span>☆
    </span>
  );
}

export function StarRating({ name = 'rating', label = 'Rate this product', required = false, onChange }) {
  const [value, setValue] = useState(null);
  const [hover, setHover] = useState(null);
  const id = useId();
  const shown = hover ?? value ?? 0;

  function commit(v) {
    const next = v === value ? null : v;          // click the same value again to clear
    setValue(next);
    onChange?.(next);
  }

  return (
    <fieldset onPointerLeave={() => setHover(null)}>
      <legend>{label}</legend>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((k) => (
          <span
            key={k}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setHover(e.clientX - r.left < r.width / 2 ? k - 0.5 : k);
            }}
            onClick={() => commit(hover ?? k)}
          >
            <Star amount={fill(shown, k)} />
          </span>
        ))}
      </div>
      {/* Native radios: keyboard, screen readers and forms */}
      <div className="visually-hidden">
        {VALUES.map((v, i) => (
          <label key={v}>
            <input type="radio" name={name} value={v} required={required && i === 0}
              checked={value === v} onChange={() => { setValue(v); onChange?.(v); }} />
            {v} {v === 1 ? 'star' : 'stars'}
          </label>
        ))}
      </div>
      <p aria-live="polite">{value ? \`Your rating: \${value} out of 5\` : 'Not rated yet'}</p>
    </fieldset>
  );
}

export function RatingDisplay({ average, count }) {
  const rounded = Math.round(average * 10) / 10;
  return (
    <span>
      <span role="img" aria-label={\`Rated \${rounded} out of 5\`}>
        {[1, 2, 3, 4, 5].map((k) => <Star key={k} amount={fill(average, k)} />)}
      </span>
      <span> {rounded} ({count} reviews)</span>
    </span>
  );
}`,
  walk: [
    "The interactive widget is a fieldset with a legend, and ten visually hidden radios for 0.5 to 5 provide keyboard, screen reader and form behaviour.",
    "The visible stars are decorative (aria-hidden), filled from `hover ?? value`.",
    "Pointer movement over a star computes a half or full value from the pointer's x position; leaving the fieldset clears the preview.",
    "Clicking commits the hovered value, and clicking the same value again clears it.",
    "A polite live region confirms the chosen rating.",
    "RatingDisplay is a separate read-only component: one role=img labelled 'Rated 4.3 out of 5' with proportionally filled stars and a review count."
  ],
  blocks: {
    main: ["jsx", "Radio-based star rating with half stars, preview, clearing and a read-only display"],
    intro: "Half-star maths and fills:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Pointer position to value, value to fills",
        src: "function hoverValue(starIndex, pointerX, rect) {\n  const half = pointerX - rect.left < rect.width / 2;\n  return half ? starIndex - 0.5 : starIndex;\n}\nconst fills = (value) => [1, 2, 3, 4, 5].map((k) => Math.min(1, Math.max(0, value - (k - 1))));\nconst rect = { left: 100, width: 24 };\nconsole.log(hoverValue(4, 105, rect), hoverValue(4, 118, rect));\nconsole.log(fills(3.5).join(' '));",
        out: "3.5 4\n1 1 1 0.5 0",
        notes: [
          "Read-only averages use the same fill formula with any fraction."
        ]
      },
      {
        lang: "js",
        title: "star value calculation with RTL and clamping (runnable)",
        src: "function starFromPointer(starIndex, clientX, rect, { allowHalf = true, rtl = false } = {}) {\n  const raw = (clientX - rect.left) / rect.width;\n  const ratio = Math.max(0, Math.min(1, rtl ? 1 - raw : raw));\n  const value = allowHalf && ratio <= 0.5 ? starIndex - 0.5 : starIndex;\n  return Math.max(allowHalf ? 0.5 : 1, Math.min(5, value));\n}\n\nfunction fillForStar(starIndex, displayValue) {\n  return Math.max(0, Math.min(1, displayValue - (starIndex - 1)));\n}\n\nconst box = { left: 100, width: 40 };\nconsole.log('LTR left half of 4 :', starFromPointer(4, 110, box));\nconsole.log('LTR right half of 4:', starFromPointer(4, 130, box));\nconsole.log('RTL right half of 4:', starFromPointer(4, 130, box, { rtl: true }));\nconsole.log('fills for 3.5      :', [1, 2, 3, 4, 5].map((n) => fillForStar(n, 3.5)));",
        out: "LTR left half of 4 : 3.5\nLTR right half of 4: 4\nRTL right half of 4: 3.5\nfills for 3.5      : [ 1, 1, 1, 0.5, 0 ]",
        notes: [
          "`fillForStar` works for any decimal (like `4.3` in read-only averages) by returning a value in `[0, 1]`.",
          "Clamping `ratio` handles pointer events captured slightly outside the star edge."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "value", label: "Value (×0.5)", min: 0, max: 10, value: 7 },
      { id: "mode", label: "Mode (0 = input, 1 = read-only)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const val = v.value / 2;
      const stars = [1, 2, 3, 4, 5].map((k) => { const f = Math.min(1, Math.max(0, val - (k - 1))); return f === 1 ? '★' : f > 0 ? '⯪' : '☆'; }).join('');
      return v.mode
        ? `${stars} — announced as <b>"Rated ${val} out of 5"</b> (image).`
        : `${stars} — announced as <b>"${val} stars, radio button"</b>; arrows change it.`;
    }
  },
  exercises: [
    [
      "Foundation",
      "Why use radio inputs underneath the stars?",
      "What do radios give for free?",
      "Keyboard navigation with arrows, single selection, correct screen reader announcements, required validation and form submission."
    ],
    [
      "Half detection",
      "Star 3 spans x = 200 to 224. The pointer is at x = 210. What value is previewed?",
      "Compare with the middle.",
      "210 − 200 = 10, less than half of 24 (12), so 2.5."
    ],
    [
      "Average display",
      "How should an average of 4.26 from 312 reviews be presented accessibly?",
      "It is not an input.",
      "A role=img element labelled 'Rated 4.3 out of 5' with aria-hidden icons, plus visible text '4.3 (312 reviews)'."
    ]
  ],
  myths: [
    ["Clickable star icons are enough.", "Without radios, keyboard and screen reader users cannot rate."],
    ["Hover preview should set the value.", "Keep preview separate from the committed value."],
    ["Read-only ratings are disabled inputs.", "They are images with a text alternative."],
    ["Half stars need a separate component.", "They are values in 0.5 steps plus a partial fill."],
    ["Icons should be read individually.", "Hide them; the group or image carries the meaning."]
  ],
  mistakes: [
    "Spans with onClick instead of radios.",
    "Preview not cleared on pointer leave.",
    "Icons announced one by one.",
    "No form name.",
    "Using the interactive widget for averages."
  ],
  say: "A star rating is choosing one value from a set, so I build it on a radio group: a fieldset with a legend and visually hidden radios for each value, 0.5 to 5 for half stars, labelled '3.5 stars', sharing a name so the form submits and required validation works, and giving native arrow-key navigation and announcements. The visible stars are decorative and filled from a preview value while hovering, otherwise the committed value. On pointermove over star k, I compare the pointer's x with the star's middle to preview k − 0.5 or k; click commits it, clicking the same value clears, and pointerleave clears the preview. Each star's fill is clamp(value − (k − 1), 0, 1). Read-only averages are a separate component: a role=img labelled 'Rated 4.3 out of 5' with hidden icons and a visible review count.",
  follow: [
    "Close with: radios for meaning, stars for looks, separate read-only display.",
    ["How do keyboard users pick half stars?", "With ten radios, arrows step through every half value; with five, halves are pointer-only, which you should explain."],
    ["How do you show focus?", "Use :focus-visible on the hidden radio to style the corresponding star (for example with a sibling selector or state)."],
    ["Right-to-left languages?", "Mirror the visual order and the half calculation; radios follow the DOM order."],
    ["Should you use role=slider?", "A slider is possible, but a radio group better matches discrete choices and is simpler."]
  ],
  check: [
    ["What native element should a star rating be built on?", "Radio inputs in a fieldset."],
    ["How is a read-only rating announced?", "As an image with a label like 'Rated 4.3 out of 5'."]
  ],
  quiz: [
    ["Which value is shown while hovering?", "The preview value, falling back to the committed value."],
    ["How do you compute a star's fill?", "clamp(value − (k − 1), 0, 1)."],
    ["How can users clear a rating?", "Click the selected value again or use a Clear button."],
    ["What makes the rating submit with a form?", "The radios' shared name."]
  ],
  keys: [
    "Fieldset + legend + labelled radios underneath.",
    "Separate committed value and hover preview.",
    "Half from pointer x versus star middle; fill formula.",
    "Separate role=img read-only display."
  ],
  moreKeys: [
    "Hide decorative icons.",
    "Show review counts with averages."
  ],
  rule: "Radios for the meaning, stars for the look, a picture for the average.",
  portal: {
    good: [
      "fieldset + legend + visually hidden radios (0.5–5) labelled 'n stars' with a shared name: native arrows, announcements, forms, required.",
      "Preview vs committed value; half from pointer x < star middle; fill = clamp(v − (k−1), 0, 1); read-only = role=img 'Rated x out of 5'."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "accessibility"],
      src: "<fieldset><legend>Rate this product</legend>\n  <label><input type=\"radio\" name=\"rating\" value=\"3.5\" className=\"visually-hidden\" />3.5 stars</label>\n</fieldset>"
    }
  }
});
