registerGuide("intersection", {
  id: "intersection",
  track: "platform",
  level: "Easy",
  title: "How do you know when something scrolls into view?",
  concepts: ["performance", "browser APIs"],
  goal: "You will be able to react to elements entering the screen without scroll listeners.",
  expects: "They want to know why this beats a scroll handler, and that you clean up.",
  ask: [
    "How would you lazy-load images?",
    "What do `threshold` and `rootMargin` do?",
    "Why not listen to `scroll`?"
  ],
  words: [
    ["Scroll event", "A signal that fires many times a second while the page moves."],
    ["Observer", "An object that watches something for you and reports changes."],
    ["Lazy loading", "Fetching something only when it is about to be needed."],
    ["Root", "The area that visibility is measured against. By default this is the viewport."],
    ["Viewport", "The part of the page you can see."],
    ["Threshold", "How much of an element must be visible to count."]
  ],
  like: [
    "A doorbell",
    "You could look outside every minute, or wait for the bell.",
    [
      ["A scroll handler", "is checking the window again and again."],
      ["The observer", "is the bell."],
      ["`rootMargin`", "is a gate sensor that rings before the visitor reaches the door."]
    ]
  ],
  flow: [
    "Create an observer",
    "Observe the element",
    "Browser calls you when it crosses the threshold",
    "Disconnect when finished"
  ],
  read: "You write the first two boxes and the last. The browser takes care of the third.",
  explain: [
    "Listening to every scroll event and measuring elements is wasteful. `IntersectionObserver` lets the browser tell you when visibility changes.",
    "Common uses are lazy loading, infinite scroll and analytics."
  ],
  steps: [
    [
      "Describe what to watch for",
      "Create an observer with a threshold and margin.",
      "You say it once, and the browser does the measuring."
    ],
    ["Choose the elements", "Call `observe` on each one.", "One observer can handle many elements."],
    [
      "Act, then stop",
      "Do the work when `isIntersecting` is true, then stop watching.",
      "Watching for longer than you need wastes work."
    ]
  ],
  detail: {
    gives: "A message when visibility changes, without measuring anything yourself.",
    not: "It does not tell you whether something covers the element, or report every pixel of movement."
  },
  tables: [
    {
      at: 1,
      title: "The options",
      head: ["Option", "Meaning", "Example"],
      rows: [
        ["`root`", "The area to measure against", "A scrolling list; the viewport if left out"],
        ["`rootMargin`", "Grow or shrink that area", "`200px` to load early"],
        ["`threshold`", "How much must be visible", "`0` for any part, `1` for all of it"]
      ],
      note: "With a threshold of `1`, an element taller than the area can never count as fully visible."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first. Then scroll to the end of the page.",
      lang: "js",
      code: "const io = new IntersectionObserver(([e]) => console.log('end visible:', e.isIntersecting));\nio.observe(document.querySelector('#done'));\n// io.disconnect() stops it",
      see: "One message at once, then another each time the “finished” button on this page enters or leaves the screen.",
      trade: "A large `rootMargin` avoids waiting, but downloads things the reader may never reach."
    }
  },
  staff: [
    "Never lazy-load the main image at the top. It delays LCP.",
    "Share one observer among many elements instead of making one for each.",
    "Callbacks arrive a little late by design, so do not use it for pixel-exact effects."
  ],
  deeper: {
    titles: ["Not the main image", "Share one observer", "Late by design"],
    next: ["feed", "virtualisation", "vitals"],
    fails: [
      ["The target has no size", "The callback behaves strangely", "Give it a height"],
      ["It is never disconnected", "Work continues after leaving", "Disconnect during clean-up"],
      ["The wrong root is used", "It never fires in a scrolling box", "Set `root` to that box"]
    ]
  },
  practice: {
    title: "How teams use it",
    points: [
      ["Try the built-in way", "`loading=\"lazy\"` handles images and iframes with no script at all."],
      ["Stop after the first time", "For a one-time effect, call `unobserve` as soon as it has run."],
      ["Keep content reachable", "Text that appears on scroll must still be there if the script fails."]
    ]
  },
  senior: {
    measure: ["Bytes saved on the first load.", "How often people see an empty space before the content arrives."],
    add: "They reach for built-in lazy loading first, and they protect the main image and people without a working script."
  },
  sources: [
    ["MDN: Intersection Observer", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API"]
  ],
  code: "const io = new IntersectionObserver(([entry]) => {\n  if (entry.isIntersecting) {\n    img.src = img.dataset.src;\n    io.disconnect();\n  }\n});\nio.observe(img);",
  walk: [
    "The callback gets a list of entries. This example watches one image.",
    "The real address waits in `data-src` until the image is needed.",
    "`disconnect` stops watching once the job is done."
  ],
  blocks: {
    main: ["javascript", "with the observer"],
    intro: "The first block shows how it works. For images, the second does the same with one attribute.",
    blocks: [
      "main",
      {
        lang: "html",
        title: "the built-in way",
        src: "<img src=\"/boots.jpg\" alt=\"Brown boots\"\n     width=\"600\" height=\"400\" loading=\"lazy\">",
        notes: [
          "`width` and `height` let the browser keep the space free, so nothing jumps.",
          "Leave `loading=\"lazy\"` off the main image at the top."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "v",
        label: "Element visible (%)",
        min: 0,
        max: 100,
        step: 5,
        value: 30
      },
      {
        id: "t",
        label: "Threshold (%)",
        min: 0,
        max: 100,
        step: 5,
        value: 50
      }
    ],
    run: v => v.v > 0 && v.v >= v.t ? '<b>Intersecting:</b> the threshold is met.' : '<b>Not yet:</b> the threshold is not met.'
  },
  demos: [],
  exercises: [
    [
      "Load earlier",
      "Images appear a moment too late. Which option do you change, and to what?",
      "Make the watched area larger than the screen.",
      "`rootMargin`, for example `\"300px 0px\"`. Try it on a slow network, because the right distance depends on it."
    ],
    [
      "Find the bug",
      "A “seen” event for a tall article with `threshold: 1` never fires on phones. Why?",
      "Can all of it fit on the screen at once?",
      "The article is taller than the screen, so it is never 100% visible. Use a small threshold, or watch an element at the end of it."
    ]
  ],
  myths: [
    [
      "The callback first runs when you scroll.",
      "It also runs soon after you start observing, to report the starting position."
    ],
    ["It reports every pixel of movement.", "It reports only when a threshold is crossed."],
    [
      "All images should load lazily.",
      "Images visible at once should load straight away, above all the main one."
    ]
  ],
  mistakes: ["Never disconnecting.", "Using it for images when `loading=\"lazy\"` is enough."],
  say: "I use IntersectionObserver with a threshold and rootMargin, and disconnect when done. It powers lazy loading and infinite scroll without expensive scroll handlers.",
  follow: [
    "For images I would first use the built-in lazy attribute, and leave it off the main image so it does not load late. I use the observer for other things: loading more items, starting an animation or recording that something was seen. One observer can watch many elements, which is cheaper than one each. And I make sure the content is still reachable if the script never runs.",
    [
      "Why might the callback never fire?",
      "The target is not inside the chosen root, the threshold cannot be reached, or the element is hidden with `display: none`."
    ],
    [
      "How would you track which section is being read?",
      "Observe each section with a root margin that leaves a thin band near the top, and mark the one inside it."
    ],
    [
      "Can it tell whether the user really saw it?",
      "No. It knows position, not attention. Combine it with a minimum time and check that the tab is visible."
    ]
  ],
  check: [
    ["What does `rootMargin` do?", "Grows or shrinks the watched area, so you can load early."],
    ["Why is it cheaper than scroll handlers?", "You are called only on changes, without measuring yourself."]
  ],
  quiz: [
    ["You want images ready 200 px before they appear. Which option?", "`rootMargin: \"200px 0px\"`."],
    [
      "When does the callback run for the first time?",
      "Soon after `observe`, even without scrolling, to report the starting position."
    ]
  ],
  keys: ["The browser tells you. You do not poll.", "`rootMargin` loads early.", "Disconnect when finished."],
  moreKeys: [],
  rule: "Let the browser tell you when something becomes visible, and stop listening when you are done.",
  portal: {}
});
