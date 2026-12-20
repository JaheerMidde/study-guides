registerGuide("toast-notification-system", {
  id: "toast-notification-system",
  track: "machine",
  order: 24,
  level: "Hard",
  title: "Toast Notification System (queue, pause-on-hover, live regions)",
  concepts: ["react", "context", "timers", "accessibility", "live regions", "machine coding"],
  build: {
    time: "60 min",
    needs: [
      "Call it from anywhere",
      "Queue with a maximum",
      "Pauses on hover and focus",
      "Announced without stealing focus"
    ]
  },
  goal: "You will be able to build an app-wide toast system: a `toast()` function callable from anywhere, a provider that keeps a queue, shows a limited number at once, auto-dismisses after a timeout that pauses on hover and focus, supports actions like Undo, and announces messages to screen readers through live regions without stealing focus.",
  expects: "Interviewers want an API design (context or a small store with a toast() function), queue and limits, per-toast timers that pause and resume with remaining time, correct live region use (status vs alert), keyboard access to actions, deduplication and cleanup.",
  ask: [
    "Design a toast system usable from any component.",
    "How do you pause the auto-dismiss timer on hover?",
    "How do screen reader users hear toasts?",
    "What happens when 20 toasts are triggered at once?"
  ],
  words: [
    ["Toast", "A brief, non-blocking message such as 'Saved' or 'Item removed — Undo'."],
    ["Provider", "A component near the root that holds the toast list and renders the toast area."],
    ["toast() function", "An API like `toast.success('Saved')` that any code can call."],
    ["Queue", "Pending toasts waiting because the visible limit is reached."],
    ["Visible limit", "Showing at most, say, 3 toasts at once."],
    ["Auto-dismiss", "Removing a toast after a duration, typically 4–6 seconds (longer for longer text or actions)."],
    ["Pause on hover/focus", "Stopping the timer while the user reads or interacts, resuming with the remaining time."],
    ["role=\"status\" / aria-live=\"polite\"", "Announces non-urgent messages when the screen reader is idle."],
    ["role=\"alert\" / aria-live=\"assertive\"", "Announces urgent errors immediately; use sparingly."],
    ["Persistent live region", "A container present from page load; messages are inserted into it so they get announced."],
    ["Deduplication", "Not showing the same message repeatedly, for example by id."],
    ["WCAG 2.2.1 Timing Adjustable", "Users need enough time; pause on hover/focus and avoid very short timeouts for toasts with actions."]
  ],
  like: [
    "Notes on a reception desk",
    "The receptionist places short notes on the desk for you ('Your parcel arrived'). Only three fit at a time; others wait in a tray. Each note is removed after a while, but not while you are reading it. Urgent notes are read out loud immediately; normal ones are mentioned when you are free.",
    [
      ["Queue", "The tray of notes waiting for space."],
      ["Visible limit", "Only three notes fit on the desk."],
      ["Pause on hover", "Not removing a note while you are reading it."],
      ["status vs alert", "Mentioned when free versus announced immediately."]
    ]
  ],
  flow: [
    "Provider holds toasts; toast() adds with id, type, message, duration",
    "Show up to N; the rest wait in a queue",
    "Each toast has a timer with remaining time; pause on hover/focus",
    "Announce via persistent polite (and assertive for errors) live regions",
    "Dismiss on timeout, close button or action; clean up timers"
  ],
  who: ["global toast()", "queue + limit", "pausable timers", "live regions", "actions and cleanup"],
  read: "Expose a toast() function backed by a provider. Keep a list of toasts, show only a few and queue the rest, give each a timer that pauses on hover and focus and resumes with the remaining time, announce messages through persistent polite or assertive live regions without moving focus, make action buttons keyboard reachable, and clean up timers on dismiss.",
  explain: [
    "Start with the API. Components should not manage toast markup; they call `toast('Saved')` or `toast.error('Payment failed')`. Implement this with a provider at the root that holds the toast list in state (or a tiny external store with useSyncExternalStore so it can be called outside React, for example from an API client). Each toast gets an id, a type, a message, an optional action ({ label: 'Undo', onClick }), and a duration.",
    "Rendering shows only the first few toasts (for example 3), newest at the bottom, and keeps the rest queued; when one is dismissed, the next appears. Each visible toast manages its own timer. To pause on hover or focus, store the remaining time: on start, remember `startedAt` and set a timeout for `remaining`; on pause, clear the timeout and subtract the elapsed time; on resume, start again with what is left. Pausing also when the window loses focus is a nice touch. Longer messages and toasts with actions deserve longer durations; error toasts may stay until dismissed.",
    "Accessibility relies on live regions. Screen readers only announce changes inside live regions that already exist in the page, so render an always-present container with `role=\"status\"` (polite) and insert toasts into it; for urgent errors use a separate `role=\"alert\"` region. Do not move focus to toasts, which would interrupt users, but make action buttons reachable (for example with a keyboard shortcut to jump to the toast area) and give every toast a close button with a label. Deduplicate repeated messages, cap the queue, and clean up timers when toasts unmount."
  ],
  steps: [
    [
      "Store and API",
      "A provider with `const [toasts, setToasts] = useState([])` and context value `{ toast, dismiss }`; `toast(message, { type, action, duration })` adds `{ id: crypto.randomUUID(), ... }`.",
      "For calls outside React, use a small subscribe/notify store."
    ],
    [
      "Queue and limit",
      "Render `toasts.slice(0, MAX_VISIBLE)`; the rest wait. Optionally drop or merge duplicates by message or a caller-provided id.",
      "Bursts of 20 toasts do not cover the screen."
    ],
    [
      "Pausable timers",
      "In each Toast: refs for `remaining` and `startedAt`; `start()` sets a timeout for remaining; `pause()` clears it and reduces remaining by elapsed time. Call pause on pointerenter and focus, resume on pointerleave and blur.",
      "Users get time to read and act."
    ],
    [
      "Live regions",
      "Render `<div role=\"status\" aria-live=\"polite\">` (and a role=\"alert\" region for errors) from the start, and put toast content inside.",
      "Inserting into an existing region is what triggers announcements."
    ],
    [
      "Actions and dismissal",
      "Each toast has a close button labelled 'Dismiss notification' and optional action button. Actions run, then dismiss. Provide a shortcut (for example F8) to move focus to the toast region.",
      "Keyboard users can reach Undo without hunting."
    ],
    [
      "Cleanup and edge cases",
      "Clear timeouts on unmount; cap the queue; respect reduced motion for enter/exit animations; keep toasts out of the way of key UI on mobile.",
      "No leaked timers or endless stacks."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Pausable toast timer math",
      lanes: ["State", "Remaining ms", "Timer"],
      frames: [
        {
          caption: "A toast starts at `t = 0` with `duration = 4000 ms`. We record `startedAt = 0` and schedule a single timeout.",
          lanes: [["open"], ["4000"], ["running"]]
        },
        {
          caption: "At `t = 1500 ms`, the user hovers over the toast. We compute `elapsed = 1500`, save `remaining = 2500`, and clear the timeout.",
          lanes: [["paused"], ["2500"], ["cleared"]]
        },
        {
          caption: "The user reads the message for 10 seconds. Because the timer is cleared, the toast stays put.",
          lanes: [["paused"], ["2500"], ["idle"]]
        },
        {
          caption: "The pointer leaves (and no child has focus). Resume records a new `startedAt` and schedules a timeout for only `2500 ms`.",
          lanes: [["open"], ["2500"], ["running"]]
        },
        {
          caption: "2.5 seconds later it dismisses cleanly — never abruptly disappearing on mouse leave.",
          lanes: [["dismissed"], ["0"], ["done"]]
        }
      ]
    },
    gives: "A consistent, app-wide notification system that is easy to call, readable for everyone, accessible to screen readers and never overwhelms the screen.",
    not: "Toasts are not for critical information users must act on; use inline errors or dialogs for those."
  },
  tables: [
    {
      at: 4,
      title: "Choosing announcement urgency",
      head: ["Message", "Region", "Duration"],
      rows: [
        ["Saved", "role=status (polite)", "~4 s"],
        ["Item removed — Undo", "role=status (polite)", "~8 s, pause on hover/focus"],
        ["Payment failed", "role=alert (assertive)", "Until dismissed"],
        ["Background sync complete", "role=status (polite)", "~4 s"]
      ],
      note: "Assertive announcements interrupt users; reserve them for real errors."
    }
  ],
  more: {
    3: {
      how: "Model a pausable timer with remaining time:",
      lang: "js",
      code: "function timer(duration) {\n  let remaining = duration, startedAt = null;\n  return {\n    start(t) { startedAt = t; },\n    pause(t) { remaining -= t - startedAt; startedAt = null; },\n    left(t) { return startedAt === null ? remaining : remaining - (t - startedAt); },\n  };\n}\nconst tm = timer(5000);\ntm.start(0);\ntm.pause(2000);              // hovered after 2 s\nconsole.log('while paused:', tm.left(9000), 'ms left');\ntm.start(9000);              // pointer left at 9 s\nconsole.log('at 10 s:', tm.left(10000), 'ms left');",
      out: "while paused: 3000 ms left\nat 10 s: 2000 ms left",
      see: "The 7 seconds of hovering did not count; the toast resumes with the time it had left."
    }
  },
  staff: [
    "Once you're comfortable with the system, make toast() usable outside React via a store, so API clients and error boundaries can report problems consistently.",
    "Define product rules: which events deserve toasts, standard wording, durations by type and maximum visible count.",
    "Avoid toast spam: merge repeated messages ('3 items removed') and rate-limit background notifications.",
    "Test with screen readers to confirm announcements happen once and are not cut off by rapid updates."
  ],
  deeper: {
    titles: [
      "toast() outside React",
      "Product rules for toasts",
      "Merging and rate-limiting messages",
      "Screen reader announcement testing"
    ],
    next: ["accessible-modal-component", "optimistic-add-to-cart-server-actions", "countdown-timer"]
  },
  practice: {
    title: "Toast checklist",
    after: 3,
    points: [
      ["API", "toast() from anywhere; ids and types."],
      ["Timing", "Pause on hover/focus; resume with remaining."],
      ["A11y", "Persistent live regions; actions reachable; no focus stealing."]
    ]
  },
  senior: {
    layers: {
      title: "Toast system problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Screen readers announce nothing", "Live region created together with the message", "Persistent region present from load"],
        ["Toast vanishes while reading", "No pause on hover/focus", "Pausable timer with remaining time"],
        ["Screen covered by toasts", "No limit or queue", "Show N, queue the rest, merge duplicates"],
        ["Users interrupted constantly", "Everything assertive", "Polite for most, assertive for errors only"],
        ["Timers fire after unmount", "No cleanup", "Clear timeouts in effect cleanup"]
      ],
      note: "API, queue, timers and live regions are the four pillars."
    },
    groups: [
      [
        "Do not",
        [
          ["Steal focus", "Moving focus to toasts interrupts work."],
          ["Hide critical info", "Use inline messages or dialogs instead."]
        ]
      ]
    ],
    measure: [
      "Screen reader testing; counts of toasts per session to spot spam."
    ],
    code: {
      lang: "js",
      src: "const all = ['Saved', 'Saved', 'Removed', 'Copied', 'Saved'];\nconst unique = [...new Set(all)];\nconsole.log('visible:', unique.slice(0, 3).join(', '), '| queued:', Math.max(0, unique.length - 3));",
      see: "`visible: Saved, Removed, Copied | queued: 0`. Deduplicate, then limit."
    },
    add: "A strong answer offers a global toast() backed by a provider or store, queues with a visible limit and deduplication, uses pausable timers with remaining time, announces through persistent polite or assertive live regions without stealing focus, makes actions reachable and cleans up timers."
  },
  scenario: {
    title: "20 toasts stack off-screen and vanish before anyone can read them",
    text: [
      "A bulk import fails for 20 rows. Your app calls `toast.error(...)` inside the loop, spawning 20 stacked banners that cover the whole viewport and auto-dismiss after 3 seconds — right while the user hovers to copy an error message.",
      "A screen reader user hears only 'toast' once and misses the critical failure completely."
    ],
    code: {
      lang: "js",
      src: "function showToast(msg) {\n  setToasts((t) => [...t, { id: Date.now(), msg }]);  // duplicate IDs in same ms!\n  setTimeout(() => dismiss(msg), 3000);               // never pauses on hover\n}"
    },
    asks: [
      "How do you make `toast.error(...)` callable from outside React (such as an API interceptor)?",
      "How do you pause a toast's timer on hover/focus and resume with only the remaining time?",
      "Which `aria-live` politeness should success vs error toasts use?"
    ]
  },
  prereqs: ["accessible-modal-component", "countdown-timer", "optimistic-add-to-cart-server-actions"],
  edge: [
    {
      q: "Why shouldn't errors auto-dismiss on the same 3-second timer as 'Copied'?",
      a: "Users may need time to read an error, copy a request ID, or press Undo. Keep success/info toasts short (3–5 s), make warnings longer or sticky, and make actionable errors persistent (or generous with a visible Close button)."
    },
    {
      q: "What happens when 20 identical 'Network error' toasts fire at once?",
      a: "Support a `dedupeKey` (or match message + type) to update/refresh the existing toast instead of flooding the screen, and cap visible toasts (for example `MAX_VISIBLE = 3`) while queueing the rest."
    },
    {
      q: "Why is `Date.now()` a bug for toast IDs?",
      a: "Two calls inside the same millisecond loop produce the same key, causing React key collisions and dismissing the wrong toast. Use `crypto.randomUUID()` or an incrementing module counter."
    },
    {
      q: "Why do screen readers sometimes stay silent when a toast renders inside a new `aria-live` div?",
      a: "The live region container must already exist in the DOM before the text is inserted. Render empty `role=\"status\"` (polite) and `role=\"alert\"` (assertive, for urgent errors) regions up front, then mount toast messages inside them."
    },
    {
      q: "What if the user pauses by focusing an Undo button with Tab, not hovering with a mouse?",
      a: "Pause on both `onMouseEnter`/`onFocus` and resume only when the mouse has left AND `!container.contains(document.activeElement)` so keyboard users get the same breathing room."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: ARIA live regions", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions"],
    ["MDN: ARIA status role", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role"],
    ["W3C: Understanding WCAG 2.2.1 Timing Adjustable", "https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html"]
  ],
  code: `import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);
const MAX_VISIBLE = 3;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message, { type = 'info', action, duration } = {}) => {
    setToasts((t) => {
      if (t.some((x) => x.message === message && x.type === type)) return t;   // dedupe
      return [...t, { id: crypto.randomUUID(), message, type, action,
        duration: duration ?? (type === 'error' ? Infinity : action ? 8000 : 4000) }];
    });
  }, []);

  const visible = toasts.slice(0, MAX_VISIBLE);
  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      {/* Persistent live regions: present from first render */}
      <div role="status" aria-live="polite" className="toasts">
        {visible.filter((t) => t.type !== 'error').map((t) => <Toast key={t.id} {...t} onDismiss={dismiss} />)}
      </div>
      <div role="alert" aria-live="assertive" className="toasts">
        {visible.filter((t) => t.type === 'error').map((t) => <Toast key={t.id} {...t} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

function Toast({ id, message, action, duration, onDismiss }) {
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const timer = useRef(0);

  const start = () => {
    if (remaining.current === Infinity) return;
    clearTimeout(timer.current);                 // never run two timers at once
    startedAt.current = Date.now();
    timer.current = setTimeout(() => onDismiss(id), remaining.current);
  };
  const pause = () => {
    clearTimeout(timer.current);
    remaining.current -= Date.now() - startedAt.current;
  };

  useEffect(() => { start(); return () => clearTimeout(timer.current); }, []);

  return (
    <div className="toast" onPointerEnter={pause} onPointerLeave={start} onFocus={pause} onBlur={start}>
      <span>{message}</span>
      {action && (
        <button type="button" onClick={() => { action.onClick(); onDismiss(id); }}>{action.label}</button>
      )}
      <button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(id)}>×</button>
    </div>
  );
}

// Usage anywhere under the provider:
// const { toast } = useToast();
// toast('Item removed', { action: { label: 'Undo', onClick: restoreItem } });
// toast('Payment failed. Please try again.', { type: 'error' });`,
  walk: [
    "The provider stores toasts, exposes toast() and dismiss() through context, deduplicates identical messages and picks durations by type (errors stay until dismissed, toasts with actions get longer).",
    "Only MAX_VISIBLE toasts render; the rest wait in the queue until earlier ones are dismissed.",
    "Two live regions exist from the first render: polite for normal messages, assertive for errors, so insertions are announced.",
    "Each Toast runs a timer for its remaining time, pausing on hover and focus and resuming on leave and blur.",
    "Actions and the labelled close button are real buttons; focus is never moved to the toast automatically.",
    "Timers are cleared on unmount."
  ],
  blocks: {
    main: ["jsx", "Toast provider with queue, dedupe, live regions and pausable timers"],
    intro: "How pausing keeps the remaining time:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Pausable timer",
        src: "function timer(duration) {\n  let remaining = duration, startedAt = null;\n  return {\n    start(t) { startedAt = t; },\n    pause(t) { remaining -= t - startedAt; startedAt = null; },\n    left(t) { return startedAt === null ? remaining : remaining - (t - startedAt); },\n  };\n}\nconst tm = timer(5000);\ntm.start(0);\ntm.pause(2000);              // hovered after 2 s\nconsole.log('while paused:', tm.left(9000), 'ms left');\ntm.start(9000);              // pointer left at 9 s\nconsole.log('at 10 s:', tm.left(10000), 'ms left');",
        out: "while paused: 3000 ms left\nat 10 s: 2000 ms left",
        notes: [
          "The component does the same with Date.now() and setTimeout."
        ]
      },
      {
        lang: "js",
        title: "external toast store with max visible cap and dedupe (pure JS)",
        src: "function createToastStore(maxVisible = 3) {\n  let seq = 0;\n  let visible = [];\n  let queue = [];\n  const subs = new Set();\n  const emit = () => subs.forEach((fn) => fn(visible));\n\n  const promote = () => {\n    while (visible.length < maxVisible && queue.length) visible.push(queue.shift());\n  };\n\n  return {\n    push(msg, { type = 'info', dedupeKey = type + ':' + msg } = {}) {\n      if (visible.some((t) => t.key === dedupeKey) || queue.some((t) => t.key === dedupeKey)) return null;\n      const item = { id: ++seq, key: dedupeKey, type, msg };\n      if (visible.length < maxVisible) visible = [...visible, item];\n      else queue = [...queue, item];\n      emit();\n      return item.id;\n    },\n    dismiss(id) {\n      visible = visible.filter((t) => t.id !== id);\n      queue = queue.filter((t) => t.id !== id);\n      promote();\n      emit();\n    },\n    getSnapshot() { return visible; },\n    getQueueLength() { return queue.length; },\n  };\n}\n\nconst store = createToastStore(2);\nconst a = store.push('Saved');\nstore.push('Saved');                          // deduped\nstore.push('Uploaded');\nstore.push('Exported');                       // waits in queue\nconsole.log('visible:', store.getSnapshot().map((t) => t.msg), 'queued:', store.getQueueLength());\nstore.dismiss(a);\nconsole.log('after dismiss:', store.getSnapshot().map((t) => t.msg), 'queued:', store.getQueueLength());",
        out: "visible: [ 'Saved', 'Uploaded' ] queued: 1\nafter dismiss: [ 'Uploaded', 'Exported' ] queued: 0",
        notes: [
          "Deduplicating against both `visible` and `queue` stops a failing retry loop from stacking 20 identical alerts.",
          "With `useSyncExternalStore(store.subscribe, store.getSnapshot)`, any API helper can call `toast.error(...)` without prop drilling or Context."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "fired", label: "Toasts triggered at once", min: 1, max: 20, value: 8 },
      { id: "dupes", label: "Of which duplicates", min: 0, max: 10, value: 3 }
    ],
    run: v => {
      const unique = Math.max(1, v.fired - Math.min(v.dupes, v.fired - 1));
      const shown = Math.min(3, unique);
      return `${v.fired} triggered → ${unique} unique → <b>${shown} visible</b>, ${unique - shown} queued.`;
    }
  },
  exercises: [
    [
      "Silent toasts",
      "Screen reader users hear nothing when toasts appear. The toast container is rendered only when a toast exists. Why?",
      "Live regions must exist first.",
      "Live regions announce changes to content inside an already-present region. Render the region from page load and insert toasts into it."
    ],
    [
      "Reading time",
      "A toast with an Undo button disappears while users move the mouse to click it. Fix?",
      "Timer behaviour.",
      "Pause the timer on hover and focus, resume with the remaining time, and give action toasts a longer duration."
    ],
    [
      "Too many",
      "A bulk delete triggers 50 'Item removed' toasts. What do you do?",
      "Limit and merge.",
      "Deduplicate or merge into '50 items removed', show at most a few at once and queue or drop the rest."
    ]
  ],
  myths: [
    ["Adding role=alert to a new element always announces it.", "Live regions are most reliable when present before content changes."],
    ["Toasts should take focus so users notice them.", "That interrupts work; announce via live regions instead."],
    ["Every message should be assertive.", "Use polite for most; assertive only for urgent errors."],
    ["A fixed 3-second timeout fits all.", "Longer text and actions need longer, pausable timeouts."],
    ["Toasts are fine for critical errors.", "Critical information belongs inline or in a dialog."]
  ],
  mistakes: [
    "Creating live regions on demand.",
    "No pause on hover/focus.",
    "No limit or deduplication.",
    "Moving focus to toasts.",
    "Leaking timers."
  ],
  say: "I expose a toast() function through a provider at the root, or a small external store if it must be called outside React, holding a list of toasts with id, type, message, optional action and a duration chosen by type: errors stay until dismissed and toasts with actions last longer. Only the first few render; the rest queue, and duplicates are merged. Each toast runs its own timer with a remaining-time ref, pausing on hover and focus and resuming with what's left, so users can read and press Undo. For accessibility, a polite role=status region and an assertive role=alert region exist from the first render and toasts are inserted into them, so screen readers announce them without focus moving; action and close buttons are labelled and reachable, optionally via a shortcut. Timers are cleaned up on unmount, and critical information stays out of toasts.",
  follow: [
    "Close with: global API, queue, pausable timers, persistent live regions.",
    ["How would you call toast() from an API client?", "Use a module store with subscribe and notify, read by the provider via useSyncExternalStore."],
    ["Where should toasts appear?", "Consistently (often bottom), avoiding covering key actions; on mobile, above bottom navigation."],
    ["How do you animate them?", "Transform and opacity enter/exit transitions, disabled for reduced motion."],
    ["What about the native Popover API?", "Popover with popover=\"manual\" can place toasts in the top layer above modals."]
  ],
  check: [
    ["Why must live regions exist before toasts appear?", "Screen readers announce changes within existing live regions most reliably."],
    ["How does pause-on-hover work?", "Clear the timeout and subtract elapsed time; on resume, set a new timeout for the remaining time."]
  ],
  quiz: [
    ["Which role suits non-urgent messages?", "status (aria-live=polite)."],
    ["Which role suits urgent errors?", "alert (aria-live=assertive)."],
    ["How many toasts should be visible at once?", "A small number such as 3; queue the rest."],
    ["Should toasts receive focus automatically?", "No."]
  ],
  keys: [
    "Global toast() via provider or store.",
    "Queue with visible limit and deduplication.",
    "Pausable timers with remaining time; longer for actions.",
    "Persistent polite/assertive live regions; no focus stealing."
  ],
  moreKeys: [
    "Labelled close and action buttons.",
    "Clean up timers."
  ],
  rule: "Easy to call, polite to hear, patient to read, never in the way.",
  portal: {
    good: [
      "toast() via provider/store; queue with MAX_VISIBLE and dedupe; durations by type (errors persist, actions longer).",
      "Per-toast timer with remaining time paused on hover/focus; persistent role=status (polite) and role=alert regions; no focus stealing; cleanup."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "toasts", "live regions"],
      src: "<div role=\"status\" aria-live=\"polite\">{visible.map((t) => <Toast key={t.id} {...t} />)}</div>"
    }
  }
});
