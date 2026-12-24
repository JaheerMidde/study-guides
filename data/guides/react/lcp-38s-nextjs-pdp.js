(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const PART = [['server', 'f-yellow'], ['finding', 'f-red'], ['loading', 'f-blue'], ['showing', 'f-purple']];
  // One stepper frame: the four parts as one bar. 3,800 ms are 646 units wide.
  const fr = (v, note, k = 'd-dim', hot = -1) => {
    const sum = v.reduce((a, b) => a + b, 0); let x = 36;
    const bar = v.map((ms, i) => { const w = ms * 0.17, r = `<rect class="${PART[i][1]}" x="${x}" y="50" width="${w}" height="56"/>`; x += w; return r; }).join('');
    return `${T(36, 34, sum.toLocaleString('en-GB') + ' ms until the photo is visible', (sum <= 2500 ? 'd-good' : 'd-bad') + ' d-bold')}${bar}${L('M461 40 V116', ' d-dash')}${T(467, 124, 'limit: 2,500', S)}
      ${PART.map(([n, c], i) => `<rect class="${c}" x="${36 + i * 166}" y="140" width="16" height="16"/>${T(60 + i * 166, 153, n + ' ' + v[i].toLocaleString('en-GB'), i === hot ? 'd-bold d-warn' : S)}`).join('')}${T(360, 190, note, k + ' d-mid')}`;
  };

  registerGuide('lcp-38s-nextjs-pdp', {
    schema: 2,
    id: 'lcp-38s-nextjs-pdp', track: 'react', order: 26, level: 'Hard',
    title: 'Break down and fix a 3.8 s LCP on a Next.js App Router product page',
    concepts: ['react', 'nextjs', 'lcp', 'performance'],
    verified: '2026-12-24',
    goal: 'A shop sells kites. On its product page the large photo appears after 3.8 seconds. The team has compressed the photo to half its size and gained almost nothing. By the end of this guide you will be able to divide the 3.8 seconds into four parts that fit together without a gap, see why a saving in one part often reappears in another, and repair the page in the right order: the server, the finding of the photo, its size, and the showing.',
    question: ['Break down and fix a 3.8 s LCP on a Next.js App Router product page.'],
    ask: [
      'LCP on a Next.js App Router product page is **3.8 s**. Break it down into the **four sub-parts**.',
      'Why can the **load delay** or the **render delay** cost more than the size of the image file?',
      'How do you remove **server waterfalls** from a `page.tsx`?',
      'Give me the checklist that brings the product photo **below 2.5 s**.'
    ],
    plain: 'The most important picture of a page appears far too late. Where do the seconds go between the click and the picture, and which of them can you save?',
    expects: [
      'That you check first **which element** is measured at all.',
      'That you divide the time into **four parts** before you touch the picture.',
      'That you notice that saved time can **move** into the next part.',
      'That you load independent data **at the same time** and let slow, unimportant data come later.',
      'That you know the picture settings of the **present** Next.js version.'
    ],
    words: [
      ['LCP', 'Largest Contentful Paint. The time until the largest picture or text in the visible part has appeared.'],
      ['Time to first byte (TTFB)', 'The time from the click until the first piece of the HTML arrives.'],
      ['Load delay', 'The time from the first byte until the browser begins to load the picture.'],
      ['Load duration', 'The time that the download of the picture takes.'],
      ['Render delay', 'The time from the finished download until the picture is visible.'],
      ['Preload scanner', 'A part of the browser that reads ahead in the HTML and starts downloads early.'],
      ['Waterfall', 'Several requests one after another, although they do not need each other.'],
      ['Streaming', 'The server sends the finished part of the page at once and the rest later.'],
      ['Suspense', 'A border in React around a part that may come later.'],
      ['Client component', 'A component whose JavaScript also runs in the browser.'],
      ['Hydration', 'React takes over the HTML from the server and makes it interactive.'],
      ['`sizes`', 'The statement of how wide a picture will be in the layout.'],
      ['`fetchPriority`', 'A hint about how urgent a download is.'],
      ['75th percentile', 'Three quarters of the visits are as good as this value or better.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what LCP measures and what counts as good'], ['gssp-to-app-router', 'how a page in the App Router gets its data']],
    analogy: {
      title: 'the parcel that takes four days',
      paras: [
        'You order a kite, and it arrives after four days. "The van is too slow", says the dealer and buys a faster one. The next parcel arrives after four days. Then somebody writes down the times. Day one: the order lies in the office. Day two: it waits in the warehouse, because nobody there has been told. Day three, a few hours: the drive. And then the parcel lies at your neighbour\'s until the evening, because it is only handed out when all the parcels of the street are there.',
        'The van was the only part that everybody could see, and the smallest. It also explains something odd: a van that arrives earlier only makes the parcel lie at the neighbour\'s **longer**. With the photo on the page it is the same. The four stations are office, warehouse, drive, and handing over. You need the times of all four before you buy anything.'
      ]
    },
    figures: [
      {
        id: 'four', viewBox: '0 0 720 216', title: 'Four parts without a gap',
        desc: 'A time line of 3,800 milliseconds. The server needs 1,100, called time to first byte. Finding the photo takes 1,300, the load delay. Loading takes 500, the load duration. Showing takes 900, the render delay. Below is the share that is considered healthy: about 40, less than 10, about 40, and less than 10 per cent.',
        caption: 'The download is only **13 per cent**. More than half of the time is pure waiting, in the second and the fourth part.',
        svg: `${T(36, 24, 'click', 'd-dim')}${T(682, 24, 'photo visible', 'd-dim d-end')}${[['server', '1,100', 187, 'f-yellow'], ['finding', '1,300', 221, 'f-red'], ['loading', '500', 85, 'f-blue'], ['showing', '900', 153, 'f-purple']].reduce((o, [n, v, w, c]) => { o.s += B(o.x, 36, w, 66, c, [n, 'd-bold'], [v + ' ms', S]); o.x += w; return o; }, { s: '', x: 36 }).s}
          ${[['TTFB', 129], ['load delay', 333], ['duration', 486], ['render delay', 605]].map(([n, x]) => T(x, 126, n, 'd-mono d-small d-mid')).join('')}${L('M36 142 H682')}${T(36, 166, 'healthy:', 'd-dim')}${[['about 40%', 150], ['below 10%', 333], ['about 40%', 486], ['below 10%', 605]].map(([n, x]) => T(x, 166, n, 'd-good d-small d-mid')).join('')}${T(36, 196, 'here:', 'd-dim')}${[['29%', 150, 'd-good'], ['34%', 333, 'd-bad'], ['13%', 486, 'd-good'], ['24%', 605, 'd-bad']].map(([n, x, k]) => T(x, 196, n, k + ' d-bold d-mid')).join('')}`
      },
      {
        id: 'server', viewBox: '0 0 720 262', title: 'Three questions, one after another or together',
        desc: 'Above: the server asks for the kite in 250 milliseconds, then for the price in 200, then for the reviews in 500, and only then does it send the HTML, after 1,100 milliseconds. Below: kite and price are asked for at the same time, the HTML leaves after 400 milliseconds, and the reviews follow in the same response later.',
        caption: 'The reviews are far down on the page. Nobody should wait for them **before** seeing the photo.',
        svg: `${T(12, 26, 'one after another', 'd-bold')}${B(12, 40, 78, 40, 'f-grey', ['start', 'd-small'])}${B(92, 40, 128, 40, 'f-yellow', ['kite 250', 'd-small'])}${B(222, 40, 102, 40, 'f-yellow', ['price 200', 'd-small'])}${B(326, 40, 254, 40, 'f-red', ['reviews 500', 'd-small'])}${L('M584 32 V96', ' d-dash')}${T(592, 64, 'HTML: 1,100 ms', 'd-bad d-small')}
          ${L('M12 112 H708')}${T(12, 140, 'together, reviews later', 'd-bold')}${B(12, 154, 78, 40, 'f-grey', ['start', 'd-small'])}${B(92, 154, 128, 30, 'f-green', ['kite 250', 'd-small'])}${B(92, 188, 102, 30, 'f-green', ['price 200', 'd-small'])}${B(92, 222, 254, 30, 'f-blue', ['reviews 500', 'd-small'])}${L('M224 146 V218', ' d-dash')}${T(232, 174, 'HTML with the photo: 400 ms', 'd-good d-small')}${A('M348 237 H400')}${T(408, 242, 'arrive in the same response, further down', S)}`
      },
      {
        id: 'find', viewBox: '0 0 720 250', title: 'When does the browser learn of the photo?',
        desc: 'Above: the photo is inserted by JavaScript. The browser loads the HTML, then the JavaScript, runs it, and only then finds the address of the photo, 1,300 milliseconds after the first byte. Below: the img element with the address is in the first HTML. The preload scanner finds it at once and loads it at the same time as the JavaScript.',
        caption: 'The address must be in the **first HTML**. Then the photo does not wait for any script.',
        svg: `${T(12, 26, 'the photo comes from a script', 'd-bold')}${B(12, 40, 70, 44, 'f-grey', ['HTML', 'd-small'])}${A('M82 62 H102')}${B(110, 40, 170, 44, 'f-yellow', ['load JavaScript', 'd-small'])}${A('M280 62 H300')}${B(308, 40, 120, 44, 'f-yellow', ['run it', 'd-small'])}${A('M428 62 H448', '-bad')}${B(456, 40, 110, 44, 'f-blue', ['photo', 'd-small'])}${T(248, 108, '1,300 ms: nobody has asked for the photo yet', 'd-bad d-small d-mid')}
          ${L('M12 126 H708')}${T(12, 154, 'the photo is in the HTML', 'd-bold')}${B(12, 168, 70, 44, 'f-grey', ['HTML', 'd-small'])}${A('M82 180 H102', '-good')}${B(110, 164, 110, 30, 'f-green', ['photo', 'd-small'])}${A('M82 202 L102 212')}${B(110, 202, 170, 30, 'f-grey', ['load JavaScript', 'd-small'])}${B(290, 202, 120, 30, 'f-grey', ['run it', 'd-small'])}${T(236, 184, 'found after 50 ms', 'd-good d-small')}`
      },
      {
        id: 'moves', viewBox: '0 0 720 224', title: 'Why the smaller photo brought nothing',
        desc: 'Two bars. The photo may only be shown when the script has finished. Before: loading takes 500 milliseconds and then 400 of waiting for the script. After: loading takes 250 and then 650 of waiting. Both end at the same point.',
        caption: 'As long as something **else** holds up the photo, a faster download only means a longer wait.',
        svg: `${T(12, 26, 'photo 500 ms', 'd-dim')}${B(120, 40, 200, 40, 'f-blue', ['loading 500', 'd-small'])}${B(320, 40, 160, 40, 'f-purple', ['waiting 400', 'd-small'])}${T(12, 114, 'photo 250 ms', 'd-dim')}${B(120, 128, 100, 40, 'f-blue', ['loading 250', 'd-small'])}${B(220, 128, 260, 40, 'f-purple', ['waiting 650', 'd-small'])}
          ${L('M484 20 V186', ' d-dash')}${T(496, 60, 'the script has finished:', 'd-warn')}${T(496, 80, 'only now is the photo shown', S)}${T(496, 152, 'the same moment', 'd-bad')}${T(360, 212, 'saved: 250 ms of loading. Gained: 0', 'd-bold d-mid')}`
      },
      {
        id: 'width', viewBox: '0 0 720 238', title: 'Without sizes, the browser guesses wrongly',
        desc: 'A window 1440 pixels wide. The photo takes half of it, 720 pixels. Without sizes the browser assumes the full width of 1440 and takes the next larger file, 1920 pixels. With sizes of 50vw it calculates 720 and takes 750. The larger file has about six and a half times as many pixels.',
        caption: 'The browser chooses the file **before** it knows the layout. `sizes` is the only thing that tells it.',
        svg: `<rect class="f-none" x="14" y="20" width="270" height="176" rx="8"/>${B(22, 30, 124, 156, 'f-blue', 'photo', ['720 px', S])}${B(154, 30, 122, 40, 'f-grey', ['Kite "Heron"', 'd-small'])}${B(154, 76, 122, 26, 'f-grey', ['€89', 'd-small'])}${B(154, 108, 122, 30, 'f-green', ['into the basket', 'd-small'])}${T(149, 220, 'window: 1440 px', 'd-dim d-mid')}
          ${B(316, 26, 170, 70, 'f-red', ['no sizes', 'd-bold'], ['"probably 1440"', S])}${A('M486 61 H530', '-bad')}${B(538, 26, 168, 70, 'f-red', ['1920.webp', M], ['2.8 million pixels', S])}${B(316, 122, 170, 70, 'f-green', ['sizes="50vw"', M], ['1440 ÷ 2 = 720', S])}${A('M486 157 H530', '-good')}${B(538, 122, 168, 70, 'f-green', ['750.webp', M], ['0.4 million pixels', S])}`
      }
    ],
    steppers: [{
      id: 'fix', viewBox: '0 0 720 206', title: 'From 3.8 seconds to 0.8',
      desc: 'Seven frames, each with a bar of four parts and a limit at 2,500 milliseconds. Start: 1,100, 1,300, 500, 900, together 3,800. A smaller photo: 3,550. The server asks at the same time: 2,850. The photo is in the HTML, but still waits for the script: 2,600, and the time has moved into showing. It no longer waits: 800. The last frame reminds of the field data.',
      svg: `<g class="step-frame" data-caption="Step 1: the page as it is, measured on a middle-class phone. The server is slow, the photo is found late, it loads quickly, and then it waits again.">${fr([1100, 1300, 500, 900], 'two of the four parts are pure waiting', 'd-bad', 1)}</g>
        <g class="step-frame" data-caption="Step 2: the first idea of the team. A better format and half the file size. The download is twice as fast, and the whole has become 250 milliseconds better. That is 7 per cent.">${fr([1100, 1300, 250, 900], 'much work on the smallest part', 'd-warn', 2)}</g>
        <g class="step-frame" data-caption="Step 3: the server asks for the kite and the price at the same time and sends the reviews later. The HTML arrives 700 milliseconds earlier, and everything after it moves forward too.">${fr([400, 1300, 250, 900], 'an earlier start helps everything', 'd-good', 0)}</g>
        <g class="step-frame" data-caption="Step 4: the photo is now in the first HTML and is found at once. But look at the last part. The gallery still shows the photos only when its script has run and all five are loaded. The time has moved.">${fr([400, 50, 250, 1900], 'saved 1,250, gained only 250', 'd-warn', 3)}</g>
        <g class="step-frame" data-caption="Step 5: the gallery no longer holds back the first photo. It is plain HTML, and the script only adds the turning of the pages. Now the photo appears as soon as it has been loaded.">${fr([400, 50, 250, 100], 'the last lock is open', 'd-good', 3)}</g>
        <g class="step-frame" data-caption="Step 6: look at the shares once more. Half of the time is now the server, and a third is the download. Both are real work. The two parts that are only waiting are small. This is what a healthy page looks like.">${fr([400, 50, 250, 100], '50% server, 6% finding, 31% loading, 13% showing', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: this is one phone with one connection. In the field the value will be higher, because some visitors have slow networks and old devices. The goal is 2.5 seconds or less for three quarters of the visits.">${fr([400, 50, 250, 100], 'now compare with the field data', 'd-dim')}</g>`
    }],
    bigPicture: [
      'Everybody thinks of the picture file when they hear "the picture comes late". But the file is one of four stations, and often the shortest.',
      { figure: 'four' },
      'The four parts follow each other **without a gap** and add up to exactly the LCP. That is their strength: no millisecond can hide. And it is a trap, because time that you save in one part can turn up again in the next. Only the sum counts.'
    ],
    stepsIntro: ['The page is `kites.example/kite/heron`, built with the App Router. The large photo stands on the left, name and price on the right, and the reviews are far below. The times are those of this example.'],
    steps: [
      {
        title: 'check what is being measured',
        body: [
          'The LCP element is the largest picture or the largest block of text that is visible while the page loads. You expect the photo. But it can also be a cookie banner with a long text, a heading, or the background of the header.',
          'The field data of `web-vitals` tell you the element and the address of the picture, separately for phones and computers. In the lab, the Performance panel marks it. Only when you are sure that it is the photo does the rest of this guide apply.',
          'If it is a text, the two middle parts are zero. Then only the server and the showing are left, and the topic is fonts and CSS.'
        ]
      },
      {
        title: 'divide the time into four parts',
        body: [
          'Write down the four numbers. In our case: 1,100 for the server, 1,300 until the photo is found, 500 for loading, and 900 until it is shown.',
          'On a healthy page, server and loading take about 40 per cent each, and the two waiting parts less than 10 each. This is a rule of thumb from web.dev and not a law. If your LCP is below 2.5 seconds, the shares do not matter.',
          'Now the team understands why the smaller photo brought so little. The download was 13 per cent of the time. Even a photo that weighs nothing would have saved half a second at most.'
        ]
      },
      {
        title: 'begin at the front: the server',
        body: [
          'Nothing can happen before the first byte. So every millisecond saved here moves everything else forward.',
          { figure: 'server' },
          'Three `await`s in a row are three requests in a row. The kite and the price do not need each other, so ask for them **at the same time** with `Promise.all`. The reviews are not needed for the upper part at all. Put them into a component of their own inside `<Suspense>`, and the server sends the page without them and adds them later.',
          'Things that rarely change, such as name, description and photo, can also be cached. Only price and stock have to be fresh. And look at redirects: a link to an old address costs a whole extra trip before anything begins.'
        ]
      },
      {
        title: 'let the browser find the photo',
        body: [
          'While the browser is still waiting for scripts, its preload scanner already reads ahead in the HTML. If it finds an `<img>` with an address, it starts the download at once.',
          { figure: 'find' },
          'Our gallery was a client component that asked for the list of photos in an effect. So the address existed only after the JavaScript had been loaded and had run. If the server passes the address on, the first HTML contains it.',
          'Then comes the picture component. `next/image` loads **lazily** by default, which is wrong for this one photo. For it set `loading="eager"` and `fetchPriority="high"`. Since Next.js 16 there is also `preload`, which writes a hint into the head of the page. The old `priority` is deprecated.'
        ]
      },
      {
        title: 'stop holding the finished photo back',
        body: [
          { stepper: 'fix' },
          'The photo has been loaded and still nobody sees it. In our case the gallery waited until all five photos were there, so that it "looks calm".',
          { figure: 'moves' },
          'Other typical reasons: a gentle fade-in that a script starts, a test tool that hides the page until it has decided, a large CSS file in the head, or a long task that keeps the main thread busy at just that moment.',
          'The rule is simple: the first photo is **plain HTML and CSS**. Scripts may add something to it, but must not be needed for showing it.'
        ]
      },
      {
        title: 'only now: the file itself',
        body: [
          'Now loading is a third of the time, and work on it pays off. First the size in pixels, then the format.',
          { figure: 'width' },
          '`next/image` creates files in several widths and writes them all into the HTML. But the browser chooses before it knows the layout. With `sizes="(max-width: 768px) 100vw, 50vw"` you tell it: full width on phones, otherwise half.',
          'WebP is the default format. AVIF is often smaller, but takes longer to create, which the first visitor feels. Switch it on in the settings and look at whether the total gets better.'
        ]
      },
      {
        title: 'check, and protect the result',
        body: [
          { table: { title: 'The large part tells you where to look', head: ['Part', 'Typical reasons', 'Repair'], rows: [['Server', 'Requests in a row, no cache, redirects', '`Promise.all`, `Suspense`, cache'], ['Finding', 'Photo from a script, `loading="lazy"`, CSS background', 'Address in the first HTML, `eager`, `fetchPriority`'], ['Loading', 'File too large, no `sizes`, competing downloads', '`sizes`, format, fewer urgent files'], ['Showing', 'Waiting for a script, fade-in, large CSS, long tasks', 'Plain HTML, less JavaScript']], note: 'Good is an LCP of 2.5 s or less for 75 per cent of the visits. More than 4 s is poor.' } },
          'Measure the page again under the same conditions, and write all four numbers into the pull request, not only the sum.',
          'In the field, record the four parts as well. If the value gets worse in half a year, you will see at once which station it is.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The checklist, in this order' },
      { ordered: ['Is the photo really the LCP element, on phones and on computers?', 'Write down the four parts and mark the largest.', 'Server: ask at the same time, and send slow, unimportant parts later.', 'Finding: the address is in the first HTML, not lazy, and with high priority.', 'Showing: no script, no fade-in, and no waiting for other photos.', 'Loading: the right `sizes`, then the format.', 'Measure the sum again, because time likes to move.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what streaming does to the numbers, why "important" is a limited good, how fast pages can be prepared before the click, and how a team keeps the value.',
    staffPoints: [
      { title: 'Streaming can make one number better and the page no faster', body: [
        'With a `loading.tsx` the server sends a skeleton at once. The time to first byte is excellent. But the photo comes only with the second part, when the data is there. The time has moved from "server" to "finding", and the LCP is the same.',
        { callout: { kind: 'staff', paras: ['So the question is not "do we stream?" but "**what** do we wait for?". What belongs to the first view, such as photo, name and price, should be fast and stand outside of `Suspense`. Everything else goes inside. If somebody shows me only a better TTFB, I ask for the LCP.'] } }
      ] },
      { title: 'Priority works only as long as it is rare', body: [
        'The connection of a phone is a narrow pipe. If ten pictures are marked as urgent, none is. Mark **one**. The small photos below the large one and the logo do not need it.',
        { callout: { kind: 'warn', paras: ['Do not write a preload link of your own for a picture of `next/image`. If the address differs even slightly, the browser loads the photo twice. Next.js also advises against `preload` when the largest element depends on the size of the screen. Then use `eager` with high priority.'] } }
      ] },
      { title: 'The fastest page has already been loaded', body: [
        'Most visitors come to a product from the list. `next/link` can load parts of the next page while the link is visible. Browsers based on Chromium can even prepare a whole page in the background with speculation rules.',
        'The price is requests for pages that nobody opens. For a list of 48 kites I would not do this for all, but only when the mouse rests on one or a finger touches it. And going back should be immediate, by keeping the page suitable for the back/forward cache.'
      ] },
      { title: 'Give each part an owner', body: [
        'The four parts belong to different people: the server to the backend team, the photo to the editors, the scripts to marketing. An LCP that belongs to "all" belongs to nobody.',
        'I would set a budget per part, for example 600, 100, 600 and 200 ms at the 75th percentile, and send an alarm to whoever exceeds theirs. Such budgets are our own decision, and they add up to a goal with some room.'
      ] }
    ],
    walks: [
      { label: 'app/kite/[id]/page.jsx: before, four locks one behind the other', lang: 'jsx',
        code: `// app/kite/[id]/page.jsx: before, 3.8 seconds
export default async function KitePage({ params }) {
  const { id } = await params;
  const kite = await getKite(id);
  const price = await getPrice(id);
  const reviews = await getReviews(id);

  return (
    <main className="product">
      <Gallery kiteId={id} />
      <Details kite={kite} price={price} />
      <Reviews reviews={reviews} />
    </main>
  );
}

// Gallery.jsx
'use client';
export function Gallery({ kiteId }) {
  const [photos, setPhotos] = useState([]);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    fetch('/api/photos/' + kiteId).then(r => r.json()).then(setPhotos);
  }, [kiteId]);

  const ready = photos.length > 0 && loaded === photos.length;
  return (
    <div className={ready ? 'gallery' : 'gallery is-hidden'}>
      {photos.map(p => (
        <img key={p} src={p} alt="" onLoad={() => setLoaded(n => n + 1)} />
      ))}
    </div>
  );
}`,
        notes: [
          'Three `await`s one below the other: 950 ms, although nobody needs the reviews now.',
          'The gallery begins its own request only in an effect. In the first HTML there is not one address of a photo.',
          '`ready` waits for **all** the photos. The first one is long finished and is not shown.',
          'The `<img>` elements have no `sizes`, no width and no height. All of them come in the full size of the camera.'
        ] },
      { label: 'app/kite/[id]/page.jsx: after, the photo first', lang: 'jsx',
        code: `// app/kite/[id]/page.jsx: after, the upper part does not wait for the lower
import Image from 'next/image';
import { Suspense } from 'react';

export default async function KitePage({ params }) {
  const { id } = await params;
  const [kite, price] = await Promise.all([getKite(id), getPrice(id)]);

  return (
    <main className="product">
      <Gallery photos={kite.photos}>
        <Image
          src={kite.photos[0].url}
          alt={kite.photos[0].text}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          loading="eager"
          fetchPriority="high"
        />
      </Gallery>
      <Details kite={kite} price={price} />
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews kiteId={id} />
      </Suspense>
    </main>
  );
}`,
        notes: [
          '`Promise.all` starts both requests at once. The page waits only for the slower one, 250 ms.',
          '`Reviews` is a server component that fetches its data itself. The rest of the page is sent before it has finished.',
          'The first photo is created on the server and passed to the gallery as `children`. So it is in the first HTML, although the gallery is a client component.',
          'The two last properties say: do not wait until it comes into view, and take it before the other pictures.'
        ] },
      { label: 'Gallery.jsx: the script adds, it does not hold back', lang: 'jsx',
        code: `// Gallery.jsx: the first photo works without this script
'use client';
import Image from 'next/image';
import { useState } from 'react';

export function Gallery({ photos, children }) {
  const [current, setCurrent] = useState(0);
  const photo = photos[current];

  return (
    <div>
      <div className="stage">
        {current === 0
          ? children
          : <Image key={photo.url} src={photo.url} alt={photo.text} fill
              sizes="(max-width: 768px) 100vw, 50vw" />}
      </div>
      <div className="thumbs">
        {photos.map((p, i) => (
          <button key={p.url} aria-current={i === current} onClick={() => setCurrent(i)}>
            <Image src={p.url} alt={'Photo ' + (i + 1)} width={64} height={64} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* product.css
   .stage { position: relative; aspect-ratio: 1; } */`,
        notes: [
          'There is no state such as `loaded` any more. Each photo appears when it is ready.',
          'The other large photos are requested only after a click. At the start they would compete with the first one.',
          '`.stage` has a fixed proportion. `fill` needs a parent with a height, and nothing jumps when the photo arrives.',
          'The small photos have a fixed `width`, so `next/image` offers small files for them.'
        ] },
      { label: 'report-lcp.js: the four parts from real visitors', lang: 'js',
        code: `// report-lcp.js: sends the LCP with its four parts
import { onLCP } from 'web-vitals/attribution';

onLCP(({ value, attribution: a }) => {
  const ms = Math.round;
  navigator.sendBeacon('/metrics', JSON.stringify({
    page: location.pathname.replace(/\\/kite\\/.*/, '/kite/[id]'),
    lcp: ms(value),
    element: a.target,
    server: ms(a.timeToFirstByte),
    finding: ms(a.resourceLoadDelay),
    loading: ms(a.resourceLoadDuration),
    showing: ms(a.elementRenderDelay)
  }));
});`,
        notes: [
          'The four values always add up to `value`. If your chart shows something else, percentiles have been added. The 75th percentiles of the parts do not add up to that of the sum.',
          'The address is reduced to its pattern. Otherwise you get thousands of pages with ten visits each.',
          '`element` shows you at once when a banner has suddenly become the largest element.',
          'For a text, `resourceLoadDelay` and `resourceLoadDuration` are 0.'
        ] }
    ],
    demos: [
      {
        title: 'Where does the saved time go?',
        intro: 'Tick the repairs one at a time and watch all four parts. The model uses the numbers from this guide: the script has finished 1,300 ms after the first byte.',
        markup: `<div class="demo-controls"><label><span>Photo half as large</span><input type="checkbox" class="lp-size"></label><label><span>Server asks at the same time</span><input type="checkbox" class="lp-server"></label><label><span>Photo in the first HTML</span><input type="checkbox" class="lp-html"></label><label><span>Gallery does not hold it back</span><input type="checkbox" class="lp-show"></label></div>
          <div class="demo-stage"><div class="lp-bar" aria-hidden="true"></div><table><thead><tr><th scope="col">Part</th><th scope="col">Now</th><th scope="col">Change to the step before</th></tr></thead><tbody class="lp-rows"></tbody></table></div><p class="demo-readout lp-read" aria-live="polite"></p>`,
        css: '.lp-bar{display:flex;height:34px;margin-bottom:12px;border-radius:6px;overflow:hidden;background:var(--line)}.lp-bar i{display:block}.lp-bar .p0{background:#eab308}.lp-bar .p1{background:#ef4444}.lp-bar .p2{background:#3b82f6}.lp-bar .p3{background:#a855f7}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked, n = v => v.toLocaleString('en-GB'); let before = null;
          function draw() {
            const server = on('.lp-server') ? 400 : 1100, script = server + 1300, found = on('.lp-html') ? server + 50 : script, loading = on('.lp-size') ? 250 : 500, done = found + loading;
            const shown = on('.lp-show') ? done + 100 : Math.max(done, script) + 900;
            const v = [server, found - server, loading, shown - done], sum = shown;
            G.put($('.lp-bar'), v.map((ms, i) => { const b = G.el('i', { class: 'p' + i }); b.style.width = ms / 38 + '%'; return b; }));
            G.put($('.lp-rows'), ['Server', 'Finding', 'Loading', 'Showing'].map((name, i) => { const d = before ? v[i] - before[i] : 0; return G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', {}, n(v[i]) + ' ms'), G.el('td', {}, d ? (d > 0 ? '+' : '−') + n(Math.abs(d)) : 'none')); }));
            const old = before ? before.reduce((a, b) => a + b, 0) : sum, moved = before && v.some((x, i) => x > before[i]) && v.some((x, i) => x < before[i]);
            G.put($('.lp-read'), 'LCP: ' + n(sum) + ' ms, ' + (sum <= 2500 ? 'good' : sum <= 4000 ? 'needs improvement' : 'poor') + (old !== sum ? ' (' + (sum < old ? '−' : '+') + n(Math.abs(sum - old)) + ')' : '') + '. ' + (moved ? 'Part of the time has only moved.' : ''));
            before = v;
          }
          ['.lp-size', '.lp-server', '.lp-html', '.lp-show'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Tick only "Photo in the first HTML". Finding falls by 1,250, and showing rises by 750. Then tick "Gallery does not hold it back", and the whole saving arrives.'
      },
      {
        title: 'Which file does the browser choose?',
        intro: 'Set the window, the pixel ratio and the layout. The widths are the standard list of Next.js.',
        markup: `<div class="demo-controls"><label>Window <select class="lz-win"><option value="390">phone, 390 px</option><option value="1440" selected>computer, 1440 px</option><option value="1920">large screen, 1920 px</option></select></label><label>Pixel ratio <select class="lz-dpr"><option>1</option><option>2</option><option>3</option></select></label><label>sizes <select class="lz-sizes"><option value="none">not given</option><option value="right">(max-width: 768px) 100vw, 50vw</option></select></label></div>
          <div class="demo-stage"><ul class="lz-list"></ul></div><p class="demo-readout lz-read" aria-live="polite"></p>`,
        css: '.lz-list{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}.lz-list li{margin:0;padding:6px 12px;border:1px solid var(--line);border-radius:8px}.lz-list .is-hit{background:var(--accent);color:var(--bg);font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s), W = [640, 750, 828, 1080, 1200, 1920, 2048, 3840], n = v => v.toLocaleString('en-GB'), pick = px => W.find(w => w >= px) || W[W.length - 1];
          function draw() {
            const win = Number($('.lz-win').value), dpr = Number($('.lz-dpr').value), shown = win <= 768 ? win : win / 2, told = $('.lz-sizes').value === 'none' ? win : shown;
            const hit = pick(told * dpr), best = pick(shown * dpr), times = (hit * hit) / (best * best);
            G.put($('.lz-list'), W.map(w => G.el('li', { class: w === hit ? 'is-hit' : null }, w + (w === hit ? ' ✓' : ''))));
            G.put($('.lz-read'), 'The photo is shown ' + n(shown) + ' px wide and needs ' + n(shown * dpr) + ' real pixels. The browser assumes ' + n(told) + ' px and loads ' + hit + '. ' + (times > 1 ? 'That is ' + times.toFixed(1) + ' times as many pixels as necessary.' : 'That fits.'));
          }
          ['.lz-win', '.lz-dpr', '.lz-sizes'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'On the phone, a missing sizes does no harm, because the photo is as wide as the window. That is why the mistake is often not noticed: it only hits people with computers.'
      }
    ],
    mistakes: [
      { wrong: 'The photo appears late, so the file is too large.', right: 'Divide the time first. In our example the download is 13 per cent, and more than half is waiting.' },
      { wrong: 'I saved 1,250 ms in one part, so the page is 1,250 ms faster.', right: 'Look at the sum. The time can move into the next part, if something else holds the photo back.' },
      { wrong: 'All the pictures in the upper part get high priority.', right: 'Only one. If everything is urgent, they share the connection, and the main photo comes later.' },
      { wrong: '`next/image` does everything right by itself.', right: 'By default it loads lazily, and without `sizes` a `fill` picture is treated as full width. You have to set both for the main photo.' },
      { wrong: 'I use `priority`, as always.', right: 'It has been deprecated since Next.js 16. Use `loading="eager"` with `fetchPriority="high"`, or `preload`.' },
      { wrong: 'With `loading.tsx` the first byte comes after 80 ms, so LCP is solved.', right: 'The skeleton does not count as the photo. If that comes only after the data, the LCP stays as it was.' },
      { wrong: 'My phone shows 0.8 s now, so we can close the ticket.', right: 'Wait for the field data at the 75th percentile, look at all four parts, and set a budget for each.' }
    ],
    say: [
      'First I check which element is measured. If it is the product photo, I divide the 3.8 seconds into four parts: time to first byte, load delay, load duration and render delay. Let me assume 1,100, 1,300, 500 and 900. So the download is only 13 per cent.',
      'I start with the server, because everything else depends on it. Three awaits in a row become one Promise.all for product and price. The reviews move into a server component inside Suspense. That saves 700 milliseconds.',
      'Then the photo has to be found. Its address must be in the first HTML and must not come from a client component. I set loading eager and fetchPriority high for this one picture. After that I make sure that nothing holds it back, such as a fade-in or a gallery that waits for all photos. Otherwise the saving only moves into the render delay.',
      'Only then do I look at the file: sizes, so that the browser does not assume the full width, and then the format. We land at about 0.8 seconds on the test phone. I check the 75th percentile in the field, record the four parts there, and give each one a budget.'
    ],
    follow: [
      ['The price must always be fresh. Does this not make the whole page slow?', 'Only if the page has to wait for a slow price service. I would first ask how slow it is. With 50 ms it can stay in the upper part. If it takes 500 ms, I put the price into its own Suspense with a place of fixed size, and the photo and the name go out at once. The product data themselves can be cached, since they rarely change.'],
      ['How do you find out what causes a long render delay?', 'I record the loading of the page in the Performance panel and look at what happens between the end of the download and the marker for LCP. A long task means JavaScript, often hydration. If nothing at all happens there, something is waiting: a CSS file, a script that makes the photo visible, or a test tool. I then switch off JavaScript. If the photo appears sooner, I know the direction.'],
      ['Would you put the photo in as a CSS background?', 'Not for the main photo. The browser finds it only after the CSS has been loaded and applied, so the load delay grows. In addition there is no alternative text and no `srcset` in the usual form. For a decoration it is fine. If it really has to be a background, I would add a preload hint.'],
      ['Is LCP measured in Safari as well?', 'Since version 26.2, from December 2025, yes. Before that only browsers based on Chromium and Firefox reported it. So a chart can suddenly change when Safari visitors are added, without the page having changed. I would look at the browsers separately. Google\'s public data still come from Chrome only.'],
      ['When would you stop?', 'When three quarters of the visits are safely below 2.5 seconds, with some room for the next feature. Below that, I would look at whether an improvement can be seen in our own numbers, for example the rate of visitors who leave at once. If not, INP or a missing function is probably more important than another 200 ms.']
    ],
    quiz: [
      ['LCP 3,000 ms: server 300, finding 200, loading 2,200, showing 300. Where do you begin?', 'With the file: `sizes`, dimensions, format, and whether other downloads compete with it. In this case the team with the smaller photo would have been right.'],
      ['The LCP element is a heading. What are the load delay and the load duration?', 'Both are 0, because no picture has to be loaded. Look at the server and at the render delay, for example fonts and CSS.'],
      ['You add `loading.tsx`. The TTFB falls from 1,100 to 100, and the LCP stays the same. Why?', 'The photo is in the part that comes after the data. The 1,000 ms have moved into the load delay.'],
      ['Why does the first photo come to the gallery as `children`?', 'It can then be created on the server as part of the page. The client component only decides where it stands, and the HTML already contains the address.'],
      ['A colleague writes a `<link rel="preload">` for `/photos/heron.jpg`, and the page uses `next/image`. What happens?', 'Two downloads. `next/image` uses another address with width and quality. The preload loads the large original for nothing.'],
      ['On a computer the photo is half as wide as the window, and `sizes` is missing. What does it cost?', 'The browser assumes the full width. With 1440 px it loads 1920 instead of 750, about 6.5 times as many pixels.'],
      ['Finding takes 50 ms and showing takes 1,900 ms. The photo is finished early. Name two suspects.', 'A script that has to make it visible, such as a fade-in or a gallery that waits for all photos, or a test tool that hides the page.']
    ],
    takeaways: [
      'Check first which element is the LCP, on phones and on computers.',
      'The time consists of four parts without a gap: server, finding, loading, and showing.',
      'Often the two waiting parts are larger than the download.',
      'Saved time can move into the next part, so always look at the sum.',
      'Ask for independent data at the same time, and let unimportant parts follow in `Suspense`.',
      'The address of the main photo belongs in the first HTML, eager and with high priority.',
      'No script may be needed to make the main photo visible.',
      'Without `sizes` the browser assumes the full width of the window.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'cls-regression-nextjs-catalog', 'use-client-bundle-bloat', 'instant-back-forward', 'lighthouse-ci-pipeline'],
    staff: [
      'Do not accept a better TTFB as proof: with streaming, time moves from the server to the finding.',
      'Give high priority to exactly one picture, and never preload an address that `next/image` does not use.',
      'Prepare the next page before the click, but only on a clear sign of interest.',
      'Set a budget for each of the four parts, with an owner who gets the alarm.'
    ],
    sources: [
      ['web.dev: Largest Contentful Paint and its four sub-parts', 'https://web.dev/articles/optimize-lcp'],
      ['Next.js Docs: Image component', 'https://nextjs.org/docs/app/api-reference/components/image'],
      ['Next.js Docs: Fetching data and streaming', 'https://nextjs.org/docs/app/getting-started/fetching-data'],
      ['web-vitals: attribution of LCP', 'https://github.com/GoogleChrome/web-vitals#lcpattribution']
    ],
    portal: {
      good: [
        'Split LCP into server, finding, loading and showing. The download is often the smallest part, and saved time can move into the next one.',
        '`Promise.all` and `Suspense` on the server, the main photo in the first HTML with `eager` and `fetchPriority="high"`, no script that holds it back, and correct `sizes`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'lcp'], src: "<Image src={photo.url} alt={photo.text} fill\n  sizes=\"(max-width: 768px) 100vw, 50vw\"\n  loading=\"eager\" fetchPriority=\"high\" />" }
    }
  });
})();
