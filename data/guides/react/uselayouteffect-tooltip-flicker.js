(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('uselayouteffect-tooltip-flicker', {
    schema: 3,
    id: 'uselayouteffect-tooltip-flicker',
    track: 'react',
    order: 18,
    level: 'Medium',
    title: 'useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position',
    concepts: ['react', 'hooks', 'rendering', 'browser'],
    verified: '2026-12-29',
    goal: 'After this guide you know the order render, layout, paint, and can say exactly when `useLayoutEffect` is right and when it is harmful.',
    ask: ['Why does a tooltip that is positioned in `useEffect` first appear at the wrong place and then jump?', 'In which order do render, `useLayoutEffect`, painting and `useEffect` run?', 'Why should you not replace every `useEffect` with `useLayoutEffect`?', 'What happens with it on the **server**?'],
    plain: 'A small hint appears for a blink at the top left, and then jumps to the right place. Where does the blink come from?',
    start: {
      know: 'You know `useEffect`, and `useRef` for reaching an element.',
      need: 'We look at what the browser does between "React has changed something" and "the user sees it". There is a tiny gap there that we need.'
    },
    words: [
      ['Render', 'React calls your component and calculates what the page should look like.'], ['Commit', 'React writes the result into the page (the DOM).'], ['Layout', 'The browser calculates sizes and positions.'], ['Paint', 'The browser draws. Only now does the user see something.'], ['useEffect', 'Usually runs after the painting.'], ['useLayoutEffect', 'Runs after the commit, but before the painting.'], ['getBoundingClientRect', 'Gives position and size of an element.'], ['Flicker', 'The user briefly sees a wrong intermediate state.'],
      ['ResizeObserver', 'Tells you when the size of an element changes.']
    ],
    big: [
      { figure: 'order' },
      'The whole answer lies in this picture. If you measure **after** the painting, the user has already seen the wrong position. If you measure **before** it, never.'
    ],
    lesson: [
      {
        title: 'Why do we have to measure at all?',
        body: [
          'The tooltip should sit above the button, in the middle. For this you need the width and the height of the tooltip. But these depend on its text. So you know them only when it is **already in the page**.',
          { word: ['getBoundingClientRect', '`element.getBoundingClientRect()` gives `left`, `top`, `width` and `height`, measured from the visible area.'] },
          { lines: { title: 'The calculation', lang: 'js', rows: [
            ['const b = button.getBoundingClientRect();', 'Where is the button?'],
            ['const t = tip.getBoundingClientRect();', 'How big is the tooltip?'],
            ['left = b.left + b.width / 2 - t.width / 2;', 'In the middle above it.'],
            ['top = b.top - t.height - 8;', 'Above it, with 8 pixels distance.'],
            ['if (top < 0) top = b.bottom + 8;', 'No room above? Then below.']
          ] } },
          'So two renders are unavoidable: first with any position, then with the right one. The only question is whether the user sees the first one.',
          { think: { q: 'Why can you not measure in the render itself?', a: 'At this time the tooltip is not in the page yet. The ref is still `null`.' } }
        ]
      },
      {
        title: 'The flicker with useEffect',
        body: [
          { word: ['Render', 'React calculates. Nothing is visible yet.'] },
          { word: ['Commit', 'React puts the elements into the page. Still nothing visible!'] },
          { word: ['Paint', 'The browser draws. Now the user sees it.'] },
          { stepper: 'flicker' },
          { word: ['useEffect', 'It usually comes **after** the painting. So between the first and the second position there is a picture.'] },
          { word: ['Flicker', 'With a fast computer it lasts perhaps 16 milliseconds. You see it as a short twitch.'] },
          { think: { q: 'Does it help to set the position in a `setTimeout(…, 0)`?', a: 'No, that makes it worse. The correction comes even later, and the wrong picture stays longer.' } }
        ]
      },
      {
        title: 'The repair: useLayoutEffect',
        body: [
          { word: ['useLayoutEffect', 'The same syntax as `useEffect`. But it runs directly after the commit, and the browser must **wait** with the painting.'] },
          { word: ['Layout', 'When you measure there, the browser calculates the sizes at once. The numbers are right.'] },
          'If you call a setter in it, React does the second render **immediately**, still before the painting. The first position exists only in the memory. No eye has ever seen it.',
          { code: { label: 'one word changed', lang: 'jsx', src: "useLayoutEffect(() => {\n  const b = buttonRef.current.getBoundingClientRect();\n  const t = tipRef.current.getBoundingClientRect();\n  setPosition(place(b, t));\n}, [text]);" } },
          { demo: 0 },
          { think: { q: 'How many times does the component render with `useLayoutEffect`?', a: 'Twice, exactly as before. The number is the same. Only the picture in between is missing.' } }
        ]
      },
      {
        title: 'Why not always?',
        body: [
          'Everything in `useLayoutEffect` **delays the picture**. If it takes 100 ms, the user sees nothing new for 100 ms.',
          { table: { title: 'Where does it belong?', head: ['Task', 'Hook'], rows: [['load data', '`useEffect`'], ['listeners, timers, subscriptions', '`useEffect`'], ['send statistics', '`useEffect`'], ['measure and then move something', '`useLayoutEffect`'], ['set a scroll position before it is seen', '`useLayoutEffect`']] } },
          'The question for each case: **would the user see something wrong if this ran a moment later?** If not: `useEffect`.',
          { demo: 1 },
          { think: { q: 'Does `useEffect` always run after the painting?', a: 'Not guaranteed. After a click it can also run before it. So if the order matters to you, say it explicitly with `useLayoutEffect`.' } }
        ]
      },
      {
        title: 'If the size changes later: ResizeObserver',
        body: [
          'Our tooltip measures once when it opens. But sizes change afterwards as well: a picture in it finishes loading, a font arrives, the user turns the phone. Then the position is wrong, although the code has not made a mistake.',
          'The first idea is `window.addEventListener(\'resize\', …)`. This only reports the **window**. If the text in a box gets longer, the window notices nothing.',
          { word: ['ResizeObserver', 'You name an element, and the browser calls your function each time its size changes, for whatever reason. It also calls once at the beginning.'] },
          { lines: { title: 'Measure again and again', lang: 'jsx', rows: [
            ['useLayoutEffect(() => {', 'Again before painting, because we move something.'],
            ['  const update = () => setPosition(place(', 'The calculation from before, now as a function.'],
            ['    buttonRef.current.getBoundingClientRect(),', 'Where is the button?'],
            ['    tipRef.current.getBoundingClientRect()));', 'How big is the tooltip **now**?'],
            ['  const observer = new ResizeObserver(update);', 'Create an observer with this function.'],
            ['  observer.observe(tipRef.current);', 'Watch the tooltip.'],
            ['  observer.observe(buttonRef.current);', 'And the button, for example if its text changes.'],
            ['  return () => observer.disconnect();', 'Stop everything in the cleanup.'],
            ['}, []);', 'The observer lives as long as the tooltip.']
          ] } },
          'The browser calls observers after the layout and **before** the painting. So the user does not see a wrong picture in between.',
          '**Beware of a circle:** if your function changes the size of the element that you are watching, the observer reports again. The browser breaks this off with "ResizeObserver loop completed with undelivered notifications". So change the **position** in it, not the size, or watch another element.',
          'It does **not** report if the button only moves, for example while scrolling. For this you need a scroll listener, or a library such as Floating UI that covers all cases.',
          { think: { q: 'A chart should always be as wide as its box. Window listener or `ResizeObserver`?', a: 'The observer. The box also changes when someone folds in a side bar, and the window stays the same. But watch the box and not the chart itself, or you build the circle.' } }
        ]
      },
      {
        title: 'On the server',
        body: [
          'With server rendering, HTML is created without a browser. There is no layout, no width and no height. So **neither** of the two effects runs there.',
          'For a tooltip this does not matter: it appears only after hovering, and by then everything runs in the browser.',
          'It matters for things that are visible **at once**. The first HTML must look right without measuring. For different widths you take CSS (media queries), not JavaScript.',
          { think: { q: 'You read in old code `useIsomorphicLayoutEffect`. What is that for?', a: 'Older React versions showed a warning on the server. This hook only switched the warning off. In React 19 the warning no longer exists, so you no longer need it.' } }
        ]
      },
      {
        title: 'Does CSS do it without measuring?',
        body: [
          'Often you can save yourself the whole thing. The best measuring is none.',
          { ordered: ['**Fixed distance:** `bottom: 100%` puts the tooltip above its parent, without knowing its height.', '**Anchor positioning:** CSS can attach an element to another (`anchor-name`, `position-anchor`) and even swap the side. New, so check which browsers you need.', '**A library:** Floating UI does the measuring, swapping and shifting for you. Radix uses it inside.'] },
          { code: { label: 'centred above, only with CSS', lang: 'css', src: ".wrap { position: relative; }\n.tip {\n  position: absolute;\n  bottom: calc(100% + 8px);\n  left: 50%;\n  translate: -50%;\n}" } },
          'What CSS does not do for you here: noticing that there is no room above.',
          { think: { q: 'What else must a good tooltip be able to do, apart from standing in the right place?', a: 'Also appear when the button gets the **keyboard focus**, close with Escape, and be connected with `aria-describedby`. And it must never contain the only important information, because phones have no hovering.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Read first, then write', body: [
        'If you measure, change and measure again, the browser must calculate the layout several times. This is called a forced layout. So first measure **everything**, then change everything.'
      ] },
      { title: 'Portal', body: [
        'If a parent has `overflow: hidden`, it cuts off the tooltip. `createPortal(tip, document.body)` puts it to the end of the page. In the browser there is also the top layer, with `popover`.'
      ] },
      { title: 'Scrolling and resizing', body: [
        'After the opening, the button can move. Then the position must be calculated again. For a simple tooltip it is enough to close it when scrolling.'
      ] },
      { title: 'useInsertionEffect', body: [
        'There is a third one, which runs even earlier. It is meant only for libraries that insert CSS. You will never need it in an app.'
      ] }
    ],
    walk: [
      'The complete tooltip with measuring:',
      { code: { label: 'Tooltip.jsx', lang: 'jsx', src: "function place(button, tip) {\n  const above = button.top - tip.height - 8;\n  return {\n    left: Math.max(8, button.left + button.width / 2 - tip.width / 2),\n    top: above >= 0 ? above : button.bottom + 8\n  };\n}\n\nfunction Tooltip({ text, children }) {\n  const id = useId();\n  const [open, setOpen] = useState(false);\n  const [position, setPosition] = useState({ left: 0, top: 0 });\n  const buttonRef = useRef(null);\n  const tipRef = useRef(null);\n\n  useLayoutEffect(() => {\n    if (!open) return;\n    setPosition(place(\n      buttonRef.current.getBoundingClientRect(),\n      tipRef.current.getBoundingClientRect()\n    ));\n  }, [open, text]);\n\n  return (\n    <>\n      <button\n        ref={buttonRef}\n        aria-describedby={open ? id : undefined}\n        onPointerEnter={() => setOpen(true)}\n        onPointerLeave={() => setOpen(false)}\n        onFocus={() => setOpen(true)}\n        onBlur={() => setOpen(false)}\n        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}\n      >\n        {children}\n      </button>\n      {open && (\n        <div ref={tipRef} id={id} role=\"tooltip\" style={{ position: 'fixed', ...position }}>\n          {text}\n        </div>\n      )}\n    </>\n  );\n}", notes: [
        '**`place`** is a pure function outside. You can test it with numbers, without a browser.',
        '**`position: \'fixed\'`** fits `getBoundingClientRect`: both measure from the visible area.',
        '**Focus and Escape** are there too, for people without a mouse.',
        '**`[open, text]`:** measure again if it opens or if the text gets longer.'
      ] } },
      'The calculation alone, for trying out:',
      { play: { id: 'place', title: 'Try it: above or below?', wait: 100, js: "function place(button, tip) {\n  const above = button.top - tip.height - 8;\n  return {\n    left: Math.max(8, button.left + button.width / 2 - tip.width / 2),\n    top: above >= 0 ? above : button.bottom + 8\n  };\n}\n\nconst tip = { width: 120, height: 30 };\nconst middle = { left: 200, top: 300, bottom: 340, width: 80 };\nconst topLeft = { left: 10, top: 10, bottom: 50, width: 40 };\n\nconsole.log('middle  ', JSON.stringify(place(middle, tip)));\nconsole.log('top left', JSON.stringify(place(topLeft, tip)));", task: 'Prevent the tooltip from sticking out on the right. Pass the width of the window as a third argument.' } }
    ],
    mistakes: [
      { wrong: '`useLayoutEffect` is earlier, so it is faster.', right: 'It delays the picture. Use it only if something wrong would be visible.' },
      { wrong: 'With it, the old position is still visible for a moment.', right: 'No. React renders again before the browser paints.' },
      { wrong: 'A `setTimeout` against the flicker.', right: 'It comes even later. The wrong picture stays longer.' },
      { wrong: 'Loading data in `useLayoutEffect`.', right: 'The picture must not wait for that. `useEffect`.' },
      { wrong: 'A tooltip only for the mouse.', right: 'Also on focus, and close with Escape.' },
      { wrong: 'A `resize` listener on the window to notice a longer text.', right: 'The window has not changed. Use a `ResizeObserver` on the element.' }
    ],
    say: [
      'The tooltip must be in the page before I can measure it. So there are two renders: one with a provisional position and one with the right one.',
      'The order is render, commit, useLayoutEffect, paint, useEffect. With useEffect, the browser usually paints between the two renders, and you see the jump. With useLayoutEffect, the second render happens before the paint.',
      'I do not use it everywhere, because it blocks the paint. Data, listeners and timers stay in useEffect. In a project I would first check whether CSS or Floating UI does it.'
    ],
    follow: [
      ['How do you make the flicker visible?', 'DevTools, slow the CPU down six times, and record in the Performance panel. In the individual pictures you see the wrong position.'],
      ['Could you simply hide it at first?', 'Yes: `visibility: hidden` until the position is known. It can be measured all the same. But then you still need a second render.'],
      ['What about a ref callback?', 'It also runs in the commit, before the painting. You can measure in it. For values that change later, an effect with a list is clearer.'],
      ['Which one does React recommend as the default?', '`useEffect`. Only if you see a flicker, change to `useLayoutEffect`.'],
      ['How do you keep the position right if the content changes?', 'With a `ResizeObserver` on the tooltip and the button. It reports before painting. For scrolling I need a listener in addition.']
    ],
    quiz: [
      ['Put in order: paint, commit, `useEffect`, render, `useLayoutEffect`.', 'Render, commit, `useLayoutEffect`, paint, `useEffect`.'],
      ['Why does the tooltip have to be in the page before measuring?', 'Its size depends on its text and is known only then.'],
      ['How many renders are there with `useLayoutEffect`?', 'Two, but only the second one is painted.'],
      ['Which hook for loading data?', '`useEffect`.'],
      ['Which effects run on the server?', 'None.'],
      ['Which question helps you to decide?', 'Would the user see something wrong if it ran a moment later?'],
      ['Does a `ResizeObserver` report when an element only moves?', 'No, only if its size changes.']
    ],
    takeaways: [
      'Render, commit, layout effect, paint, effect.',
      'Measure and move: `useLayoutEffect`.',
      'Everything else: `useEffect`.',
      'Layout effects hold up the picture, so keep them short.',
      'First ask whether CSS can do it.'
    ],
    figures: [
      {
        id: 'order', viewBox: '0 0 360 280', title: 'From the render to the eye',
        desc: 'Render, commit, useLayoutEffect, paint, useEffect from top to bottom. The user sees something only from paint on.',
        caption: 'Above the line, everything is still invisible.',
        svg: `${[['render', 'calculate', 'f-blue'], ['commit', 'change the page', 'f-blue'], ['useLayoutEffect', 'measure here', 'f-green'], ['paint', 'now it is visible', 'f-yellow'], ['useEffect', 'too late', 'f-red']].map(([a, b, c], i) => `${B(100, 6 + i * 57, 160, 40, c, a, b)}${i < 4 ? A('M180 ' + (46 + i * 57) + ' V' + (61 + i * 57)) : ''}`).join('')}${T(48, 90, 'invisible', 'd-dim d-small d-mid')}${T(314, 210, 'the user', 'd-dim d-small d-mid')}${T(314, 226, 'sees it', 'd-dim d-small d-mid')}<path class="d-line d-dash" fill="none" d="M8 168 H92"/><path class="d-line d-dash" fill="none" d="M268 168 H352"/>`
      }
    ],
    steppers: [
      {
        id: 'flicker', viewBox: '0 0 360 180', title: 'What the user sees with useEffect',
        desc: 'First the tooltip appears at the top left, then the effect measures, then it jumps above the button.',
        svg: frames([
          ['The user hovers. React renders the tooltip, position still 0, 0.', `${B(8, 8, 344, 164, 'f-grey', '')}${B(150, 110, 90, 40, 'f-blue', 'button')}`],
          ['The browser paints. The tooltip is at the top left. The user sees it!', `${B(8, 8, 344, 164, 'f-grey', '')}${B(150, 110, 90, 40, 'f-blue', 'button')}${B(12, 12, 80, 30, 'f-red', 'Hint')}`],
          ['Only now does useEffect run. It measures and sets the right position.', `${B(8, 8, 344, 164, 'f-grey', '')}${B(150, 110, 90, 40, 'f-blue', 'button')}${B(12, 12, 80, 30, 'f-red', 'Hint')}${A('M92 34 L152 78')}`],
          ['Second render, second painting: it jumps above the button.', `${B(8, 8, 344, 164, 'f-grey', '')}${B(150, 110, 90, 40, 'f-blue', 'button')}${B(155, 70, 80, 30, 'f-green', 'Hint')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Slow motion',
        intro: 'We stretch the gap between the two pictures to half a second.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sm-c"> useLayoutEffect</label><button type="button" class="sm-b">Show the hint</button></div><div class="demo-stage sm-s"><span class="sm-t" hidden>Hint</span><span class="sm-x">button</span></div><p class="demo-readout sm-r" aria-live="polite"></p>`,
        css: `[data-demo] .sm-s { position: relative; height: 110px; } [data-demo] .sm-t { position: absolute; left: 6px; top: 6px; padding: 2px 10px; border: 1px solid var(--accent); border-radius: 6px; background: var(--card); } [data-demo] .sm-x { position: absolute; left: 50%; top: 64px; translate: -50%; padding: 4px 14px; border: 1px solid var(--line); border-radius: 6px; } [data-demo] .sm-t.ok { left: 50%; top: 28px; translate: -50%; }`,
        js(root, G) {
          const $ = s => root.querySelector(s), tip = $('.sm-t'); let t;
          $('.sm-b').addEventListener('click', () => { clearTimeout(t); tip.classList.remove('ok'); if ($('.sm-c').checked) { tip.classList.add('ok'); tip.hidden = false; G.put($('.sm-r'), 'It appears at once in the right place.'); } else { tip.hidden = false; G.put($('.sm-r'), 'First picture: top left.'); t = setTimeout(() => { tip.classList.add('ok'); G.put($('.sm-r'), 'Second picture: now it is right. You saw the jump.'); }, 500); } });
          G.put($('.sm-r'), 'Press once with and once without the tick.');
          return () => clearTimeout(t);
        },
        read: 'In reality it takes only a few milliseconds, but the eye notices it.'
      },
      {
        title: 'Which hook?',
        intro: 'Would the user see something wrong if it ran a moment later?',
        markup: `<div class="demo-stage"><b class="wh-q"></b></div><div class="demo-controls"><button type="button" data-a="layout">useLayoutEffect</button><button type="button" data-a="effect">useEffect</button><button type="button" class="wh-n">Next</button></div><p class="demo-readout wh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Load the reviews of a product', 'effect', 'The page may appear at once. The data comes later anyway.'], ['Measure a menu, and open it upwards if there is no room', 'layout', 'Otherwise it would jump.'], ['Send "page viewed" to the statistics', 'effect', 'The user sees nothing of it.'], ['Scroll a chat to the last message when it opens', 'layout', 'Otherwise you see the beginning for a moment.'], ['Listen for the resize event', 'effect', 'Nothing visible depends on this moment.']]; let at = 0;
          function draw() { G.put($('.wh-q'), Q[at][0]); G.put($('.wh-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wh-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.wh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Nearly everything is useEffect. The exceptions have to do with sizes and positions.'
      }
    ],
    prereqs: [['useeffect-deps-cleanup', 'what an effect is'], ['usestate-vs-useref', 'reaching an element with a ref'], ['critical-rendering-path', 'layout and paint']],
    related: ['useeffect-deps-cleanup', 'tooltip', 'reflow-repaint-composite', 'usestate-vs-useref', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      'Make the label work with focus and Escape, and never hide information in it that people need before paying.',
      'Decide what happens on scroll and resize: close the label, or let a library or CSS keep it in place.',
      'Prefer Floating UI, Radix or anchor positioning in production, and keep your own code to a thin wrapper.',
      'Treat layout effects in shared components as a cost, and measure in the parent instead of in each child.'
    ],
    sources: [
      ['React Docs: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['React Docs: useEffect, caveats', 'https://react.dev/reference/react/useEffect#caveats'],
      ['MDN: CSS anchor positioning', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning'],
      ['Web Platform Status: anchor positioning', 'https://webstatus.dev/features/anchor-positioning'],
      ['WCAG 2.2: Content on Hover or Focus', 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html'],
      ['MDN: ResizeObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver']
    ],
    portal: {
      good: ['The order is render, commit, `useLayoutEffect`, paint, `useEffect`. Measure and move in front of the paint, and the wrong position is never seen.', 'Keep `useEffect` as the default, since layout effects delay the paint. On the server neither runs, so the first HTML must be right on its own.'],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'rendering'], src: "useLayoutEffect(() => {\n  const b = buttonRef.current.getBoundingClientRect();\n  const t = tipRef.current.getBoundingClientRect();\n  setPosition(place(b, t)); // second render, still before the paint\n}, [open, text]);" }
    }
  });
})();
