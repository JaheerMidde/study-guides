(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: five files on a time line of 0 to 1,400 ms (0.4 units per ms), and the screen on the right.
  const X = ms => 100 + ms * 0.33;
  const FILES = [['status HTML', 0, 151], ['styles.css', 165, 607], ['app.js', 165, 718], ['cabin.jpg', 165, 864], ['sign.ttf', 610, 1355]];
  const fr = (now, screen, note) => `${FILES.map(([n, a, b], i) => { const y = 20 + i * 34; return T(8, y + 17, n, M) + (a <= now ? R(X(a), y, Math.max(2, (Math.min(b, now) - a) * 0.33), 22, b <= now ? 'f-green' : 'f-yellow') : ''); }).join('')}
    ${L(`M${X(now)} 14 V192`, ' d-dash')}${T(X(now), 208, now + ' ms', S + ' d-mid')}
    ${R(568, 14, 140, 180, 'f-none')}${T(638, 34, 'screen', S + ' d-mid')}${screen.map(([t, k], i) => B(576, 44 + i * 36, 124, 30, k, [t, s0])).join('')}
    ${T(360, 232, note, 'd-dim d-mid')}`;

  registerGuide('critical-rendering-path', {
    schema: 2,
    id: 'critical-rendering-path', track: 'design', order: 1, level: 'Easy',
    title: 'Walk through the critical rendering path from URL to pixels',
    concepts: ['browser', 'performance', 'html', 'css'],
    verified: '2026-12-24',
    goal: 'The Gorse Hill funicular has a tiny status page: it runs every 15 minutes and is closed in high wind. A walker at the bottom station opens it on a weak phone signal. By the end of this guide you will be able to say every stage between typing the address and seeing the page, count the trips over the network, explain what holds the picture back, and show with numbers which changes help.',
    question: ['Walk through the critical rendering path from URL to pixels.'],
    ask: [
      'What happens between typing an address and seeing the **first pixels**?',
      'Why does **CSS block rendering** while a classic **script blocks parsing**?',
      'What do **`async`**, **`defer`** and **`type="module"`** change?',
      'What do **style, layout, paint and compositing** do, and which changes trigger which?'
    ],
    plain: 'You press Enter and after a moment a page appears. What did the browser have to do in between, and what made it wait?',
    expects: [
      'That you count **round trips** for DNS, the connection and the request.',
      'That you explain the two trees, the **DOM** and the **CSSOM**, and what is drawn from them.',
      'That you say exactly **what blocks what**, and why.',
      'That you know the difference between the **first paint** and the **largest** one.',
      'That you can find all of this in a **Performance** recording.'
    ],
    words: [
      ['Round trip', 'The time for a message to reach the other side and for an answer to come back.'],
      ['DNS', 'The system that turns a name such as `gorsehill.example` into a numeric address.'],
      ['TCP and TLS', 'TCP makes a reliable connection. TLS encrypts it and proves who the server is.'],
      ['QUIC', 'The transport under HTTP/3. It combines connecting and encrypting.'],
      ['Parser', 'The part of the browser that reads HTML and builds the page structure.'],
      ['Preload scanner', 'A second, fast reader that looks ahead for files to fetch.'],
      ['DOM', 'The tree of the elements of the page.'],
      ['CSSOM', 'The tree of the style rules the browser has read.'],
      ['Render tree', 'The parts of the DOM that are visible, each with its computed style.'],
      ['Layout', 'Working out where each box goes and how big it is.'],
      ['Paint', 'Turning boxes, text and pictures into drawing instructions and pixels.'],
      ['Compositing', 'Putting the painted layers together into the final picture.'],
      ['FCP', '**First contentful paint**: the first time any text or picture appears.'],
      ['LCP', '**Largest contentful paint**: the time when the biggest text block or picture on the first screen appears.']
    ],
    prereqs: [['page-load', 'the stages of a page load, more slowly'], ['performance-basics', 'what the speed numbers mean']],
    analogy: {
      title: 'the walker and the ticket window',
      paras: [
        'A walker arrives at the bottom station to ask whether the funicular is running. First they must find the station on the map, then walk to the window, then wait for the clerk to open it and check that it is the real one, and only then ask. Those are the round trips. No clever poster inside the station shortens the walk.',
        'The clerk then reads the answer from a card. But the card says "use the red pen for the warning", and the pen is in another room. A careful clerk will not show a card without its colours. That is why CSS holds back the picture, and why the fix is to keep the few colours needed right on the card and fetch the rest later.'
      ]
    },
    figures: [
      {
        id: 'trips', viewBox: '0 0 720 300', title: 'Time to the first byte at a 150 ms round trip',
        desc: 'Bars drawn to scale for a round trip of 150 milliseconds, not counting the server. HTTPS over TCP with TLS 1.3 takes four round trips, 600 milliseconds: DNS, TCP, TLS and the request. TLS 1.2 takes 750. QUIC takes 450. A resumed QUIC connection with early data takes 300. Typing an http address that redirects to https takes 900.',
        caption: 'Drawn to scale. A **redirect** from http adds two round trips before the real request can even start.',
        svg: `${T(12, 20, 'round trips before the first byte of HTML', 'd-title')}${[['TCP + TLS 1.3', 4, 'f-blue'], ['TCP + TLS 1.2', 5, 'f-orange'], ['QUIC (HTTP/3)', 3, 'f-green'], ['QUIC, resumed, 0-RTT', 2, 'f-cyan'], ['http, then redirect', 6, 'f-red']].map(([n, k, c], i) => { const y = 42 + i * 46; return T(12, y + 18, n, s0) + Array.from({ length: k }, (_, j) => R(170 + j * 78, y, 76, 28, c)).join('') + T(178 + k * 78, y + 19, k * 150 + ' ms', 'd-small d-bold'); }).join('')}
          ${T(360, 288, 'each block is one round trip of 150 ms', S + ' d-mid')}`
      },
      {
        id: 'waterfall', viewBox: '0 0 720 270', title: 'The status page, plain version, measured',
        desc: 'A waterfall drawn to scale from the lab. The HTML is fetched from 0 to 151 milliseconds. styles.css arrives at 608, app.js at 718, cabin.jpg at 812. The font sign.ttf is requested only at 720, after the CSS was read, and ends at 1,414. The first contentful paint is at 740 and the largest at 824.',
        caption: 'Measured in the lab, to scale. The first paint waits for the **stylesheet and the script**.',
        svg: `${[['status HTML', 0, 151, 'f-grey'], ['styles.css', 164, 608, 'f-red'], ['app.js', 164, 718, 'f-red'], ['cabin.jpg', 164, 812, 'f-blue'], ['sign.ttf', 720, 1414, 'f-purple']].map(([n, a, b, k], i) => { const y = 40 + i * 34; return T(8, y + 17, n, M) + R(110 + a * 0.4, y, (b - a) * 0.4, 22, k) + T(105 + b * 0.4, y + 16, b + '', s0 + ' d-end'); }).join('')}
          ${L('M406 30 V214', ' d-dash')}${T(406, 22, 'first paint 740', 'd-small d-bad d-mid')}${L('M440 214 V226', ' d-dash')}${T(450, 240, 'LCP 824', 'd-small d-good')}${L('M440 30 V214', ' d-dash')}
          ${T(360, 262, 'red: blocks rendering; time in ms from navigation start', S + ' d-mid')}`
      },
      {
        id: 'trees', viewBox: '0 0 720 300', title: 'Two trees become one',
        desc: 'On the left the DOM: html contains head and body. body contains h1, two paragraphs and an image. In the middle the CSSOM: rules for body, h1, .status and .banner, where the banner has display none. On the right the render tree: body, h1, the status paragraph and the image. The head and the hidden banner are not in it.',
        caption: 'The render tree has only what is **shown**. `head` and `display: none` stay out; `visibility: hidden` stays **in**.',
        svg: `${T(120, 22, 'DOM', 'd-title d-mid')}${T(360, 22, 'CSSOM', 'd-title d-mid')}${T(600, 22, 'render tree', 'd-title d-mid')}
          ${B(75, 34, 90, 30, 'f-blue', ['html', M])}${B(10, 96, 90, 30, 'f-grey', ['head', M])}${B(140, 96, 90, 30, 'f-blue', ['body', M])}${A('M100 64 L60 92')}${A('M140 64 L180 92')}
          ${['h1', 'p.status', 'div.banner', 'img'].map((n, i) => B(60 + 0, 150 + i * 36, 150, 30, 'f-blue', [n, M]) + L(`M210 ${165 + i * 36} H224 V126`)).join('')}
          ${['body { color }', 'h1 { font }', '.status { bg }', '.banner { display:none }'].map((n, i) => B(262, 50 + i * 40, 196, 30, 'f-purple', [n, M])).join('')}
          ${B(540, 50, 120, 30, 'f-green', ['body', M])}${['h1', 'p.status', 'img'].map((n, i) => B(560, 100 + i * 40, 140, 30, 'f-green', [n, M])).join('')}${A('M464 140 H530', '-good')}
          ${T(262, 250, 'head and .banner are not drawn', S)}`
      },
      {
        id: 'changes', viewBox: '0 0 720 210', title: 'What a change costs',
        desc: 'Three rows. Changing width runs style, layout, paint and compositing. Changing colour runs style, paint and compositing. Changing transform on an element with its own layer runs style and compositing only.',
        caption: 'The more stages a change skips, the **less work** each frame needs.',
        svg: `${['style', 'layout', 'paint', 'composite'].map((n, i) => T(236 + i * 120, 26, n, 'd-bold d-mid')).join('')}${[['width, height, left', [1, 1, 1, 1]], ['colour, background', [1, 0, 1, 1]], ['transform (own layer)', [1, 0, 0, 1]]].map(([n, v], r) => T(12, 70 + r * 52, n, s0) + v.map((on, i) => B(186 + i * 120, 48 + r * 52, 100, 34, on ? (i === 1 ? 'f-red' : i === 2 ? 'f-orange' : 'f-green') : 'f-none d-dash', [on ? 'runs' : 'skipped', on ? s0 : S])).join('')).join('')}
          ${T(360, 204, 'opacity on its own layer behaves like transform', S + ' d-mid')}`
      },
      {
        id: 'variants', viewBox: '0 0 720 340', title: 'First and largest paint in five versions',
        desc: 'Bars drawn to scale, medians of five loads in the lab. Plain version: first paint 740, largest 824. Script deferred: 640 and 868. Photo as CSS background: 548 and 1,168. Critical CSS inline: 188 and 872. Inline with a font preload: 284 and 1,060.',
        caption: 'Green is the **first** paint, blue the **largest**. A change can help one and hurt the other.',
        svg: `${[['plain', 740, 824], ['defer', 640, 868], ['photo in CSS', 548, 1168], ['critical CSS inline', 188, 872], ['+ font preload', 284, 1060]].map(([n, a, b], i) => { const y = 14 + i * 60; return T(8, y + 26, n, s0) + R(150, y, a * 0.42, 18, 'f-green') + T(158 + a * 0.42, y + 14, a + '', S) + R(150, y + 22, b * 0.42, 18, 'f-blue') + T(158 + b * 0.42, y + 36, b + '', S); }).join('')}
          ${T(360, 334, 'milliseconds: first contentful paint and largest contentful paint', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'paint', viewBox: '0 0 720 244', title: 'The deferred version, moment by moment',
      desc: 'Seven frames of the loading of the status page with a deferred script, from the lab. The HTML arrives at 151 milliseconds, three files are requested at 165, the stylesheet arrives at 607 and text appears at 640, the script runs, the photo appears at 868, and the font finishes at 1,355.',
      svg: `<g class="step-frame" data-caption="Step 1: the request for the page is sent. In the lab there is no DNS or connection set-up, only a delay of 150 ms for each request.">${fr(0, [], 'one request is on its way')}</g>
        <g class="step-frame" data-caption="Step 2: at 151 ms the HTML of 491 bytes is here. The parser starts, and the preload scanner sees three files at once.">${fr(165, [], 'CSS, script and photo are requested together')}</g>
        <g class="step-frame" data-caption="Step 3: the files are coming in. The body has been read, but the screen stays white, because a stylesheet is still on the way.">${fr(400, [], 'nothing is drawn while styles.css is missing')}</g>
        <g class="step-frame" data-caption="Step 4: at 607 ms the stylesheet is complete. The font is now needed, so it is requested. At 640 ms the text is painted: the first contentful paint.">${fr(640, [['status text', 'f-green']], 'FCP at 640 ms; the heading still waits for its font')}</g>
        <g class="step-frame" data-caption="Step 5: at about 720 ms the deferred script has arrived and runs for 50 ms. It fills in the time of the last update.">${fr(769, [['status text', 'f-green'], ['08:15', 'f-green']], 'DOMContentLoaded at about 769 ms')}</g>
        <g class="step-frame" data-caption="Step 6: at about 868 ms the photo is complete and painted. It is the largest thing on the screen, so this is the LCP.">${fr(868, [['status text', 'f-green'], ['08:15', 'f-green'], ['photo', 'f-blue']], 'LCP at 868 ms')}</g>
        <g class="step-frame" data-caption="Step 7: at 1,355 ms the font arrives. The heading appears in it. The photo and the status were useful long before this.">${fr(1355, [['status text', 'f-green'], ['08:15', 'f-green'], ['photo', 'f-blue'], ['heading', 'f-purple']], 'all five files have arrived')}</g>`
    }],
    bigPicture: [
      'The **critical rendering path** is everything that must happen before the browser can show something. It has two halves: getting the bytes over the network, and turning them into pixels. A slow page is slow because something in one of these halves makes it wait.',
      { figure: 'waterfall' },
      'The measured numbers in this guide come from a small copy of the page loaded in Chrome 159 with a throttled line: every request waited 150 ms, and the line carried 200 KB a second. There was no real DNS or connection set-up, so these are counted separately.'
    ],
    stepsIntro: ['The page is `https://gorsehill.example/status`. The HTML is 491 bytes, the stylesheet 20 KB, the script 30 KB (and it works for 50 ms), the photo of the red car 49 KB and a sign font 110 KB. The guide on [how a browser loads a page](page-load.html) walks the same road more slowly; here we go further.'],
    steps: [
      {
        title: 'find the server and connect, counting round trips',
        body: [
          'First the browser needs the numeric address behind the name, so it asks **DNS**. If the answer is cached, this costs nothing. Then it connects. With TCP, one round trip makes sure both sides are there. **TLS** then agrees on keys and checks the certificate, one round trip with TLS 1.3 and two with TLS 1.2. Only then can the request leave, and the answer comes back one round trip later.',
          'With **HTTP/3**, QUIC combines the transport and the encryption, so a new connection takes one round trip instead of two. A browser that has talked to the server before can send a request in its very first flight, called **0-RTT**. Such early data can be replayed by an attacker, so it is only for requests that change nothing. HTTP/3 is not usually used on the first visit unless the browser has been told, for example by a DNS record or an `Alt-Svc` header from an earlier visit.',
          { figure: 'trips' },
          'A **redirect** costs extra. If somebody types `http://`, the server answers "go to https", and the browser must start a new connection. A server can avoid this for returning visitors with the `Strict-Transport-Security` header. In the lab, one redirect on the same server moved the first paint from 640 to 792 ms, about one round trip.',
          'Round trips, not only kilobytes, decide how a weak signal feels. A connection that is slow by 150 ms is slow four times before the first byte.'
        ]
      },
      {
        title: 'read the HTML as it streams in',
        body: [
          'The server can send HTML in pieces, and the parser starts on the first piece. It does not wait for the end. On a new connection TCP sends only a limited amount before it needs an acknowledgement, about 14 KB with the usual starting window, so keep what the first screen needs near the top.',
          'While the parser is busy or waiting, a second reader, the **preload scanner**, runs ahead through the raw text and requests files it finds in tags such as `<link>`, `<script>` and `<img>`. In our lab, three files left the browser together at about 165 ms.',
          { table: { title: 'What the preload scanner can and cannot find early', head: ['Written as', 'Found early?'], rows: [['`<img src>` in the HTML', 'Yes'], ['`<link rel="stylesheet">` and `<script src>`', 'Yes'], ['A picture set as a CSS `background-image`', 'No, the CSS must be read first'], ['A file that a script adds later', 'No'], ['A lazy loader that keeps the address in `data-src`', 'No']] } },
          'In the lab, moving the photo from an `<img>` into a CSS background delayed it: the request started at 530 instead of about 165 ms, and the LCP went from 868 to 1,168 ms.',
          'A server that needs time to build the page, here to ask the wind sensor, can send **103 Early Hints** first. It is a short answer with a `Link` header that says "you will need the stylesheet". The browser can fetch it while the server still works. Browsers accept it over HTTP/2 or HTTP/3, only for navigations.'
        ]
      },
      {
        title: 'build two trees, and hold the picture until the styles are known',
        body: [
          'From the HTML the parser builds the **DOM**, piece by piece. From CSS the browser builds the **CSSOM**, a tree of rules. A later rule can override an earlier one, so it cannot safely show half a stylesheet: you might see red text turn blue. So a stylesheet in the head is **render-blocking**. The parser carries on, but nothing is painted.',
          { figure: 'trees' },
          'Then the browser combines them. It walks the DOM, finds the rules that apply to each element, and keeps what will be shown: this is the **render tree**. `<head>` and anything with `display: none` are left out, while `visibility: hidden` stays, because its box still takes space.',
          'Without this blocking you would see a flash of unstyled content. With it, a slow stylesheet means a white screen. That is why CSS should be small, and why `@import` inside CSS is harmful: the browser learns of the next file only after reading the first.',
          { stepper: 'paint' }
        ]
      },
      {
        title: 'know what a script does to the parser',
        body: [
          'A classic `<script src>` **stops the parser**. The script might call `document.write` or read the DOM, so the browser cannot guess what comes after. It must download it and run it, then go on.',
          'There is a second wait. A script may ask for the computed style of an element, so a classic script does not run while an earlier stylesheet is still loading. CSS can therefore delay a script, and the script delays the parser.',
          { table: { title: 'Ways to write a script tag', head: ['Form', 'Download blocks parser?', 'When it runs'], rows: [['`<script src>`', 'Yes', 'At once, in place'], ['`async`', 'No', 'As soon as it arrives, in any order'], ['`defer`', 'No', 'After parsing, in order'], ['`type="module"`', 'No', 'Like `defer`, unless `async`']], note: '`defer` and `async` work only with `src` on a classic script.' } },
          'Sometimes a script must finish before anything is shown, for example to set the theme without a flash. On an `async` or module script in the head, the attribute `blocking="render"` asks for that without stopping the parser. It became part of Baseline, newly available, on 8 December 2026.',
          'In the lab, adding `defer` moved the first paint from 740 to 640 ms. The LCP did not improve (824 and 868 ms), because the photo, not the script, decided it. The 50 ms of work do not show in the 740: the script runs before the body exists, so it waits for `DOMContentLoaded` to fill in the time.'
        ]
      },
      {
        title: 'turn the tree into pixels',
        body: [
          'With the render tree the browser does **layout**: it computes the size and position of each box, which depends on the width of the screen. Then **paint** records what to draw, such as text, colours and pictures, and turns it into pixels, often in several **layers**. Finally **compositing** puts the layers together. The compositor runs on its own thread.',
          'Later changes go through the same stages, but not all of them.',
          { figure: 'changes' },
          'In a test with 200 small boxes, changing the background colour caused no layout, changing the width caused one, and changing an already-set `transform` caused none. So animate `transform` and `opacity` when you can.',
          'Reading a size forces the browser to finish its layout early. Writing a width and then reading `offsetWidth` in a loop of 200 boxes caused 200 layouts. Reading all widths first and then writing them caused 1. This is called **layout thrashing**.'
        ]
      },
      {
        title: 'tell the first paint from the largest, and speed up both',
        body: [
          'The **FCP** is when the first text or picture appears. The **LCP** is when the biggest one appears, and it matters more, because it is when the page looks ready. A good LCP is at most 2.5 seconds.',
          'The biggest gain was **critical CSS**: put the few rules of the first screen into a `<style>` in the head, and load the full stylesheet without blocking. The first paint fell from 640 to 188 ms. The LCP stayed at about 870 ms, because it is the photo that must arrive.',
          { figure: 'variants' },
          'Fonts are a trap. By default, text in a font that is still loading is often invisible for up to about 3 seconds, so the heading appears late. `font-display: swap` shows a fallback at once and changes it later.',
          '`<link rel="preload">` asks for a file early, and `fetchpriority="high"` asks that it go first. A preload is a real download, made even if the page never uses the file, while `fetchpriority` is only a hint about **order**. Adding `fetchpriority` to the photo changed nothing in this small page (880 and 872 ms). Preloading the 110 KB font made the LCP worse, 1,060 instead of 872 ms, probably because it shared the line with the photo. Preload little, and measure.'
        ]
      },
      {
        title: 'read it in the Performance panel',
        body: [
          'Open DevTools, choose **Performance**, set network throttling, and record a reload. The **Network** track shows one bar per request, and marks render-blocking requests with a red triangle. Markers at the bottom show **FCP**, **LCP** and **DCL** (DOMContentLoaded). The **Main** track shows the work: parsing HTML, recalculating style, layout and paint, with long tasks marked.',
          'Read it from the LCP backwards. Ask: what was the LCP element? When was it asked for? What did the request wait for? Then the order is clear: connection, discovery, download, render delay.',
          { table: { title: 'A rough map from symptom to cause', head: ['You see', 'Look at'], rows: [['Late first byte', 'DNS, connection, redirects, server time'], ['Late first paint', 'Render-blocking CSS and scripts'], ['Late LCP, early FCP', 'How the picture or font was found'], ['Long bars in the Main track', 'Script work, layout thrashing']] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How deep should you go in an interview?' },
      'Start with the short chain: DNS, connection, request, HTML, DOM and CSSOM, render tree, layout, paint, composite. Then go deeper only where asked. A first answer names what blocks. A better one adds the preload scanner, `defer` and LCP. A strong one counts round trips, mentions 103 and HTTP/3, and says how to prove it in a recording.'
    ],
    staffIntro: 'A staff-level answer adds four points: what to fix first, what the field says, what caching changes, and what goes wrong with the tools.',
    staffPoints: [
      { title: 'Fix the longest wait first', body: [
        'Do not tune a font while the server takes a second. Find the biggest block in the waterfall and remove it. For the status page, the order would be: the connection (a CDN near the visitor), then render-blocking CSS, then the photo.',
        { callout: { kind: 'version', paras: ['Claims about browser support change. `blocking="render"` is newly available in Baseline since 8 December 2026, and `fetchpriority` since October 2024. Check before you rely on them.'] } }
      ] },
      { title: 'Lab numbers are not real users', body: [
        'These measurements used one machine, one Chrome and a made-up line. Real visitors have other phones and signals, so watch the field values of FCP and LCP after a change, and compare the 75th percentile.'
      ] },
      { title: 'The second visit is a different path', body: [
        'With caching, the files are not fetched again, and a returning walker may see the page almost at once. A status page must not be stale, so cache the CSS and photo for a long time with versioned names, and keep the HTML fresh, for example `Cache-Control: no-cache`.'
      ] },
      { title: 'Know the price of each trick', body: [
        'Inlined critical CSS is downloaded again with every page and must be kept in step with the full file. A preload that is not used wastes the line. A deferred script can leave a button that does nothing for a moment. Say the price when you suggest the trick.'
      ] }
    ],
    walks: [
      { label: 'status.html: critical CSS inline, the rest without blocking', lang: 'html',
        code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Status</title>
  <style>
    body { margin: 0; font-family: sans-serif; color: #123 }
    h1 { margin: 16px; font-size: 28px }
    .status { margin: 16px; padding: 12px; background: #dfd; font-weight: 700 }
    img { display: block; width: 100%; height: auto }
  </style>
  <link rel="preload" href="/styles.css" as="style"
        onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="/styles.css"></noscript>
  <script defer src="/app.js"></script>
</head>
<body>
  <h1>Gorse Hill Funicular</h1>
  <p class="status">Running every 15 minutes. Closed in high wind.</p>
  <p class="status">Last update <span id="time">..:..</span></p>
  <img src="/cabin.jpg" width="800" height="500" alt="The red car on the slope">
</body>
</html>`,
        notes: [
          'The `<style>` holds only what the first screen needs. It is read with the HTML, so no second request holds the first paint.',
          '`rel="preload"` downloads the stylesheet without blocking. When it has arrived, `onload` turns it into a stylesheet. The `<noscript>` line covers visitors without scripts.',
          '`width` and `height` let the browser reserve the space of the photo, so the text does not jump when it arrives.',
          'A strict Content Security Policy forbids the inline `onload`. Then use a small script, or keep the stylesheet blocking and small. The lab used this version without the `<noscript>` line.'
        ] },
      { label: 'measure.js: ask the browser for the numbers', lang: 'js',
        code: `// measure.js: paste into the console after a load
for (const e of performance.getEntriesByType('paint')) {
  console.log(e.name, Math.round(e.startTime));
}
new PerformanceObserver(list => {
  const last = list.getEntries().at(-1);
  console.log('lcp', Math.round(last.startTime), last.element?.tagName);
}).observe({ type: 'largest-contentful-paint', buffered: true });

for (const r of performance.getEntriesByType('resource')) {
  console.log(r.name.split('/').pop(), r.renderBlockingStatus,
    'start', Math.round(r.startTime), 'end', Math.round(r.responseEnd));
}`,
        notes: [
          'Run on the plain version it printed `first-contentful-paint 732` and `lcp 816 IMG`. These are one run; the figures use medians of five.',
          'It printed `styles.css blocking` and `app.js blocking`, and the photo `non-blocking`. The font started at 713, only after the CSS was read.',
          'MDN\'s browser data lists `renderBlockingStatus` for Chrome and Edge from 107 and Firefox from 162, not Safari. Treat a missing value as unknown.',
          '`buffered: true` also delivers entries from before the observer was made.'
        ] },
      { label: 'early-hints.mjs: send 103 before the page', lang: 'js',
        code: `// early-hints.mjs: answer with 103 while the page is still being built
import { createServer } from 'node:http2';

const server = createServer((request, response) => {
  if (request.url !== '/status') return response.writeHead(404).end();
  response.writeEarlyHints({ link: '</styles.css>; rel=preload; as=style' });
  setTimeout(() => {                     // the slow part: ask the wind sensor
    response.writeHead(200, { 'content-type': 'text/html' });
    response.end('<!doctype html><link rel="stylesheet" href="/styles.css"><p>Running</p>');
  }, 300);
});
server.listen(8103);`,
        notes: [
          '`curl --http2-prior-knowledge -v` showed `HTTP/2 103` with the `link` header, and then `HTTP/2 200` with the page.',
          'This server speaks HTTP/2 without encryption, which is fine for curl. Browsers need HTTPS for HTTP/2, so use a certificate or a proxy in front.',
          'The time saved depends on how long the server thinks (here 300 ms is made up). A page that is ready at once gains nothing.',
          'Check that your CDN or proxy passes 103 through. Not every one does.'
        ] },
      { label: 'forced.js: reading a size in the middle of writing', lang: 'js',
        code: `// forced.js: the same job, two ways, on 200 elements with class "car"
const cars = [...document.querySelectorAll('.car')];

// Thrashing: each read forces the layout that the last write made stale.
for (const car of cars) {
  car.style.width = car.offsetWidth + 1 + 'px';
}

// Batched: read everything first, then write everything.
const widths = cars.map(car => car.offsetWidth);
cars.forEach((car, i) => { car.style.width = widths[i] + 1 + 'px'; });`,
        notes: [
          'Counted with Chrome\'s performance metrics, the first loop alone caused 200 layouts and 200 style recalculations.',
          'The second part alone caused 1 of each. The browser does the layout once, when the frame is drawn.',
          'Run them one at a time. Both together would not show the difference.',
          'Properties such as `offsetWidth`, `scrollTop` and `getBoundingClientRect()` force layout when a change is waiting.'
        ] }
    ],
    demos: [
      {
        title: 'Count the round trips',
        intro: 'Choose how the browser reaches the server and how long one round trip takes. The demo counts the time to the first byte of HTML.',
        markup: `<div class="demo-controls"><label>Way <select class="rt-way"><option value="4">new HTTPS connection, TLS 1.3</option><option value="5">new HTTPS connection, TLS 1.2</option><option value="3">new HTTP/3 (QUIC)</option><option value="2">HTTP/3, resumed, 0-RTT</option><option value="6">http first, redirected to https</option><option value="1">connection already open</option></select></label><label>Round trip <input type="range" class="rt-ms" min="20" max="400" step="10" value="150"> <span class="rt-v"></span></label><label>Server time <select class="rt-srv"><option value="0">0 ms</option><option value="100">100 ms</option><option value="500">500 ms</option></select></label></div>
          <div class="demo-stage"><div class="rt-blocks" aria-hidden="true"></div><p class="rt-out"></p></div><p class="demo-readout rt-read" aria-live="polite"></p>`,
        css: '.rt-blocks{display:flex;gap:3px;height:20px}.rt-blocks span{background:#7c9cff;border-radius:3px}.rt-out{font-weight:700}:root[data-theme="light"] .rt-blocks span{background:#2f4bc0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() {
            const n = Number($('.rt-way').value), ms = Number($('.rt-ms').value), srv = Number($('.rt-srv').value);
            const total = n * ms + srv;
            G.put($('.rt-v'), ms + ' ms');
            G.put($('.rt-blocks'), Array.from({ length: n }, () => G.el('span', { style: 'width:' + Math.min(ms / 4, 100) + 'px' })));
            G.put($('.rt-out'), 'First byte after ' + total.toLocaleString('en-GB') + ' ms');
            const why = { 6: 'DNS, TCP, redirect answer, TCP, TLS, request', 5: 'DNS, TCP, TLS twice, request', 4: 'DNS, TCP, TLS, request', 3: 'DNS, QUIC, request', 2: 'DNS, request sent with the handshake', 1: 'only the request' };
            G.put($('.rt-read'), n + (n === 1 ? ' round trip: ' : ' round trips: ') + why[n] + '.' + (srv ? ' The server adds ' + srv + ' ms.' : ''));
          }
          root.querySelectorAll('select, input').forEach(x => x.addEventListener('input', show));
          show();
        },
        read: 'This is a model that gives DNS one full round trip; a cached name costs nothing. With 150 ms and no server time, TLS 1.3 gives 600 ms, QUIC 450 ms, and the http redirect 900 ms.'
      },
      {
        title: 'What the lab measured',
        intro: 'Pick a version of the status page. The bars show the measured first and largest paint, medians of five loads in Chrome 159 with 150 ms per request and 200 KB a second.',
        markup: `<div class="demo-controls"><label>Version <select class="lb-v"><option value="plain">plain: CSS and script in head</option><option value="defer">script deferred</option><option value="bg">photo as CSS background</option><option value="inline">critical CSS inline</option><option value="prio">inline + fetchpriority on photo</option><option value="font">inline + font preload</option><option value="redirect">deferred, after a redirect</option></select></label></div>
          <div class="demo-stage"><p class="lb-row"><span>FCP</span><span class="lb-bar lb-f"></span><b class="lb-fn"></b></p><p class="lb-row"><span>LCP</span><span class="lb-bar lb-l"></span><b class="lb-ln"></b></p></div><p class="demo-readout lb-read" aria-live="polite"></p>`,
        css: '.lb-row{display:flex;align-items:center;gap:8px;margin:6px 0}.lb-row>span:first-child{width:3em}.lb-bar{height:16px;border-radius:3px;background:#4ade80}.lb-l{background:#7c9cff}:root[data-theme="light"] .lb-f{background:#15803d}:root[data-theme="light"] .lb-l{background:#2f4bc0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = {
            plain: [740, 824, 'The script in the head and the stylesheet both hold the first paint.'],
            defer: [640, 868, 'Only the stylesheet holds the first paint now.'],
            bg: [548, 1168, 'The photo is found only after the CSS is read, so the largest paint is late.'],
            inline: [188, 872, 'The text paints as soon as the HTML is read. The photo still decides the LCP.'],
            prio: [184, 880, 'Priority made no real difference: there was no queue to jump.'],
            font: [284, 1060, 'The preloaded font competed with the photo and made both paints later.'],
            redirect: [792, 1028, 'One extra round trip before the page is fetched at all.']
          };
          function show() {
            const [f, l, why] = data[$('.lb-v').value];
            const bar = (sel, num, v) => { $(sel).style.width = (v / 1200 * 60) + '%'; G.put($(num), v.toLocaleString('en-GB') + ' ms'); };
            bar('.lb-f', '.lb-fn', f); bar('.lb-l', '.lb-ln', l);
            G.put($('.lb-read'), why);
          }
          $('.lb-v').addEventListener('change', show);
          show();
        },
        read: 'Critical CSS cuts the first paint from 640 to 188 ms but leaves the largest paint at about 870 ms. The photo in CSS and the font preload both make the largest paint clearly later.'
      }
    ],
    mistakes: [
      { wrong: 'CSS blocks the HTML parser.', right: 'CSS blocks **rendering**. The parser goes on. Classic scripts block the parser.' },
      { wrong: '`async` and `defer` are the same.', right: '`async` runs as soon as the file arrives, in any order. `defer` runs after parsing, in order.' },
      { wrong: '`visibility: hidden` removes an element from the render tree.', right: 'It stays in the layout, only invisible. `display: none` removes it.' },
      { wrong: 'The first paint tells me whether the page is fast.', right: 'Check the LCP too. In the lab, the first paint fell to 188 ms while the LCP stayed at 870 ms.' },
      { wrong: 'I preload everything important to make it faster.', right: 'Preloads share the line. In the lab a font preload delayed the photo. Preload only what is found late.' },
      { wrong: 'Animating `left` and `transform` costs the same.', right: '`left` needs layout; `transform` can be handled by the compositor.' },
      { wrong: 'I put the hero picture in CSS, it is all the same.', right: 'The preload scanner cannot see it, so it starts later.' }
    ],
    say: [
      'The browser resolves the name, connects with TCP and TLS, or with QUIC, and sends the request. That is about four round trips for a new HTTPS connection, fewer with HTTP/3 or a connection already open.',
      'As HTML arrives the parser builds the DOM, while the preload scanner requests files early. CSS becomes the CSSOM and blocks rendering. A classic script blocks the parser and waits for earlier CSS; `defer` and modules run after parsing, `async` when ready.',
      'DOM and CSSOM make the render tree, then layout, paint and compositing. Later changes to `transform` or `opacity` can skip layout and paint.',
      'To speed it up, I first find the longest wait: connection, blocking CSS or script, or the discovery of the LCP image. I use critical CSS, `defer` and a visible `<img>`, and I check FCP and LCP in a recording and in real users\' data.'
    ],
    follow: [
      ['What is the difference between `DOMContentLoaded` and `load`?', '`DOMContentLoaded` fires when the HTML has been parsed and deferred scripts have run. `load` waits for more, such as pictures and stylesheets. Neither one means that the page looks ready.'],
      ['How can you tell whether a stylesheet is blocking?', 'In the Network track it has a red triangle, and `renderBlockingStatus` says `blocking`. A stylesheet with a `media` query that does not match, such as `media="print"`, is fetched without blocking the first paint.'],
      ['Why does a script wait for CSS?', 'Because it may ask for computed styles, such as an element\'s width or colour. If the CSS were missing the answer would be wrong. So the browser delays the script until earlier stylesheets are loaded.'],
      ['Would server-side rendering change this path?', 'It changes what arrives in the HTML, so text can be painted before much script runs. It does not remove the render-blocking CSS or the round trips, and the script still has to run before the page reacts to some taps.'],
      ['What would you look at for a page that paints fast but feels slow?', 'Long tasks on the main thread and interaction delay (INP), and a late LCP. A fast first paint with a blank middle or a frozen page is still a slow page.']
    ],
    quiz: [
      ['A new HTTPS connection with TLS 1.3 over TCP on a line with 150 ms round trips. How long until the first byte, with DNS not cached and an instant server?', '600 ms: DNS, TCP, TLS and the request, one round trip each.'],
      ['Which stops the HTML parser: a stylesheet or a classic script in the head?', 'The classic script. The stylesheet stops painting, not parsing.'],
      ['Is a `<div style="display:none">` in the DOM? In the render tree?', 'In the DOM yes, in the render tree no.'],
      ['Two scripts have `defer`. In which order do they run?', 'In the order in which they are in the document, after parsing.'],
      ['The first paint is at 188 ms and the LCP at 872 ms. What helps the LCP more: 10 KB less CSS, or a photo of half the size?', 'The photo. The LCP waits for its last byte. The CSS no longer holds the picture back; it only takes a small share of the line.'],
      ['Which needs layout: changing `width` or changing the colour?', 'Changing `width`. A colour change needs style and paint but no layout.'],
      ['When is `103 Early Hints` useful?', 'When the server takes noticeable time to build the page, so that the browser can start fetching known files meanwhile.']
    ],
    takeaways: [
      'A new HTTPS connection costs several round trips before the first byte.',
      'CSS blocks rendering; classic scripts block parsing and wait for earlier CSS.',
      'The preload scanner finds files written in HTML, not in CSS or script.',
      'DOM and CSSOM make the render tree, then layout, paint and compositing.',
      '`defer` runs after parsing in order; `async` runs when it arrives.',
      'Critical CSS helps the first paint; the LCP needs its picture or font to arrive.',
      'Preload and `fetchpriority` change the order of the files, so measure before and after.',
      'Read a recording from the LCP backwards.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'lcp-38s-nextjs-pdp', 'http-caching-etag', 'lazy-loading-code-splitting', 'service-worker-caching-strategies'],
    staff: [
      'Fix the longest wait first, not the easiest one.',
      'Check lab gains against field data.',
      'Say what each trick costs.',
      'Cache files hard and keep a status page fresh.'
    ],
    sources: [
      ['web.dev: Understanding the critical path', 'https://web.dev/learn/performance/understanding-the-critical-path'],
      ['web.dev: Don\'t fight the browser preload scanner', 'https://web.dev/articles/preload-scanner'],
      ['web.dev: Fetch Priority', 'https://web.dev/articles/fetch-priority'],
      ['web.dev: Rendering performance', 'https://web.dev/articles/rendering-performance'],
      ['MDN: the script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
      ['MDN: 103 Early Hints', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103'],
      ['Chrome for Developers: Early Hints', 'https://developer.chrome.com/docs/web-platform/early-hints'],
      ['Chrome for Developers: Performance panel reference', 'https://developer.chrome.com/docs/devtools/performance/reference'],
      ['MDN: font-display', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display'],
      ['RFC 8446: TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc8446.html'],
      ['RFC 9000: QUIC', 'https://www.rfc-editor.org/rfc/rfc9000.html'],
      ['RFC 6928: initial window', 'https://www.rfc-editor.org/rfc/rfc6928.html']
    ],
    portal: {
      good: [
        'DNS, connection and request cost round trips; then DOM and CSSOM make the render tree, followed by layout, paint and compositing.',
        'CSS blocks rendering, classic scripts block parsing and wait for CSS; `defer`, critical CSS and an early-found LCP image shorten the path, and a recording proves it.'
      ],
      code: { lang: 'html', tags: ['browser', 'performance'], src: "<style>/* first-screen rules */</style>\n<link rel=\"preload\" href=\"/styles.css\" as=\"style\" onload=\"this.rel='stylesheet'\">\n<script defer src=\"/app.js\"></script>\n<img src=\"/cabin.jpg\" width=\"800\" height=\"500\" alt=\"The red car\">" }
    }
  });
})();
