registerGuide("image-carousel", {
  id: "image-carousel",
  track: "machine",
  order: 18,
  level: "Medium",
  title: "Image Carousel (autoplay, pause, swipe)",
  concepts: ["react", "accessibility", "pointer events", "timers", "performance", "machine coding"],
  build: {
    time: "45 min",
    needs: [
      "Next, previous and dots",
      "Autoplay that can be paused and respects reduced motion",
      "Swipe on touch screens",
      "Only nearby images are loaded"
    ]
  },
  goal: "You will be able to build an image carousel with previous and next buttons, slide indicators, wrap-around, autoplay that pauses on hover, focus and when the tab is hidden, a visible pause button, touch swipe with pointer events, lazy-loaded images and screen reader support.",
  expects: "Interviewers look for a clean index-based model, timer cleanup, autoplay that respects users (pause control, reduced motion, WCAG 2.2.2), swipe with a threshold, smooth transforms rather than layout changes, lazy loading, and the carousel ARIA pattern.",
  ask: [
    "Build a carousel with arrows, dots, autoplay and swipe.",
    "When must autoplay pause?",
    "How do you implement swipe without a library?",
    "How do screen reader users know which slide is showing?"
  ],
  words: [
    ["Carousel", "A component that shows one slide at a time from a set, with controls to move between them."],
    ["Index", "The number of the current slide; everything else is derived from it."],
    ["Wrap-around", "Going from the last slide to the first (and back) using modulo arithmetic."],
    ["Autoplay", "Advancing slides automatically on a timer."],
    ["WCAG 2.2.2 Pause, Stop, Hide", "Moving content that lasts more than five seconds needs a way to pause it."],
    ["Pointer events", "pointerdown/pointermove/pointerup work for mouse, touch and pen in one API."],
    ["Swipe threshold", "Minimum horizontal distance (for example 50px) before a drag counts as a swipe."],
    ["touch-action: pan-y", "Lets the browser handle vertical scrolling while your code handles horizontal swipes."],
    ["transform: translateX", "Moving the slide track with a transform, which animates smoothly without layout."],
    ["Lazy loading", "`loading=\"lazy\"` delays off-screen images until needed."],
    ["aria-roledescription", "Lets screen readers say 'carousel' and 'slide' instead of generic 'region' and 'group'."],
    ["Page Visibility API", "`document.hidden` and `visibilitychange` tell you when the tab is hidden, so autoplay can stop."]
  ],
  like: [
    "A slide projector with a pause button",
    "A projector clicks to the next slide every few seconds. Good presenters pause it when someone asks a question (hover or focus), stop it when they leave the room (tab hidden), and always have a pause button within reach. You can also flick slides forward with your hand (swipe).",
    [
      ["Index", "The slide number on the projector."],
      ["Autoplay", "The automatic click every few seconds."],
      ["Pause on hover/focus", "Stopping when someone is looking closely."],
      ["Swipe", "Flicking to the next slide by hand."]
    ]
  ],
  flow: [
    "State: current index; derive transforms and dots",
    "Prev/next with modulo wrap; dots jump to an index",
    "Autoplay timer with cleanup; pause on hover, focus, hidden tab and button",
    "Swipe with pointer events and a threshold",
    "ARIA carousel pattern, lazy images, reduced motion"
  ],
  who: ["index state", "modulo wrap", "pausable autoplay", "swipe threshold", "carousel ARIA"],
  read: "Keep one index, move with modulo wrap, animate the track with translateX, run autoplay in an effect that pauses on hover, focus, hidden tabs and a visible pause button (and is off for reduced motion), detect swipes with pointer events and a threshold, lazy-load off-screen images, and label slides 'n of total'.",
  explain: [
    "Model the carousel as a single number: the current index. Next is `(i + 1) % n`, previous is `(i - 1 + n) % n`, and dots set the index directly. Render all slides in a horizontal track and move it with `transform: translateX(-${index * 100}%)`, which the browser can animate smoothly. Give slides `loading=\"lazy\"` images except the first (which may be the page's LCP image and should load eagerly).",
    "Autoplay is where accessibility matters most. WCAG 2.2.2 requires a way to pause moving content that lasts more than five seconds, so include a visible pause/play button. Also pause while the pointer is over the carousel, while keyboard focus is inside it, and while the tab is hidden; and do not autoplay at all for users with `prefers-reduced-motion: reduce`. Implement autoplay as a timeout or interval in an effect that depends on the index and the paused state, and always clean it up.",
    "Swipe uses pointer events: record the x position on pointerdown, track movement on pointermove (optionally dragging the track for feedback), and on pointerup compare the distance with a threshold such as 50px to go next or previous. Set `touch-action: pan-y` so vertical page scrolling still works on phones. For screen readers, follow the WAI carousel pattern: the container is a region with `aria-roledescription=\"carousel\"` and a label, each slide is a group with `aria-roledescription=\"slide\"` and a label like '2 of 5', inactive slides are hidden from assistive technology, and the live region is polite when not autoplaying (off while autoplaying, to avoid constant announcements)."
  ],
  steps: [
    [
      "Index and track",
      "`const [index, setIndex] = useState(0);` track style: `transform: translateX(-${index * 100}%)` with a CSS transition.",
      "One number drives the slide, dots and labels."
    ],
    [
      "Controls",
      "Prev and next buttons with aria-labels; dots as buttons labelled 'Go to slide n' with aria-current on the active one.",
      "Modulo arithmetic gives wrap-around."
    ],
    [
      "Autoplay with pausing",
      "`useEffect(() => { if (paused || reduced) return; const id = setTimeout(() => setIndex(i => (i + 1) % n), 5000); return () => clearTimeout(id); }, [index, paused, reduced]);` paused = buttonPaused || hovering || focusWithin || document.hidden.",
      "A timeout keyed on index restarts the delay after manual navigation too."
    ],
    [
      "Swipe",
      "onPointerDown store startX and capture the pointer; onPointerUp compute dx; if dx < −50 next, if dx > 50 previous. CSS `touch-action: pan-y`.",
      "Pointer events cover touch, mouse and pen."
    ],
    [
      "Accessibility",
      "Region with aria-roledescription=\"carousel\" and aria-label; slides with role=\"group\", aria-roledescription=\"slide\", aria-label 'n of total'; inactive slides `aria-hidden` and inert; a visible pause button first in the tab order.",
      "Keyboard users reach pause before anything moves under them."
    ],
    [
      "Performance",
      "Eager-load the first image with fetchpriority=\"high\" if it is the LCP, lazy-load the rest, reserve space with aspect-ratio to avoid layout shift.",
      "Carousels are a common cause of poor LCP and CLS."
    ]
  ],
  detail: {
    gives: "A carousel that is smooth, swipeable, respectful of users who need to pause motion, and friendly to screen readers and Core Web Vitals.",
    not: "Carousels often hide content users never see; for important content, consider showing it directly instead."
  },
  tables: [
    {
      at: 3,
      title: "When autoplay must stop",
      head: ["Condition", "Why"],
      rows: [
        ["User presses pause", "WCAG 2.2.2 requires control"],
        ["Pointer hovering", "User is reading or about to click"],
        ["Keyboard focus inside", "User is interacting"],
        ["Tab hidden", "No one is watching; saves work"],
        ["prefers-reduced-motion: reduce", "User asked for less motion"]
      ],
      note: "Resume only when none of these apply (and never resume a user-paused carousel automatically)."
    }
  ],
  more: {
    4: {
      how: "Swipe decision from pointer positions:",
      lang: "js",
      code: "function swipe(startX, endX, index, n, threshold = 50) {\n  const dx = endX - startX;\n  if (dx < -threshold) return (index + 1) % n;       // swiped left: next\n  if (dx > threshold) return (index - 1 + n) % n;     // swiped right: previous\n  return index;                                        // too short: stay\n}\nconsole.log(swipe(300, 180, 4, 5), swipe(100, 220, 0, 5), swipe(200, 230, 2, 5));",
      out: "0 4 2",
      see: "A left swipe on the last slide wraps to the first; a short drag does nothing."
    }
  },
  staff: [
    "Once you're comfortable with the component, question whether autoplay is needed at all; analytics often show later slides are rarely seen.",
    "Treat the first slide image as a possible LCP element: eager load, fetchpriority high, correct sizes, and avoid hiding it behind JavaScript.",
    "Use CSS scroll snap (`scroll-snap-type: x mandatory`) as a lightweight, natively swipeable alternative, adding buttons on top.",
    "Test with keyboard, screen reader, reduced motion and slow networks."
  ],
  deeper: {
    titles: [
      "Is autoplay worth it?",
      "The first slide as the LCP image",
      "CSS scroll snap alternative",
      "Accessibility and network testing"
    ],
    next: ["tabs-widget", "traffic-light", "lcp-38s-nextjs-pdp"]
  },
  practice: {
    title: "Carousel checklist",
    after: 3,
    points: [
      ["Controls", "Prev, next, dots, visible pause."],
      ["Autoplay", "Pauses on hover, focus, hidden tab; off for reduced motion."],
      ["Swipe", "50px threshold, pan-y preserved."]
    ]
  },
  senior: {
    layers: {
      title: "Carousel problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Users cannot stop it", "No pause control", "Visible pause button (WCAG 2.2.2)"],
        ["Slides change while reading", "No pause on hover/focus", "Pause on pointerenter and focusin"],
        ["Vertical scrolling blocked on phones", "Swipe handler prevents all touch", "touch-action: pan-y"],
        ["Janky animation", "Animating left/margin", "translateX transforms"],
        ["Poor LCP", "First image lazy-loaded", "Eager-load the first slide"]
      ],
      note: "Respect the user's control over motion first."
    },
    groups: [
      [
        "Live region",
        [
          ["While autoplaying", "aria-live=\"off\" to avoid constant announcements."],
          ["When paused or manual", "aria-live=\"polite\" so changes are announced."]
        ]
      ]
    ],
    measure: [
      "LCP and CLS on pages with carousels; slide engagement analytics."
    ],
    code: {
      lang: "js",
      src: "const n = 5;\nconst next = (i) => (i + 1) % n;\nconst prev = (i) => (i - 1 + n) % n;\nconsole.log('next from 4:', next(4), '| prev from 0:', prev(0));",
      see: "`next from 4: 0 | prev from 0: 4`. Modulo gives wrap-around."
    },
    add: "A strong answer uses one index with modulo wrap and translateX, autoplay with cleanup that pauses on hover, focus, hidden tabs and a visible control and respects reduced motion, pointer-event swipe with a threshold and pan-y, the carousel ARIA pattern and careful image loading."
  },
  sources: [
    ["W3C WAI: Carousel Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/carousel/"],
    ["W3C: Understanding WCAG 2.2.2 Pause, Stop, Hide", "https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html"],
    ["MDN: Pointer events", "https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

export function Carousel({ slides, interval = 5000, label = 'Featured products' }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [hidden, setHidden] = useState(false);
  const startX = useRef(null);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const paused = userPaused || hover || focusWithin || hidden || reduced;

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % n), interval);
    return () => clearTimeout(id);
  }, [index, paused, n, interval]);

  const go = (i) => setIndex((i + n) % n);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false); }}
    >
      <button type="button" onClick={() => setUserPaused((p) => !p)}>
        {userPaused ? 'Play slides' : 'Pause slides'}
      </button>
      <div
        className="viewport"
        style={{ overflow: 'hidden', touchAction: 'pan-y' }}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          if (dx < -50) go(index + 1);
          else if (dx > 50) go(index - 1);
          startX.current = null;
        }}
      >
        <div className="track" aria-live={paused ? 'polite' : 'off'}
          style={{ display: 'flex', transform: \`translateX(-\${index * 100}%)\`, transition: reduced ? 'none' : 'transform 400ms ease' }}>
          {slides.map((s, i) => (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={\`\${i + 1} of \${n}\`}
              aria-hidden={i !== index} inert={i !== index ? '' : undefined} style={{ flex: '0 0 100%' }}>
              <img src={s.src} alt={s.alt} loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>
      <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)}>‹</button>
      <button type="button" aria-label="Next slide" onClick={() => go(index + 1)}>›</button>
      <div className="dots">
        {slides.map((s, i) => (
          <button key={s.id} type="button" aria-label={\`Go to slide \${i + 1}\`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}`,
  walk: [
    "One index drives the track's translateX, the dots and slide labels; `go` wraps with modulo.",
    "Autoplay is a timeout keyed on the index that is skipped when paused by the user, hover, focus inside, a hidden tab or reduced motion.",
    "The pause button comes first so keyboard users can stop motion before reaching anything else.",
    "Pointer down and up measure a horizontal swipe with a 50px threshold; touch-action pan-y keeps vertical scrolling.",
    "The region and slides use aria-roledescription and 'n of total' labels; inactive slides are hidden and inert; the live region is polite only when not autoplaying.",
    "The first image loads eagerly with high priority; others lazy-load, and aspect-ratio reserves space."
  ],
  blocks: {
    main: ["jsx", "Accessible carousel with pausable autoplay and pointer swipe"],
    intro: "The swipe decision as a pure function:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Swipe with a threshold and wrap-around",
        src: "function swipe(startX, endX, index, n, threshold = 50) {\n  const dx = endX - startX;\n  if (dx < -threshold) return (index + 1) % n;       // swiped left: next\n  if (dx > threshold) return (index - 1 + n) % n;     // swiped right: previous\n  return index;                                        // too short: stay\n}\nconsole.log(swipe(300, 180, 4, 5), swipe(100, 220, 0, 5), swipe(200, 230, 2, 5));",
        out: "0 4 2",
        notes: [
          "The threshold stops taps and tiny drags from changing slides."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hover", label: "Pointer over carousel (0/1)", min: 0, max: 1, value: 0 },
      { id: "focus", label: "Keyboard focus inside (0/1)", min: 0, max: 1, value: 0 },
      { id: "user", label: "User pressed pause (0/1)", min: 0, max: 1, value: 0 },
      { id: "reduced", label: "Reduced motion preference (0/1)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const reasons = [v.hover && 'hover', v.focus && 'focus', v.user && 'user pause', v.reduced && 'reduced motion'].filter(Boolean);
      return reasons.length ? `<b style='color:#facc15'>Autoplay paused</b> (${reasons.join(', ')}).` : "<b style='color:#4ade80'>Autoplaying</b> every 5 seconds.";
    }
  },
  exercises: [
    [
      "WCAG",
      "Your carousel autoplays every 4 seconds forever with no controls. Which requirement does it fail?",
      "Moving content.",
      "WCAG 2.2.2 Pause, Stop, Hide: add a visible pause button (and pause on hover/focus)."
    ],
    [
      "Swipe breaks scrolling",
      "On phones, users cannot scroll the page when touching the carousel. Why?",
      "touch-action.",
      "The carousel blocks default touch behaviour. Set touch-action: pan-y so vertical scrolls go to the page."
    ],
    [
      "Slow first paint",
      "The carousel's first image is the LCP and loads late. What do you change?",
      "Loading attributes.",
      "Load it eagerly with fetchpriority=\"high\", proper sizes, and do not wait for JavaScript to show it."
    ]
  ],
  myths: [
    ["Autoplay is fine without controls.", "WCAG requires a way to pause moving content over five seconds."],
    ["Swipe needs a library.", "Pointer events and a threshold are enough."],
    ["All slide images should lazy-load.", "The first may be the LCP and should load eagerly."],
    ["Animating left is fine.", "translateX is smoother."],
    ["Screen readers should hear every auto-advance.", "Turn the live region off while autoplaying."]
  ],
  mistakes: [
    "No pause button.",
    "Autoplay continuing during hover or focus.",
    "Blocking vertical scroll on touch.",
    "Lazy-loading the first image.",
    "No slide labels for screen readers."
  ],
  say: "I model the carousel as one index, with next and previous using modulo for wrap-around, and render all slides in a track moved with translateX so animation is smooth. Autoplay is a timeout in an effect keyed on the index, cleaned up each time, and skipped whenever the carousel is paused: by a visible pause button, required by WCAG 2.2.2, by hover, by keyboard focus inside, by a hidden tab via the visibility API, and entirely for prefers-reduced-motion. Swipe uses pointer events: record x on pointerdown and on pointerup compare the distance with a 50px threshold, with touch-action pan-y so vertical scrolling still works. For accessibility I follow the WAI carousel pattern: a labelled region with aria-roledescription carousel, slides as groups labelled 'n of total', inactive slides hidden and inert, the live region polite only when not autoplaying, and the pause button first. The first image loads eagerly with high priority, the rest lazily, with aspect-ratio to prevent layout shift.",
  follow: [
    "Close with: one index, pausable autoplay, threshold swipe, labelled slides.",
    ["How would CSS scroll snap help?", "scroll-snap-type gives native swiping and momentum; buttons just call scrollTo, and an IntersectionObserver tracks the current slide."],
    ["How do you show drag feedback?", "Apply the drag distance to the track's transform during pointermove, then snap on release."],
    ["Should dots be tabs?", "The WAI pattern allows a tabs-style picker; simple labelled buttons with aria-current are also acceptable."],
    ["How do you handle infinite loops visually?", "Clone first and last slides at the ends and jump without animation after reaching a clone."]
  ],
  check: [
    ["When must autoplay pause?", "On user request, hover, focus inside, hidden tab, and not run for reduced motion."],
    ["How is a swipe detected?", "Compare pointerup x with pointerdown x against a threshold."]
  ],
  quiz: [
    ["What does (i - 1 + n) % n do?", "Moves to the previous index with wrap-around."],
    ["Which CSS preserves vertical scrolling during swipes?", "touch-action: pan-y."],
    ["Which WCAG criterion requires pausing moving content?", "2.2.2 Pause, Stop, Hide."],
    ["How should the first slide image load?", "Eagerly, with high fetch priority if it is the LCP."]
  ],
  keys: [
    "One index; modulo wrap; translateX track.",
    "Autoplay with cleanup; pause on button, hover, focus, hidden tab; off for reduced motion.",
    "Pointer-event swipe with threshold and pan-y.",
    "Carousel ARIA pattern; eager first image, lazy rest."
  ],
  moreKeys: [
    "Live region off while autoplaying.",
    "Consider scroll snap as an alternative."
  ],
  rule: "One index, a pause button, a swipe threshold, and labelled slides.",
  portal: {
    good: [
      "Index + modulo wrap + translateX; autoplay timeout keyed on index, paused by button (WCAG 2.2.2), hover, focus, hidden tab, reduced motion.",
      "Pointer swipe with 50px threshold and touch-action: pan-y; aria-roledescription carousel/slide, 'n of total', inactive inert; eager first image."
    ],
    code: {
      lang: "js",
      tags: ["react", "carousel", "machine coding"],
      src: "const next = (i) => (i + 1) % n;\nconst prev = (i) => (i - 1 + n) % n;"
    }
  }
});
