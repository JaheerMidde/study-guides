(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small';
  // One stepper frame: a screen of 800 px at one tenth, with photograph 14 moving up through it.
  const fr = (top, c, lines, note, k = 'd-dim') => `${R(60, 20, 150, 80, 'f-none')}${T(218, 36, 'screen, 800 px', S)}
    <rect class="f-none d-dash" x="60" y="100" width="150" height="60"/>${T(218, 118, '600 px margin below', S)}
    ${B(75, top, 120, 30, c, ['photo 14', 'd-small'])}
    ${lines.map(([s, cls], i) => T(400, 52 + i * 28, s, cls || 'd-text')).join('')}${T(360, 232, note, k + ' d-mid')}`;

  registerGuide('intersection', {
    schema: 2,
    id: 'intersection', track: 'platform', order: 1, level: 'Easy',
    title: 'How do you know when something scrolls into view?',
    concepts: ['performance', 'browser-apis', 'dom'],
    verified: '2026-12-25',
    goal: 'A small museum shows 60 old photographs of the harbour town of Skarholm on one long web page. It wants to fetch captions and sound shortly before they are needed, to tell visitors "you have seen 14 of 60", and to mark the current room in the menu. All three need the same answer: is this thing on the screen? By the end of this guide you will be able to ask the browser with `IntersectionObserver`, read its answers correctly, avoid its traps, and say what it cannot tell you.',
    question: ['How do you know when something scrolls into view?'],
    ask: [
      'How can a page **find out** that an element has come into view?',
      'What do **`root`**, **`rootMargin`** and **`threshold`** mean?',
      'Why is this better than listening to **`scroll`** events?',
      'What can it **not** tell you?'
    ],
    plain: 'A page wants to do something when a thing becomes visible. How does it learn that, without checking all the time?',
    expects: [
      'That you name **`IntersectionObserver`** and explain its three settings.',
      'That you know the callback runs **once at the start** and later only on **changes**.',
      'That you spot the trap of a **tall element** with a high threshold.',
      'That you say what it cannot see: **covering** and **transparency**.',
      'That content stays visible if the script **does not run**.'
    ],
    words: [
      ['Viewport', 'The part of the page that you can see in the window.'],
      ['IntersectionObserver', 'A browser tool that tells you when elements start or stop overlapping an area.'],
      ['Target', 'An element that the observer watches.'],
      ['Root', 'The box that targets are compared with. Normally the viewport.'],
      ['rootMargin', 'Makes that box bigger or smaller before the comparison.'],
      ['Threshold', 'The share of the target that must be inside before you hear again. 0 is any part, 1 is all.'],
      ['Intersection ratio', 'The visible share of the target now, from 0 to 1.'],
      ['Entry', 'One report about one target, given to your function.'],
      ['Callback', 'Your function that the browser calls with the entries.'],
      ['Asynchronous', 'It happens later, not in the middle of your running code.'],
      ['Sentinel', 'A small empty element whose only job is to be watched.'],
      ['Sticky', 'An element that scrolls normally and then stays at the edge of the screen.'],
      ['Scroll container', 'A box with its own scroll bar.'],
      ['jsdom', 'A page imitation in Node for tests. It has no layout.']
    ],
    prereqs: [['dom-events', 'how a page reacts to what happens'], ['async-js', 'what it means that code runs later']],
    analogy: {
      title: 'the attendant at the door of each room',
      paras: [
        'In a museum you could send a guard round all day to ask every picture: "is somebody looking at you?" That is a lot of walking, and most answers are "no". Or you could ask one attendant to tell you only when something **changes**: "a visitor has just reached the boats".',
        'Listening to `scroll` and measuring all 60 photographs is the walking guard. An **IntersectionObserver** is the attendant. You say which photographs matter, how close counts as close, and what you want to hear about. But the attendant only compares positions. Whether a poster hangs **over** a photograph, or whether anybody is really looking, the attendant does not know.'
      ]
    },
    figures: [
      {
        id: 'margin', viewBox: '0 0 720 280', title: 'rootMargin: looking beyond the screen, to scale',
        desc: 'A column drawn at one tenth of real size. The screen is 800 pixels high. Above and below it a margin of 600 pixels is added. Photographs of 300 pixels: those on the screen and those within the margin are reported as intersecting and get their captions loaded. Those further away are not.',
        caption: 'With `rootMargin: \'600px 0px\'` the observer acts as if the screen were **2,000 px** high, so captions arrive before you do.',
        svg: `<rect class="f-none d-dash" x="200" y="20" width="200" height="60"/>${R(200, 80, 200, 80, 'f-none')}<rect class="f-none d-dash" x="200" y="160" width="200" height="60"/>
          ${[[30, 'f-green'], [96, 'f-blue'], [130, 'f-blue'], [182, 'f-green'], [236, 'f-grey']].map(([y, c]) => R(240, y, 120, 30, c)).join('')}
          ${T(410, 54, '600 px margin', S)}${T(410, 124, 'screen, 800 px', 'd-bold')}${T(410, 194, '600 px margin', S)}${T(410, 256, 'too far: not yet loaded', 'd-faint d-small')}
          ${T(20, 54, 'loaded early', 'd-good')}${T(20, 124, 'on screen', 'd-accent')}${T(20, 194, 'loaded early', 'd-good')}`
      },
      {
        id: 'tall', viewBox: '0 0 720 260', title: 'The tall panel that is never half visible',
        desc: 'Drawn at one tenth of real size. A screen of 800 pixels and a panel of 2,000 pixels with the list of all boats. Even when the panel fills the whole screen, only 800 of its 2,000 pixels are visible, which is 0.4. A threshold of 0.5 or 1 is never reached.',
        caption: 'The largest possible ratio is **screen height divided by element height**: 800 / 2,000 = 0.4.',
        svg: `${R(150, 30, 120, 200, 'f-grey')}${R(150, 90, 120, 80, 'f-blue')}<rect class="f-none d-dash" x="100" y="90" width="220" height="80"/>${T(210, 136, '800 px', 'd-bold d-mid')}${T(210, 64, 'panel', S + ' d-mid')}${T(210, 204, '2,000 px', S + ' d-mid')}
          ${T(380, 60, 'threshold 0', 'd-bold')}${T(530, 60, 'reported', 'd-good')}${T(380, 100, 'threshold 0.25', 'd-bold')}${T(530, 100, 'reported', 'd-good')}${T(380, 140, 'threshold 0.5', 'd-bold')}${T(530, 140, 'never', 'd-bad')}${T(380, 180, 'threshold 1', 'd-bold')}${T(530, 180, 'never', 'd-bad')}`
      },
      {
        id: 'band', viewBox: '0 0 720 262', title: 'A narrow band decides the current room',
        desc: 'A screen with a very thin band 40 percent from the top. Room 2, the boats, crosses the band, so it is marked in the menu. Rooms 1 and 3 are partly on the screen but do not touch the band. A short last room at the end of the page can never climb up to the band.',
        caption: '`rootMargin: \'-40% 0px -59% 0px\'` shrinks the root to a strip **1% high**. Normally one room at a time crosses it.',
        svg: `${R(60, 20, 220, 200, 'f-none')}${B(70, 24, 200, 42, 'f-grey', ['room 1: the quay', S])}${B(70, 72, 200, 100, 'f-blue', ['room 2: the boats', 'd-bold'])}${B(70, 178, 200, 38, 'f-grey', ['room 3: the market', S])}
          ${R(40, 100, 260, 3, 'f-red')}${T(320, 104, 'the band, 40% from the top', 'd-bad')}
          ${B(380, 130, 300, 44, 'f-green', ['menu: The boats', 'd-bold'])}${A('M300 140 H374', '-good')}${T(360, 248, 'the end of the page needs its own sentinel', 'd-warn d-mid')}`
      },
      {
        id: 'blind', viewBox: '0 0 720 210', title: 'Three things that count as in view',
        desc: 'Three cases that Chrome reports as intersecting with a ratio of 1. A photograph covered completely by a red box in front of it. A photograph with opacity zero. An empty element with zero height that lies inside the screen.',
        caption: 'The observer compares **positions**, not what a person can see.',
        svg: `${B(20, 30, 200, 100, 'f-grey')}${B(20, 30, 200, 100, 'f-red', ['cookie notice', 'd-bold'], ['covers the photo', S])}${R(260, 30, 200, 100, 'f-none d-dash')}${T(360, 76, 'opacity: 0', 'd-faint d-mid')}${T(360, 96, 'nothing to see', S + ' d-mid')}${L('M500 80 H700', ' d-dash')}${T(600, 70, 'height 0', 'd-faint d-mid')}
          ${[120, 360, 600].map(x => T(x, 160, 'isIntersecting: true', 'd-mono d-mid')).join('')}${[120, 360, 600].map(x => T(x, 182, 'ratio 1', 'd-mono d-dim d-mid')).join('')}`
      },
      {
        id: 'stuck', viewBox: '0 0 720 220', title: 'A sentinel that stays in view is silent',
        desc: 'Left: the sentinel comes into view, the callback runs once and adds a short page. The sentinel is still in view, so nothing changed and the callback does not run again. The list stops. Right: after loading, stop watching the sentinel and watch it again. The new observation reports its state at once, and loading continues until the sentinel is pushed out of reach.',
        caption: 'You hear about **changes**. To ask "is it still there?", observe the sentinel **again**.',
        svg: `${T(180, 22, 'observe once', 'd-bad d-mid')}${T(540, 22, 'observe again after each page', 'd-good d-mid')}${[0, 360].map(x => `<rect class="f-none" x="${x + 40}" y="36" width="280" height="140" rx="6"/>`).join('')}
          ${B(60, 46, 240, 30, 'f-grey', ['page 1', S])}${B(60, 84, 240, 20, 'f-red', ['sentinel: still in view', 'd-small'])}${T(180, 140, 'no further callback', 'd-bad d-mid')}
          ${[0, 1, 2].map(i => B(420, 46 + i * 36, 240, 30, 'f-grey', ['page ' + (i + 1), S])).join('')}${B(420, 186, 240, 24, 'f-green', ['sentinel: pushed out', 'd-small'])}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 244', title: 'The life of photograph 14',
      desc: 'Seven frames. The photograph is observed, the first report says it is far away, it comes within the margin and its caption is loaded, it becomes half visible, a timer of one second runs, it is counted as the fourteenth seen, and finally it is no longer watched.',
      svg: `<g class="step-frame" data-caption="Step 1: the script calls observe on photograph 14, far down the page. Nothing happens in that line. The report comes later.">${fr(190, 'f-grey', [['observer.observe(photo)', 'd-mono']], 'registered, no answer yet')}</g>
        <g class="step-frame" data-caption="Step 2: after the next layout the callback runs once, although nothing moved. It says: not intersecting. Every newly observed target gets such a first report.">${fr(190, 'f-grey', [['isIntersecting: false', 'd-mono'], ['intersectionRatio: 0', 'd-mono']], 'the first report is about the present state', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the visitor scrolls and the photograph comes within 600 px of the screen. The loader is told: true. It fetches caption and sound and stops watching with unobserve.">${fr(125, 'f-yellow', [['isIntersecting: true', 'd-mono'], ['load caption and sound', 'd-text'], ['unobserve(photo)', 'd-mono']], 'loader observer: finished with this photo', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: a second observer, for counting, has no margin. When half of the photograph is on the screen, it starts a timer of one second.">${fr(65, 'f-blue', [['ratio 0.50 or more', 'd-mono'], ['start a timer: 1 s', 'd-text']], 'seeing takes time, scrolling past is not seeing')}</g>
        <g class="step-frame" data-caption="Step 5: the photograph stays. If the visitor had scrolled on, or switched to another tab, the timer would have been cancelled.">${fr(40, 'f-blue', [['0.8 s ...', 'd-mono'], ['still visible, tab visible', 'd-text']], 'cancel on leaving or hiding')}</g>
        <g class="step-frame" data-caption="Step 6: after one second the photograph joins the set of seen ones. The page now says: you have seen 14 of 60.">${fr(30, 'f-green', [['seen.add(photo)', 'd-mono'], ['you have seen 14 of 60', 'd-bold']], 'counted once, even if it comes back', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the counting observer stops watching it too. When the visitor leaves the page part, disconnect ends all watching.">${fr(22, 'f-grey', [['unobserve(photo)', 'd-mono'], ['later: disconnect()', 'd-mono']], 'fewer targets, less work and memory')}</g>`
    }],
    bigPicture: [
      'The exhibition has four rooms with 15 photographs each: the quay, the boats, the market and the lighthouse. A header with the room menu sticks to the top.',
      'The old way is to listen to the `scroll` event and ask every photograph where it is with `getBoundingClientRect()`. It works, but your code runs at **every** scroll step, and each question may force the browser to calculate the layout at once, in the middle of your work.',
      'With an **IntersectionObserver** you turn the question round. You hand over the elements, and the browser, which calculates positions anyway, calls you when one of them crosses a line that you described.',
      { figure: 'margin' },
      'It has been in all major browsers since 2019. The behaviour described here was tried in Chrome 159. Where the specification or other browsers may differ, the text says so.'
    ],
    stepsIntro: ['The page is `harbour.example`, in plain JavaScript. We build it up one need at a time: load, count, mark, and continue.'],
    steps: [
      {
        title: 'create one observer and give it the photographs',
        body: [
          'You create an observer with a function and some settings, and then call `observe` once per element. **One** observer can watch all 60. You need a second one only for different settings.',
          'The callback does not run inside `observe`. It runs **later**, after the browser has done its layout. In a test, two elements observed together arrived in one call, after the code and its microtasks had finished.',
          'It also runs **once for every newly observed target**, even if that target is nowhere near the screen. So never write "called, therefore visible". Look at `isIntersecting`.',
          'The argument is a **list**. It usually has the targets that changed since the last call, and one target can appear in it twice if it came and went before your function had a turn. Loop over all of them, or take the last one when you watch a single element.'
        ]
      },
      {
        title: 'choose root, rootMargin and threshold',
        body: [
          { table: { title: 'The three settings', head: ['Setting', 'Question it answers', 'Default'], rows: [['`root`', 'In which box must the target appear?', 'the viewport'], ['`rootMargin`', 'How much bigger or smaller is that box?', '`0px`'], ['`threshold`', 'At which visible shares do you want a report?', '`0`']] } },
          '`root` must be an **ancestor** of the target, a box around it. In a test, a target outside its root was never reported, with no error.',
          '`rootMargin` is written like a CSS margin, in `px` or `%` only. Positive values look **ahead**, which is what loading needs. Negative values demand that the target is further inside.',
          'The margin grows the root, not the scroll boxes between root and target. If your photographs sit in a sideways strip with its own scroll bar, `rootMargin` does not reach into it. `scrollMargin` does: it is in Chrome 120, Firefox 141 and Safari 26. Or make the strip itself the root.',
          '`threshold` can be one number or a list. With `[0, 0.5, 1]` you hear when the target first touches, when it passes one half and when it is wholly inside, in both directions. Between those lines you hear nothing.',
          { callout: { kind: 'warn', paras: ['With a threshold of 0.5, Chrome 159 reported `isIntersecting: false` for an element that was 0.3 visible. The specification text ties `isIntersecting` to touching the root, not to your threshold. So when the share matters, read `intersectionRatio` yourself.'] } }
        ]
      },
      {
        title: 'watch out for tall and empty targets',
        body: [
          'The ratio is the visible area divided by the **target\'s** area. That is why a large target can never reach a high value.',
          { figure: 'tall' },
          'In the test, a 2,000 px panel on an 800 px screen with `threshold: 0.5` gave the first report and then nothing at all, however far the page was scrolled. On a phone held sideways this can happen to quite ordinary pictures.',
          'For "any part", use `0`. If you need "much of the screen is filled by it", give a list of small steps and compare `intersectionRect.height` with `rootBounds.height`.',
          'The opposite case is a target with **no size**, for example an image that has not loaded and has no `width` and `height`. In view, Chrome reported it as intersecting with ratio 1, so a whole column of empty images can all count at once. An element with `display: none` is never intersecting. Give your pictures their size.'
        ]
      },
      {
        title: 'load early and then let go',
        body: [
          { stepper: 'life' },
          'For captions and sound, the question is "soon needed", so use a generous margin, here 600 px. When a photograph has been served, call `unobserve(photo)`. When the whole view goes away, for example in a single-page app, call `disconnect()`. An observer that still holds removed elements can keep them in memory.',
          'For pictures themselves you usually need no script: `<img loading="lazy">` lets the browser choose the moment. Use the observer for what the attribute cannot do, such as fetching data, starting something or counting. The guide on lazy loading and code splitting has the measurements.',
          'The observer also does not promise to report **every** element. In a test the page jumped from the top to far down, past an element. No report came for it, because at no rendering moment was it in view. That is right for loading, and it matters for counting.'
        ]
      },
      {
        title: 'count only what was really seen',
        body: [
          '"Came into view" is not "was seen". A visitor who flicks to the end has seen nothing on the way. So the museum counts a photograph after **one second** with at least half of it on the screen.',
          'The observer has no clock. You start a timer when a photograph qualifies and clear it when it stops qualifying.',
          'A **hidden tab** is the second trap. With the window minimised, the test got no report at all until the window came back. But a timer that was already running goes on. So listen to `visibilitychange` as well, cancel the timers, and start them again on return.',
          'Even then the number means "was on a visible screen for a second", and no more. Nobody knows whether the visitor was looking. Say in your statistics what you counted.'
        ]
      },
      {
        title: 'mark the current room and the stuck header',
        body: [
          '"Which room am I in?" is not the same as "which rooms are visible?", because two or three can be on the screen together. The trick is to shrink the root to a thin **band** and see which room crosses it.',
          { figure: 'band' },
          'One case is often forgotten. If the last room is short, the page ends before it can climb to the band. In a test with a 300 px last room, the menu stayed on room 3 at the very bottom. A second observer on a sentinel at the end of the page repairs this.',
          'The **sticky header** uses the same idea. CSS has no widely usable way to say "style me when I am stuck". So put a 1 px sentinel just above the header. When the sentinel has left the screen **at the top**, the header is stuck. The check `boundingClientRect.top < 0` separates "above the screen" from "not reached yet".',
          'Put `aria-current="location"` on the current link in the menu, so that a screen reader gets the same information as the eye. Do not move the focus while the person scrolls.'
        ]
      },
      {
        title: 'continue an endless list without stalling',
        body: [
          'After the four rooms, the museum offers further photographs from its archive, page by page. A sentinel after the list asks for the next page when it comes within 400 px.',
          { figure: 'stuck' },
          'The bug appears when a page of results is **short**, or the screen is tall. The sentinel was in view, one page was added, and it is still in view. Nothing changed, so no callback comes, and the list stops for no visible reason. In the test it stopped after one load.',
          'The repair is to call `unobserve` before loading and `observe` afterwards. The new observation reports the present state at once. Also stop for good at the last page, and ignore reports while a load is running.',
          'Keep a real **button** as well. Keyboard users can reach it, it can show an error and retry, and without it the footer of an endless page may be impossible to reach. Thousands of entries also need another tool, a virtual list.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What it cannot tell you' },
      { figure: 'blind' },
      'A photograph behind a cookie notice and a photograph with `opacity: 0` both count. There is a second version of the API with `trackVisibility: true`, which needs a `delay` of at least 100 ms and adds `isVisible`. In a test it said `false` for the covered and the transparent photograph. It is only in Chromium browsers, it is cautious and may say `false` for things you can see, and it costs more. It was made for cases such as checking that a payment button is not hidden under something.',
      'Inside an **iframe** from another site, `rootMargin` is ignored and `rootBounds` is `null`. In a test, an element just below the screen edge in such a frame was not reported early, while the same frame from the same site was.',
      { h3: 'Other ways to get there' },
      { table: { title: 'Choose by the job', head: ['Job', 'Tool', 'Support'], rows: [['Delay pictures and frames', '`loading="lazy"`', 'all major browsers'], ['Effect that follows the scroll position', 'CSS `animation-timeline: view()`', 'all major since October 2026, older versions lack it'], ['Do something in JavaScript', '`IntersectionObserver`', 'all major browsers'], ['Exact position at every step', '`scroll` with `requestAnimationFrame`', 'everywhere']] } },
      'A CSS fade with `view()` needs no script at all. Wrap it in `@supports` and in `prefers-reduced-motion: no-preference`, so that old browsers and people who want less motion simply see the picture.',
      { h3: 'Measured against scroll events' },
      'A test scrolled a page with 60 photographs in 100 steps, with the processor slowed four times. The scroll handler ran 100 times and asked for a position 6,000 times, which took 5.7 ms in total, or 19 ms when it also wrote a style. The observer callbacks took 0.4 ms. That counts only the page\'s own code, not the browser\'s work. With 60 items the difference is small. It grows with the number of items and with other code that changes the page between the questions.'
    ],
    staffIntro: 'A staff-level answer adds four points: design for failure, treat view counting as data with a definition, hide the API behind one small module, and know where the observer is the wrong tool.',
    staffPoints: [
      { title: 'The page must work when the script does not', body: [
        'The dangerous pattern is CSS that hides everything, `opacity: 0`, and a script that reveals it. If the script fails to load, the exhibition is an empty page. Let the **script** add the hiding class, only to items below the screen.',
        { callout: { kind: 'staff', paras: ['I would ask in every review: "what does the reader see if this file never arrives?" It costs a sentence and prevents a blank page.'] } }
      ] },
      { title: 'A view count is a definition, not a fact', body: [
        'Half the area for one second is a choice. Write it next to the number, keep it stable, and test it. If it changes, old and new numbers cannot be compared. Count on the device, and send only totals if you can: which visitor looked at which photograph for how long is personal data.'
      ] },
      { title: 'One module owns the observers', body: [
        'When ten components each create observers with slightly different settings, nobody can say what "visible" means. A small shared function with a few named presets, "nearly there", "seen", "current", keeps cleanup in one place and gives tests one thing to replace.'
      ] },
      { title: 'Know the limits and pick another tool', body: [
        'For a progress bar that follows every pixel, use CSS scroll timelines or a `scroll` handler with `requestAnimationFrame`. For "is the element covered", `elementFromPoint` or the second version of the API. For adverts and payment safety, do not rely on geometry alone.',
        'For 10,000 rows, watching them all is the wrong start: render fewer.'
      ] }
    ],
    walks: [
      { label: 'photos.js, reveal.js and reveal.css: load early, hide safely', lang: 'js', code: `// photos.js: caption and sound arrive just before the photograph does
export function watchPhotos(photos, load) {
  if (!('IntersectionObserver' in window)) {
    photos.forEach(load); // no observer: load everything, hide nothing
    return () => {};
  }
  const observer = new IntersectionObserver((entries, self) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      self.unobserve(entry.target); // once is enough
      load(entry.target);
    }
  }, { rootMargin: '600px 0px' });
  photos.forEach(photo => observer.observe(photo));
  return () => observer.disconnect();
}

// reveal.js: fade photographs in, without ever risking an empty page
export function revealOnScroll(photos) {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries, self) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('is-waiting');
      self.unobserve(target);
    }
  });
  for (const photo of photos) {
    // hide only what is still below the screen, and only from this script
    if (photo.getBoundingClientRect().top < window.innerHeight) continue;
    photo.classList.add('is-waiting');
    observer.observe(photo);
  }
}

/* reveal.css: photographs are visible unless the script says otherwise */
.photo { transition: opacity 0.4s; }
.photo.is-waiting { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .photo { transition: none; } }
@media print { .photo.is-waiting { opacity: 1; } }`,
        notes: [
          '`watchPhotos` loads each photograph\'s extras once. Without the API it loads everything, which is slower and still complete.',
          '`reveal.js` hides only photographs that are **below** the screen, so nothing that is visible blinks away. Without the script no element ever gets the class.',
          'The CSS ends the fade for people who asked for less motion, and shows everything on paper, where nobody scrolls.'
        ] },
      { label: 'seen.js: one second on a visible page', lang: 'js', code: `// seen.js: a photograph counts after one second in view on a visible page
export function countSeen(photos, report, dwell = 1000) {
  const seen = new Set(), inView = new Set(), timers = new Map();

  function update(photo) {
    const wanted = inView.has(photo) && !document.hidden && !seen.has(photo);
    if (wanted && !timers.has(photo)) {
      timers.set(photo, setTimeout(() => {
        timers.delete(photo);
        seen.add(photo);
        observer.unobserve(photo);
        report(seen.size);
      }, dwell));
    } else if (!wanted) {
      clearTimeout(timers.get(photo));
      timers.delete(photo);
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio, intersectionRect, rootBounds } of entries) {
      // half of the photo, or for a very tall one half of the screen
      const screen = rootBounds?.height ?? window.innerHeight;
      const enough = isIntersecting &&
        (intersectionRatio >= 0.5 || intersectionRect.height >= screen / 2);
      if (enough) inView.add(target); else inView.delete(target);
      update(target);
    }
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });

  const onVisibility = () => inView.forEach(update);
  document.addEventListener('visibilitychange', onVisibility);
  photos.forEach(photo => observer.observe(photo));

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    timers.forEach(clearTimeout);
  };
}`,
        notes: [
          '`inView` holds what qualifies now, `timers` what is waiting, `seen` what is done. The last one makes sure that a photograph counts once.',
          'The 21 thresholds, steps of 0.05, give reports while a tall photograph moves, so the half-screen rule can be checked.',
          'Hiding the page cancels the timers, and showing it starts a full second again.',
          'Run in Chrome on the test page, two photographs were counted after just over a second at the top.'
        ] },
      { label: 'rooms.js: the current room and the stuck header', lang: 'js', code: `// rooms.js: mark the room you are in, and know when the header sticks
export function markRooms(rooms, pageEnd, setCurrent) {
  const inBand = new Set();
  let atEnd = false;
  function show() {
    const room = atEnd ? rooms.at(-1) : rooms.find(r => inBand.has(r));
    if (room) setCurrent(room.id);
  }

  // a band 1% of the screen high, 40% from the top
  const band = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) inBand.add(e.target); else inBand.delete(e.target);
    }
    show();
  }, { rootMargin: '-40% 0px -59% 0px' });
  rooms.forEach(room => band.observe(room));

  // a short last room never reaches the band
  const bottom = new IntersectionObserver(entries => {
    atEnd = entries.at(-1).isIntersecting;
    show();
  });
  bottom.observe(pageEnd);

  return () => { band.disconnect(); bottom.disconnect(); };
}

export function watchSticky(marker, header) {
  const observer = new IntersectionObserver(entries => {
    const e = entries.at(-1);
    header.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < 0);
  });
  observer.observe(marker); // an empty 1px element just above the header
  return () => observer.disconnect();
}`,
        notes: [
          'The band observer keeps a set of rooms that cross the strip, because an entry tells only what **changed**.',
          '`atEnd` wins over the band, which covers a short last room.',
          'The caller passes `setCurrent`, which sets `aria-current` on the right link and removes it from the others.'
        ] },
      { label: 'more.js: the next page of the archive', lang: 'js', code: `// more.js: further pages of the archive when the end comes near
export function loadMoreNearEnd(sentinel, button, loadPage) {
  let busy = false, done = false;
  const observer = new IntersectionObserver(entries => {
    if (entries.at(-1).isIntersecting) next();
  }, { rootMargin: '400px 0px' });

  async function next() {
    if (busy || done) return;
    busy = true;
    observer.unobserve(sentinel);
    try {
      done = !(await loadPage()); // false means: that was the last page
      button.hidden = done;
      if (!done) observer.observe(sentinel); // asks again: still near?
    } catch {
      button.textContent = 'Loading failed. Try again';
    } finally {
      busy = false;
    }
  }

  button.addEventListener('click', next);
  observer.observe(sentinel);
  return () => observer.disconnect();
}`,
        notes: [
          '`busy` stops a second load while one runs. `done` ends the story.',
          '`unobserve` and then `observe` is the repair for the sentinel that stays in view.',
          'After a failure the sentinel is not watched again, so a broken server is not asked in a loop. The button retries.',
          'In the test page, 5 short pages loaded when the end came near, and then the sentinel was out of reach.'
        ] },
      { label: 'photos.test.js: testing without a real observer', lang: 'js', code: `// photos.test.js: jsdom has no IntersectionObserver, so the test brings one
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchPhotos } from './photos.js';

class FakeObserver {
  static last;
  watched = new Set();
  constructor(callback, options) {
    Object.assign(this, { callback, options });
    FakeObserver.last = this;
  }
  observe(el) { this.watched.add(el); }
  unobserve(el) { this.watched.delete(el); }
  disconnect() { this.watched.clear(); }
  enter(el, isIntersecting = true) { // the test decides what is in view
    this.callback([{ target: el, isIntersecting }], this);
  }
}

test('loads a photograph once, when it comes near', () => {
  globalThis.window = { IntersectionObserver: FakeObserver };
  globalThis.IntersectionObserver = FakeObserver;
  const loaded = [], a = {}, b = {};

  watchPhotos([a, b], photo => loaded.push(photo));
  const observer = FakeObserver.last;
  observer.enter(a, false);
  assert.equal(loaded.length, 0);
  observer.enter(a);
  assert.deepEqual(loaded, [a]);
  assert.equal(observer.watched.has(a), false);
  assert.equal(observer.options.rootMargin, '600px 0px');
});

test('without an observer everything is loaded', () => {
  globalThis.window = {};
  const loaded = [];
  watchPhotos([1, 2], photo => loaded.push(photo));
  assert.deepEqual(loaded, [1, 2]);
});`,
        notes: [
          'jsdom, the usual page imitation in tests, has no `IntersectionObserver` and no layout: every box measures 0.',
          'So the test brings a **fake** that records what is watched and lets the test say what is in view. Both tests pass with `node --test`.',
          'The fake proves your logic, not your settings. Whether 600 px is the right margin can only be seen in a real browser.'
        ] }
    ],
    demos: [
      {
        title: 'Change the three settings',
        intro: 'This box is the root, and a real IntersectionObserver watches the cards in it. Scroll it, and change the settings.',
        markup: `<div class="demo-controls"><label>threshold <select class="io-th"><option value="0">0</option><option value="0.5">0.5</option><option value="1">1</option></select></label><label>rootMargin <select class="io-rm"><option value="0px">0px</option><option value="80px 0px">80px above and below</option></select></label><button type="button" class="io-pan">Scroll to the tall panel</button></div>
          <div class="demo-stage"><div class="io-box" tabindex="0" role="region" aria-label="Scrolling list of photographs"></div></div><p class="demo-readout io-read" aria-live="polite"></p><p class="io-count"></p>`,
        css: '.io-box{height:204px;overflow:auto;border:2px solid #64748b;border-radius:8px;padding:0 8px}.io-card{height:80px;margin-bottom:8px;border:1px solid #64748b;border-radius:6px;padding:4px 8px;box-sizing:border-box}.io-card.io-tall{height:500px}.io-card.is-in{border-color:#4ade80;background:rgba(74,222,128,.15)}:root[data-theme="light"] .io-card.is-in{border-color:#15803d;background:rgba(21,128,61,.12)}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.io-box');
          if (!('IntersectionObserver' in window)) { G.put($('.io-read'), 'This browser has no IntersectionObserver.'); return; }
          const names = ['1', '2', '3', 'tall panel', '4', '5', '6', '7'];
          const cards = names.map(n => G.el('div', { class: n === 'tall panel' ? 'io-card io-tall' : 'io-card', 'data-name': n }, n === 'tall panel' ? 'Tall panel: all the boats (500 px)' : 'Photograph ' + n));
          G.put(box, cards);
          let observer, calls = 0; const ratios = new Map();
          function show() {
            const inside = cards.filter(c => c.classList.contains('is-in')).map(c => c.dataset.name);
            G.put($('.io-read'), 'In view by your rule: ' + (inside.join(', ') || 'nothing'));
            G.put($('.io-count'), 'Callback runs: ' + calls + '. Last reported ratio of the tall panel: ' + (ratios.get(cards[3]) || 0).toFixed(2));
          }
          function start() {
            if (observer) observer.disconnect();
            const th = Number($('.io-th').value); calls = 0;
            cards.forEach(c => c.classList.remove('is-in'));
            observer = new IntersectionObserver(entries => {
              calls++;
              for (const e of entries) { ratios.set(e.target, e.intersectionRatio); e.target.classList.toggle('is-in', e.isIntersecting && e.intersectionRatio >= th - 0.001); }
              show();
            }, { root: box, rootMargin: $('.io-rm').value, threshold: th });
            cards.forEach(c => observer.observe(c));
          }
          $('.io-th').addEventListener('change', start); $('.io-rm').addEventListener('change', start);
          $('.io-pan').addEventListener('click', () => { box.scrollTop = cards[3].offsetTop - cards[0].offsetTop + 20; });
          start();
        },
        read: 'Set the threshold to 0.5 and press the button: the panel fills the whole box, still does not count and brings no new report, because at most 200 of its 500 px fit, which is 0.4. With threshold 0 the ratio 0.40 is reported. With the 80 px margin, cards count although they are just outside the box.'
      },
      {
        title: 'Seen means one second',
        intro: 'A counter like seen.js, on a small scroll box. A photograph counts after one second with at least half of it in the box.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sn-hide"> pretend the tab is hidden</label><button type="button" class="sn-next">Scroll on by one photograph</button><button type="button" class="sn-reset">Start again</button></div>
          <div class="demo-stage"><div class="sn-box" tabindex="0" role="region" aria-label="Scrolling list for counting"></div></div><p class="demo-readout sn-read" aria-live="polite"></p>`,
        css: '.sn-box{height:124px;overflow:auto;border:2px solid #64748b;border-radius:8px;padding:0 8px}.sn-card{height:120px;box-sizing:border-box;border:1px solid #64748b;border-radius:6px;padding:8px}.sn-card.is-seen{border-color:#38bdf8;border-width:3px}:root[data-theme="light"] .sn-card.is-seen{border-color:#0369a1}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.sn-box');
          if (!('IntersectionObserver' in window)) { G.put($('.sn-read'), 'This browser has no IntersectionObserver.'); return; }
          const cards = [1, 2, 3, 4, 5, 6].map(n => G.el('div', { class: 'sn-card' }, 'Photograph ' + n));
          G.put(box, cards);
          const seen = new Set(), inView = new Set(), timers = new Map();
          const say = () => G.put($('.sn-read'), 'You have seen ' + seen.size + ' of 6.');
          function update(card) {
            const wanted = inView.has(card) && !$('.sn-hide').checked && !seen.has(card);
            if (wanted && !timers.has(card)) timers.set(card, setTimeout(() => { timers.delete(card); seen.add(card); card.classList.add('is-seen'); say(); }, 1000));
            else if (!wanted) { clearTimeout(timers.get(card)); timers.delete(card); }
          }
          const observer = new IntersectionObserver(entries => {
            for (const e of entries) { if (e.isIntersecting && e.intersectionRatio >= 0.5) inView.add(e.target); else inView.delete(e.target); update(e.target); }
          }, { root: box, threshold: [0, 0.5, 1] });
          cards.forEach(c => observer.observe(c));
          let at = 0;
          $('.sn-next').addEventListener('click', () => { at = Math.min(5, at + 1); box.scrollTop = at * 120; });
          $('.sn-hide').addEventListener('change', () => cards.forEach(update));
          $('.sn-reset').addEventListener('click', () => { timers.forEach(clearTimeout); timers.clear(); seen.clear(); cards.forEach(c => c.classList.remove('is-seen')); at = 0; box.scrollTop = 0; say(); cards.forEach(update); });
          say();
        },
        read: 'Press the button several times quickly: the photographs you pass are not counted, only the one where you stay for a second. While the box is ticked nothing is counted, and after unticking it the second starts again from zero.'
      }
    ],
    mistakes: [
      { wrong: 'The callback ran, so the element is visible.', right: 'It runs once for every new target. Check `isIntersecting`, and `intersectionRatio` if the share matters.' },
      { wrong: '`threshold: 1` means "when the user sees it".', right: 'It means the whole element is inside the root. A target taller than the root never gets there.' },
      { wrong: 'I need one observer for each photograph.', right: 'One observer watches many targets. Make another only for other settings.' },
      { wrong: 'A large `rootMargin` also reaches into my scrolling strip.', right: 'It grows the root only. Use `scrollMargin`, or make the strip the root.' },
      { wrong: 'The sentinel loads pages as long as it is visible.', right: 'You hear only about changes. Observe it again after each page, or check after loading.' },
      { wrong: 'It reports the element, so the person can see it.', right: 'Covered and transparent elements count too. A view count needs a time rule and page visibility, and is still an estimate.' },
      { wrong: 'Hide the items in CSS and let the observer show them.', right: 'If the script never runs, the page is empty. Add the hiding class from the script.' }
    ],
    say: [
      'I would use IntersectionObserver. I create one observer with a callback, call observe on each element, and the browser calls me when an element crosses a threshold, so I do not run code on every scroll event or force layout by measuring.',
      'Root is the box I compare with, by default the viewport. rootMargin grows or shrinks it, so I can load things before they appear. threshold says at which visible share I want to hear. The callback also runs once at the start, so I check isIntersecting.',
      'Traps I watch for: a tall element never reaches a high ratio, a sentinel that stays in view gives no second call, and covered or transparent elements still count. I unobserve what is finished and disconnect on teardown.',
      'And the content has to be visible without the script. For plain image loading I would use loading lazy, and for scroll effects CSS scroll timelines where supported.'
    ],
    follow: [
      ['How would you implement an endless list?', 'A sentinel after the list, a margin of a few hundred pixels, a flag against double loading, and observing again after each page. I keep a button for keyboard users and for errors. The trade-off is that the footer and the back button become harder, so for some content pages are better.'],
      ['How do you count that an advert or a photograph was viewed?', 'Define it first, for example half the area for one second on a visible page. Then an observer with that threshold, a timer per element, and `visibilitychange`. Covering is not detected, so for money I would add the second version of the API where it exists and say what the number means.'],
      ['Why is it better than a throttled scroll handler?', 'The browser already knows the positions and tells me only on changes. A throttled handler still runs while nothing relevant happens, and can miss the moment between two runs. The observer is not exact to the pixel, though. It reports at thresholds, at rendering time.'],
      ['What happens in a React component?', 'Create the observer in an effect, observe the node from a ref, and return a cleanup that disconnects. In development Strict Mode runs setup, cleanup and setup again, which is harmless if the cleanup is complete. A custom hook keeps this in one place.'],
      ['How do you test it?', 'Unit tests with a fake observer for my logic, and a few browser tests that scroll a real page for the settings. jsdom has neither the observer nor layout, so it cannot tell me if a margin is right.']
    ],
    quiz: [
      ['You call `observe` on an element far below the screen. Is your callback called?', 'Yes, once, with `isIntersecting: false`. Every new target gets a first report.'],
      ['A 1,600 px article on an 800 px screen has `threshold: 0.75`. When does it report "enough"?', 'Never after the first report. At most 800 of 1,600 px are visible, which is 0.5.'],
      ['Your sentinel is visible, a page of 3 short items loads, and loading stops. Why?', 'It never left the view, so nothing changed. Unobserve and observe it again after loading.'],
      ['The photographs are in a sideways strip with its own scroll bar, and `rootMargin: \'300px\'` does not load them early. Why?', 'The margin grows the root, not the strip that clips them. Use `scrollMargin` or set the strip as root.'],
      ['A cookie notice covers a photograph. Is it "intersecting"?', 'Yes. Only geometry is compared. The second version with `trackVisibility` can notice it, in Chromium.'],
      ['A visitor jumps from the top to the end. Are the photographs in the middle reported?', 'No. They were in view at no rendering moment, so they are not loaded or counted.'],
      ['A colleague hides all photographs with CSS and reveals them from the callback. What can go wrong?', 'If the script fails or is blocked, nothing is ever visible. Let the script add the hiding class, and show everything in print and for reduced motion.']
    ],
    takeaways: [
      'One observer can watch many elements, and calls you when they cross your lines.',
      'The first report comes for every target, so read `isIntersecting`.',
      '`rootMargin` looks ahead, negative values make a narrow band.',
      'A target taller than the root never reaches a high threshold.',
      'You hear about changes only: observe a sentinel again to ask once more.',
      'Covered and transparent elements still count.',
      '"Seen" needs a time rule and a visible page.',
      'Content must be visible when the script does not run.',
      'Unobserve what is done, disconnect at the end.'
    ],
    related: ['lazy-loading-code-splitting', 'virtualisation', 'dom-events', 'cls-regression-nextjs-catalog', 'observer-apis-four'],
    staff: [
      'Let the script add any hiding, never the style sheet alone.',
      'Write down what a view means, and keep the personal data small.',
      'Keep observer settings in one shared module with named presets.',
      'Use another tool for pixel-exact effects and for covered elements.'
    ],
    sources: [
      ['W3C: Intersection Observer', 'https://www.w3.org/TR/intersection-observer/'],
      ['MDN: Intersection Observer API', 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'],
      ['MDN: scrollMargin', 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/scrollMargin'],
      ['web.dev: Intersection Observer v2', 'https://web.dev/articles/intersectionobserver-v2'],
      ['MDN: CSS scroll-driven animations', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations'],
      ['MDN: Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API'],
      ['webstatus.dev: Intersection observer', 'https://webstatus.dev/features/intersection-observer'],
      ['webstatus.dev: Scroll-driven animations', 'https://webstatus.dev/features/scroll-driven-animations']
    ],
    portal: {
      good: [
        'Use one `IntersectionObserver` for many elements, set `rootMargin` to load early and `threshold` for the visible share, check `isIntersecting`, and unobserve or disconnect when done.',
        'Know the limits: tall targets, the silent sentinel, covered or transparent elements, and content that must stay visible without the script.'
      ],
      code: { lang: 'js', tags: ['browser-apis', 'dom'], src: "const io = new IntersectionObserver(entries => {\n  for (const e of entries) if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }\n}, { rootMargin: '600px 0px' });\nphotos.forEach(p => io.observe(p));" }
    }
  });
})();
