(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The 24 UTC hours of 14 March as a bar from x = 170 to x = 698.
  const H = h => 170 + h * 22;
  // Stepper pieces: what the server did, what the browser did, what the user sees.
  const srv = (c, ...l) => B(20, 40, 210, 86, c, ['Server, clock in UTC', 'd-bold'], ...l);
  const brw = (c, ...l) => B(490, 40, 210, 86, c, ['Browser in Kolkata', 'd-bold'], ...l);
  const see = (c, ...l) => B(210, 206, 300, 76, c, ['what the user sees', S], ...l);

  registerGuide('hydration-mismatch-production', {
    schema: 2,
    id: 'hydration-mismatch-production', track: 'react', order: 32, level: 'Hard',
    title: 'Triage a hydration mismatch that only happens in production for some users',
    concepts: ['react', 'ssr', 'hydration', 'nextjs', 'debugging'],
    verified: '2026-12-24',
    goal: 'The error tracker shows hydration errors from a small share of visits to the orders page. Affected people see the page flash as it loads. Nobody on the team can reproduce it. By the end of this guide you will know what hydration compares, why the same code can give two answers in two places, how to find what the affected users have in common, how to see the bug on your own machine, and which fix suits each cause.',
    question: ['Triage a hydration mismatch that only happens in production for some users.'],
    ask: [
      'What is hydration, and what exactly has to match?',
      'Why would a mismatch appear only in production and only for some users?',
      'How do you reproduce it on your own machine?',
      'When is `suppressHydrationWarning` acceptable, and when is it a cover-up?'
    ],
    plain: 'The server draws the page once and the browser draws it again. For most people the two drawings are the same. How do you find out why they differ for a few people, when they never differ for you?',
    expects: [
      'That you define hydration precisely: **the first browser render must produce the same output as the server render**.',
      'That you **do not guess**. You ask what the affected users share: time zone, language, cookies, extensions or a cached page.',
      'That you can explain why **your laptop hides the bug**: there the server and the browser are the same machine.',
      'That you can **reproduce it on purpose** by changing one input at a time.',
      'That you fix the **input that differs**, and treat suppression as a rare and narrow exception.',
      'That you say how you would **notice the next one**, with a count per route and a test in another time zone.'
    ],
    words: [
      ['Server-side rendering (SSR)', 'Running your components on a server to produce HTML, so the browser has something to show before any JavaScript arrives.'],
      ['Hydration', 'React taking over HTML that is already on the page. It runs your components in the browser, matches the result to the existing elements and attaches event handlers. Think of a flat-pack shelf that arrives assembled: React checks it against the plan and tightens the screws.'],
      ['First client render', 'The first time a component runs in the browser. During hydration, its output must agree with the HTML from the server.'],
      ['Hydration mismatch', 'The first client render and the server\'s HTML disagree, for example `14 March` in one and `15 March` in the other.'],
      ['Client rendering', 'Building the elements in the browser from nothing. React falls back to this for the part of the page that did not match.'],
      ['Suspense boundary', 'A `<Suspense>` wrapper around part of the page. Among other jobs, it limits how much React has to rebuild when something inside it does not match.'],
      ['Recoverable error', 'An error that React handles by rendering again in the browser. The user gets a working page, a little later than planned.'],
      ['Time zone', 'The rule for turning a moment into a local date and time. `Asia/Kolkata` is 5 hours 30 minutes ahead of UTC.'],
      ['Locale', 'A language and region, such as `en-GB` or `de-DE`. It decides how dates and numbers are written.'],
      ['UTC', 'The world\'s reference time. Most servers run in it.'],
      ['Two-pass rendering', 'Rendering a value that the server and the browser agree on first, and then switching to the browser-only value once hydration is finished.'],
      ['`suppressHydrationWarning`', 'A prop that tells React to accept a difference on one element. It hides the report. It does not correct the text.'],
      ['CDN', 'A network of servers that keeps copies of your pages close to users. A copy made for one person can be sent to another if it is stored carelessly.'],
      ['Cache key', 'The details a cache uses to decide whether two requests may share a copy, such as the path alone, or the path and a currency cookie.']
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['rendering-modes', 'what the server renders and when'], ['useeffect-deps-cleanup', 'effects run only in the browser, after a render']],
    analogy: {
      title: 'the rehearsed handover',
      paras: [
        'Two presenters share one script. The first opens the show and writes the running order on a board. The second arrives, reads their own copy of the script aloud from the top, and checks each line against the board. If every line agrees, they carry on and the audience notices nothing. If one line differs, they wipe that section of the board and write it again in front of everyone.',
        'Now put the presenters in different cities, and let the script say "write today\'s date". Most of the day both write the same thing. Late in the evening in one city, the other has already reached tomorrow, and the board gets wiped. The script is identical, and so are the presenters. What differs is something they each looked up locally. The fix is not to stop checking the board. It is to print the date in the script, so that neither has to look it up.'
      ]
    },
    figures: [
      {
        id: 'match', viewBox: '0 0 720 300', title: 'One component, two places, two answers',
        desc: 'The same component, OrderDate, runs in two places with the same order, placed at 20:30 UTC on 14 March. On the server, in time zone UTC, it produces 14 March. In a browser in Asia/Kolkata it produces 15 March. React compares the two results and finds that they are not equal, shown in red.',
        caption: 'The code and the order are the same. **The hidden input is the time zone**, which each machine looks up for itself.',
        svg: `${B(210, 14, 300, 58, 'f-blue', ['OrderDate', 'd-bold'], ['placed: 14 March, 20:30 UTC', M])}
          ${A('M270 72 L170 112')}${A('M450 72 L550 112')}
          ${B(30, 118, 270, 78, 'f-grey', ['on the server', 'd-bold'], ['time zone: UTC', S], ['"14 March"', M])}${B(420, 118, 270, 78, 'f-grey', ['in the browser', 'd-bold'], ['time zone: Asia/Kolkata', S], ['"15 March"', M])}
          ${A('M165 196 L262 240', '-bad')}${A('M555 196 L458 240', '-bad')}
          ${B(268, 222, 184, 62, 'f-red', ['React compares', 'd-bold'], ['not equal', 'd-bad'])}`
      },
      {
        id: 'window', viewBox: '0 0 720 300', title: 'Which orders break for which users',
        desc: 'A chart covers the 24 UTC hours of 14 March. Red marks the hours when the local date differs from the UTC date. For a user in UTC there are none. In New York the first 4 hours are red, because it is still 13 March there. In Kolkata everything after 18:30 is red, and in Sydney everything after 13:00, because it is already 15 March there. A dashed line marks the example order at 20:30, which is red for Kolkata and Sydney only.',
        caption: 'A date bug needs the **right user and the right moment**. That is why it looks random in the error list and why it is not.',
        svg: `${[0, 6, 12, 18, 24].map(h => T(H(h), 24, `${String(h).padStart(2, '0')}:00`, S + ' d-mid')).join('')}
          ${[['UTC', 0, 0], ['New York', 0, 4], ['Kolkata', 18.5, 24], ['Sydney', 13, 24]].map(([n, a, b], i) => { const y = 40 + i * 52; return T(12, y + 23, n, 'd-bold') + `<rect class="f-green" x="${H(0)}" y="${y}" width="528" height="34" rx="6"/>` + (b > a ? `<rect class="f-red" x="${H(a)}" y="${y}" width="${(b - a) * 22}" height="34" rx="6"/>` : '') + (b > a ? T(i === 2 ? 662 : H((a + b) / 2), y + 22, i === 1 ? '13 Mar' : '15 March', 'd-small d-mid') : '') + T(H(i === 1 ? 14 : i === 0 ? 12 : 7), y + 22, 'same date as the server', 'd-small d-mid'); }).join('')}
          ${L(`M${H(20.5)} 32 V252`, ' d-dash')}${T(H(20.5), 272, 'the order at 20:30 UTC', 'd-small d-mid')}`
      },
      {
        id: 'blast', viewBox: '0 0 720 320', title: 'How much React rebuilds after a mismatch',
        desc: 'The same page is drawn twice. On the left there is no Suspense boundary, so one wrong date makes React rebuild the header, the order list and the recommendations, all in red. On the right a Suspense boundary surrounds the order list, so only the order list is red, while the header and recommendations are green and keep their server HTML.',
        caption: 'React rebuilds up to the **nearest Suspense boundary**, or the whole page when there is none. A boundary limits the damage. It does not fix the cause.',
        svg: `${[0, 365].map((x, i) => { const ok = i ? 'f-green' : 'f-red'; return `${T(x + 175, 22, i ? 'boundary around the orders' : 'no boundary', 'd-bold d-mid')}<rect class="${i ? 'f-none' : 'f-red'}" x="${x + 15}" y="36" width="320" height="236" rx="10"/>
          ${B(x + 35, 52, 280, 44, ok, 'Header')}${i ? `<rect class="f-none" x="${x + 27}" y="106" width="296" height="92" rx="10"/>` : ''}
          ${B(x + 35, 114, 280, 76, 'f-red', 'Order list', ['the wrong date is in here', 'd-bad d-small'])}${B(x + 35, 208, 280, 50, ok, 'Recommendations')}
          ${T(x + 175, 300, i ? '1 region rebuilt, 2 kept' : 'everything rebuilt', `d-mid ${i ? 'd-good' : 'd-bad'}`)}`; }).join('')}`
      },
      {
        id: 'twopass', viewBox: '0 0 720 250', title: 'Agree first, then personalise',
        desc: 'Three boxes in a row. First the server sends 14 March, UTC. Then the browser renders exactly the same text during hydration, so the two match, shown in green. Last, after hydration, a second render replaces the text with 15 March, 02:00, the local time.',
        caption: 'The local value is allowed to differ, **one render later**. The price is a small visible change, so give the text a stable width.',
        svg: `${B(16, 60, 200, 92, 'f-grey', ['Server HTML', 'd-bold'], ['14 March, 20:30', M], ['UTC', M])}${B(260, 60, 200, 92, 'f-green', ['First browser render', 'd-bold'], ['14 March, 20:30', M], ['UTC', M])}${B(504, 60, 200, 92, 'f-blue', ['Second render', 'd-bold'], ['15 March, 02:00', M], ['your time', M])}
          ${A('M216 106 H254', '-good')}${A('M460 106 H498')}
          ${T(238, 46, 'equal', 'd-good d-mid d-small')}${T(482, 46, 'after hydration', S + ' d-mid')}
          ${L('M260 180 V190 H460 V180')}${T(360, 212, 'React compares only this render', S + ' d-mid')}`
      },
      {
        id: 'cdn', viewBox: '0 0 720 310', title: 'A cached page that belongs to someone else',
        desc: 'Asha, who pays in euros, asks for the page first. The CDN has no copy, so the server renders prices in euros and the CDN stores the page under its path alone. Ben, who pays in rupees, asks next. The CDN sends him Asha\'s copy in euros. His browser reads his own currency cookie, renders rupees, and the two do not match.',
        caption: 'The server and the browser are both right, but about **different people**. The missing piece is the currency in the cache key.',
        svg: `${B(16, 40, 170, 66, 'f-blue', ['Asha', 'd-bold'], ['cookie: EUR', M])}${B(290, 30, 170, 86, 'f-yellow', ['CDN', 'd-bold'], ['key: /orders', M], ['stores "€40"', M])}${B(564, 40, 140, 66, 'f-grey', ['Server', 'd-bold'], ['renders EUR', M])}
          ${A('M186 73 H284')}${T(235, 62, '1. first visit', S + ' d-mid')}${A('M460 62 H558')}${A('M564 88 H466')}${T(512, 132, '2. page is stored', S + ' d-mid')}
          ${B(16, 206, 170, 66, 'f-blue', ['Ben', 'd-bold'], ['cookie: INR', M])}${A('M330 116 L190 214', '-bad')}${T(278, 172, '3. Ben receives "€40"', 'd-bad d-small')}
          ${A('M186 246 H284', '-bad')}${B(290, 206, 414, 66, 'f-red', ['Ben\'s browser renders rupees', 'd-bold'], ['HTML says EUR, first render says INR', 'd-bad d-small'])}`
      },
      {
        id: 'triage', viewBox: '0 0 720 400', title: 'What do the affected users share?',
        desc: 'A table of clues. Each row links a pattern in the error reports to a likely cause and a first check. Errors by country and hour suggest a date or time zone. Errors by language suggest locale formatting. Errors only for returning visitors suggest storage or cookies. Errors on cached responses suggest a CDN key. Errors with unknown attributes suggest a browser extension.',
        caption: 'Start from the **pattern**, not from the code. Each clue removes most of the possible causes in one step.',
        svg: `${T(120, 24, 'the reports cluster by', 'd-dim d-mid')}${T(360, 24, 'so suspect', 'd-dim d-mid')}${T(600, 24, 'and check first', 'd-dim d-mid')}
          ${[['country and hour', 'time zone', 'dates in render', 'f-orange'], ['browser language', 'locale', 'toLocaleString()', 'f-orange'], ['returning visitors', 'storage or cookie', 'reads in render', 'f-yellow'], ['cached responses', 'CDN cache key', 'response headers', 'f-purple'], ['unknown attributes', 'browser extension', 'a clean profile', 'f-grey']].map(([a, b, c, k], i) => { const y = 40 + i * 70; return B(12, y, 216, 48, 'f-blue', a) + A(`M228 ${y + 24} H254`) + B(260, y, 200, 48, k, [b, 'd-bold']) + A(`M460 ${y + 24} H486`) + B(492, y, 216, 48, 'f-green', [c, M]); }).join('')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 300', title: 'One visit from Kolkata, from request to recovered page',
      desc: 'Eight frames follow a user in Kolkata opening the orders page. The server renders 14 March in UTC. The HTML appears quickly. The JavaScript loads, React renders again and gets 15 March, finds the mismatch, reports it, discards the server elements up to the nearest boundary, builds new ones, and the page finally responds to clicks.',
      svg: `<g class="step-frame" data-caption="Step 1: the browser asks for the orders page. At this moment the server knows the address and the cookies. It does not know the user's time zone, because browsers do not send it.">${brw('f-blue', ['GET /orders', M])}${A('M490 83 H236')}${srv('f-grey', ['waiting', S])}${see('f-grey', 'an empty tab')}</g>
        <g class="step-frame" data-caption="Step 2: the server runs OrderDate. It asks its own machine for the time zone, gets UTC, and writes 14 March into the HTML.">${srv('f-blue', ['20:30, still the 14th', S], ['"14 March"', M])}${brw('f-grey', ['waiting', S])}${see('f-grey', 'an empty tab')}</g>
        <g class="step-frame" data-caption="Step 3: the HTML arrives and the browser paints it at once. This is the benefit of server rendering. The user can read the page, but the buttons do nothing yet.">${srv('f-grey', ['done', S])}${A('M236 83 H484', '-good')}${brw('f-green', ['paints the HTML', S])}${A('M560 126 L470 202', '-good')}${see('f-green', ['14 March', 'd-title'])}</g>
        <g class="step-frame" data-caption="Step 4: the JavaScript arrives and hydration begins. React runs OrderDate again, here in the browser, and expects to get the same text.">${srv('f-grey', ['done', S])}${brw('f-blue', ['running OrderDate', S])}${see('f-green', ['14 March', 'd-title'])}</g>
        <g class="step-frame" data-caption="Step 5: this machine is set to Asia/Kolkata, where it is already 02:00 on the next day. The first client render says 15 March.">${srv('f-grey', ['said "14 March"', M])}${brw('f-yellow', ['02:00, now the 15th', S], ['"15 March"', M])}${see('f-green', ['14 March', 'd-title'])}</g>
        <g class="step-frame" data-caption="Step 6: React compares the two and they differ. In production it reports a short error with a code instead of the full explanation. This is the line in your error tracker.">${srv('f-red', ['said "14 March"', M])}${brw('f-red', ['says "15 March"', M])}${A('M236 83 H484', '-bad')}${T(360, 70, 'not equal', 'd-bad d-mid')}${T(360, 160, 'hydration error reported', 'd-bad d-mid')}${see('f-green', ['14 March', 'd-title'])}</g>
        <g class="step-frame" data-caption="Step 7: React cannot trust this part of the HTML. It throws away the server's elements up to the nearest Suspense boundary and builds them again. There is no boundary here, so that means the whole page.">${srv('f-grey', ['its work is discarded', S])}${brw('f-orange', ['rendering everything', S])}${see('f-red', ['the page flashes', 'd-bold d-bad'])}</g>
        <g class="step-frame" data-caption="Step 8: the page is correct and responds to clicks. It took longer than a page that matched, and on a slow phone the user saw the content jump. React recovered, but it did the server's work a second time.">${srv('f-grey', ['done', S])}${brw('f-green', ['page is interactive', S])}${A('M560 126 L470 202', '-good')}${see('f-green', ['15 March', 'd-title'])}</g>`
    }],
    bigPicture: [
      'With server rendering, every component runs twice for each visit: once on the server to make HTML, and once in the browser so that React can take over that HTML. The second run is called hydration. React does not simply trust what it finds. It expects the first client render to describe the same elements and the same text.',
      { figure: 'match' },
      'A component gives the same output twice only if it gets the same inputs twice. Props are easy to see and are usually passed along correctly. The trouble comes from **hidden inputs**: the clock, the time zone, the language, `localStorage`, the window size, a random number. Each machine looks those up for itself.',
      { figure: 'window' },
      'The chart answers the question in the title. The bug is not random and it is not "in production" as such. It needs a user whose local date differs from the server\'s, looking at an order from the hours when it differs. Your team, in one office during working hours, may never meet both conditions.'
    ],
    stepsIntro: ['Imagine you are on call for `shop.example`. A new orders page went live on Tuesday. By Thursday the error tracker shows hydration errors on a few per cent of visits to `/orders`, and on no other route.'],
    steps: [
      {
        title: 'know what is compared, and what happens after a failure',
        body: [
          'React compares the first client render with the elements that are already on the page. Element types, their nesting and their text should agree. If the server wrote `<span>14 March</span>` and the browser produces `<span>15 March</span>`, that is a mismatch.',
          'React then recovers. It drops the server\'s version and renders that part again in the browser. The part is everything inside the nearest Suspense boundary, or the entire page if there is no boundary.',
          { stepper: 'journey' },
          'This explains the reports. The flash is the server\'s elements being replaced. The page is slower to respond, because the browser is doing work that was meant to be finished. Loading metrics can suffer as well, since the main content is created a second time.',
          { callout: { kind: 'warn', paras: ['The first client render must produce what the server produced. Anything that is known only in the browser arrives one render later.'] } },
          'Attributes are a quieter case. React warns about them in development, but it gives no guarantee that it will correct a different `class` or `style`. So a wrong attribute can stay wrong on the page with no flash to give it away.'
        ]
      },
      {
        title: 'understand why your laptop hides the bug',
        body: [
          'In development the server and the browser are the same computer. They share a clock, a time zone and a language, so every hidden input agrees by accident. The bug is present in the code. The conditions for it are missing.',
          'Production separates them. The server probably runs in UTC with an English locale, while users are everywhere. Production also adds things that development does not have: a CDN between the two renders, visitors with old cookies, and browsers with extensions that edit the page.',
          { table: { title: 'Hidden inputs, and why development hides them', head: ['Hidden input', 'On your laptop', 'In production'], rows: [['Time zone', 'The same for both renders', 'UTC on the server, local in the browser'], ['Language', 'The same for both renders', 'Server default against the user\'s setting'], ['`localStorage`, cookies', 'Often empty or freshly set', 'Months of old choices'], ['The HTML itself', 'Fresh for each request', 'Possibly a cached copy made for somebody else'], ['Extensions', 'The few that you use', 'Anything']], note: 'Each row is a way to make two correct machines disagree.' } },
          'Production also hides the explanation. In development, React 19 prints one message with a diff of the two versions. The production build reports a short, numbered error with a link, to keep the bundle small. So the live site tells you **that** it happened, and you have to work out **what** differed.'
        ]
      },
      {
        title: 'group the reports before you read the code',
        body: [
          'It is tempting to search the page for `new Date()` straight away. Spend five minutes on the reports first. You want the property that affected visits share and healthy visits do not.',
          { figure: 'triage' },
          'The orders page writes every date in British English, so language is not the difference here. The errors split by country at once: many from India and Australia, a few from the United States, and none from the United Kingdom, whose clocks match UTC in winter. Then you split by hour, and nearly all the Indian errors involve orders placed after 18:30 UTC. That is the hour when the date changes in Kolkata. You have a strong theory and have not opened an editor.',
          'If your tracker does not record these properties, add them now. Time zone, language, route, release and whether the response came from a cache are enough to separate the common causes. None of them identifies a person, but check your privacy rules before you collect more.'
        ]
      },
      {
        title: 'reproduce it by making the two machines differ',
        body: [
          'Use a production build, because the development server behaves differently in several ways. Start it with a fixed zone, as in `TZ=UTC npm run start`. Your terminal is now the server in the data centre.',
          'Then change the browser. In Chrome DevTools, open the **Sensors** panel and pick a location such as Mumbai, which also sets the time zone and the language. Load an order from 20:30 UTC and watch the console. If the theory is right, the error appears every time.',
          'Look at the two versions side by side. "View page source" shows the HTML that the server sent. The Elements panel shows the page after React has finished. The text that differs between them is your mismatch.',
          'Change **one** input at a time. If you switch the time zone, the language and the cookies together and the error appears, you have learned very little. When one change turns the error on and undoing it turns the error off, you have the cause.',
          { callout: { kind: 'tip', title: 'When it still will not appear', paras: ['Run the development build with the same settings to get the readable diff. If the difference is an attribute that your code never writes, try a clean browser profile without extensions.'] } }
        ]
      },
      {
        title: 'choose the fix that matches the cause',
        body: [
          'All good fixes do one of two things. Either both renders receive the same input, or the browser-only value waits until hydration is finished.',
          '**Make the input explicit.** `date.toLocaleDateString()` asks the machine for a language and a time zone. Pass both instead. For a delivery date, use the zone of the warehouse or the shop, because that is the date that matters to everyone. This is the simplest fix, and it is often the most correct one.',
          '**Tell the server.** If people should see their own local time from the very first paint, the server has to know their zone. Save it in a cookie on the first visit and read the cookie while rendering. Both sides then format with the same value. The page now depends on a cookie, so it can no longer be cached as one copy for everyone.',
          '**Render twice.** Show the UTC value first and switch to local time after hydration. The page stays cacheable, and in return the text changes shortly after loading.',
          { figure: 'twopass' },
          'What does not work is checking `typeof window !== "undefined"` in the render. It looks as if it protects the server. In fact it guarantees two different answers, because the check is false on the server and already true in the first client render.'
        ]
      },
      {
        title: 'use suppressHydrationWarning only where a difference is harmless',
        body: [
          'The prop has honest uses. A page may show "generated at 14:03:27", where the server\'s second and the browser\'s second will never agree and nobody cares. Or a script sets the theme class on `<html>` before React starts, which is a deliberate difference on that one element.',
          'Know what it does. It works one level deep, on the element that carries it and not on its descendants. React also does not correct the text. The user goes on seeing the server\'s value until something causes that text to change.',
          'So apply this test: **if the user saw the server\'s value for the whole visit, would that be fine?** For a "generated at" line, yes. For our order date, no: the customer in Kolkata would read 14 March, with no error to tell you. Suppression would close the ticket and keep the bug.'
        ]
      },
      {
        title: 'check the cache, and limit the damage',
        body: [
          'Sometimes both renders are right and the HTML belongs to someone else. If a CDN stores the orders page under its path only, the first visitor\'s version goes to everyone.',
          { figure: 'cdn' },
          'Treat this as more than a display bug. Today it is a currency. With a slightly different page it is somebody\'s name and address. Pages with personal content should not be stored in a shared cache at all. Pages that vary by a small set of choices, such as currency or language, can be cached once per choice.',
          'Finally, place Suspense boundaries around independent parts of the page. They will not prevent the next mismatch, but they turn "the whole page flashed" into "one card was redrawn".',
          { figure: 'blast' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The triage order, in one list' },
      { ordered: ['Confirm the scope: which route, which release, what share of visits.', 'Group the affected visits by country, hour, language, cookies and cache status.', 'Form one theory about one hidden input.', 'Reproduce it with a production build, `TZ=UTC` on the server and that one input changed in the browser.', 'Read the diff in the development build with the same settings.', 'Fix the input: make it explicit, send it to the server, or delay it until after hydration.', 'Add a test that runs in a different time zone and language, and watch the error count for the route after the release.'] },
      { callout: { kind: 'version', paras: ['The single message with a diff arrived in React 19. React 19 also skips unexpected tags that extensions add to `<head>` and `<body>`, so those cause fewer errors than before. The Next.js documentation describes a newer option for browser-only content, `use(browser())` inside a Suspense boundary, with React 19.3. Verify what your versions support.'] } }
    ],
    staffIntro: 'A staff-level answer fixes this page and then makes the whole category rare. It has four parts: remove the hidden inputs, treat mismatches as a measured signal, decide personal values on the server, and handle the cache as part of the design.',
    staffPoints: [
      { title: 'Make the hidden input impossible to forget', body: [
        'One corrected date does not help the next developer. Give the codebase a single `formatDate` helper that **requires** a locale and a time zone, so that leaving them out is a type error. Then add a lint rule that rejects `toLocaleString()`, `toLocaleDateString()` and `toLocaleTimeString()` in components.',
        'Do the same for storage. A small hook that returns a neutral value during hydration and the stored value afterwards is easier to use than to misuse. People then stop reading `localStorage` in a render because the right way is also the short way.',
        { callout: { kind: 'staff', paras: ['Decide what a date *means* before you format it. A delivery date belongs to the destination. An "order placed" time may belong to the reader. Many time zone bugs are product questions that nobody asked.'] } }
      ] },
      { title: 'Count mismatches like any other product metric', body: [
        'React recovers, so nobody files a ticket, and the cost stays invisible. Send recoverable errors to your tracker with the route and the release, and chart them as a share of visits. A jump right after a release points at the change that caused it.',
        'Choose a limit per route and alert on it. Zero is not a realistic goal, because extensions will always produce some noise. A steady low line is healthy. A step upwards is not.',
        { callout: { kind: 'staff', paras: ['`hydrateRoot` accepts an `onRecoverableError` function for exactly this. Frameworks usually call `hydrateRoot` for you, so check how yours exposes these errors and whether your tracker already collects them.'] } }
      ] },
      { title: 'Decide personal values once, on the server', body: [
        'Language, currency and experiment group are often worked out twice: once from request headers on the server, and once from `navigator` or storage in the browser. Two decisions will sooner or later disagree. Decide on the server, pass the result down as a prop, and let the browser use what it was given.',
        'An experiment is the sharpest example. If the server puts a visitor in group A and the browser script picks B, the user sees the page change, and your results include people who saw both versions.'
      ] },
      { title: 'Design the page and its cache together', body: [
        'Reading a cookie while rendering makes the output specific to that visitor. This is a caching decision, even though it looks like a formatting one. State the options openly: a shared page with a two-pass local time, one copy per currency, or no shared caching.',
        'For a public product page, a shared copy and a small text change after loading is usually the better trade. For an orders page behind a login, the content is personal already, so render it per request and use the cookie. The answer follows from the page, not from a general rule.'
      ] }
    ],
    walks: [
      { label: 'OrderDate.jsx: the bug, in one line', lang: 'jsx',
        code: `// OrderDate.jsx: correct on every developer's laptop
export function OrderDate({ iso }) {
  return <time dateTime={iso}>{new Date(iso).toLocaleDateString('en-GB')}</time>;
}

// server, TZ=UTC             -> 14/03/2026
// browser, Asia/Kolkata      -> 15/03/2026`,
        notes: [
          'The prop `iso` is the same on both sides, for example `2026-03-14T20:30:00Z`. Nothing is wrong with the data.',
          'Whoever wrote this remembered the language and forgot the time zone. `toLocaleDateString` can take both, and whichever you leave out is looked up on the machine that runs the code. With no arguments at all, a visitor whose browser is set to another language would see a mismatch at any hour.',
          'That is useful in triage. Errors in only some hours suggest the zone. Errors all day long for one language suggest the locale.'
        ] },
      { label: 'formatDate.ts: a helper that refuses to guess', lang: 'ts',
        code: `// formatDate.ts: both settings are required, so neither can be forgotten
type Where = { locale: string; timeZone: string };

export function formatDate(iso: string, { locale, timeZone }: Where) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone
  }).format(new Date(iso));
}

formatDate('2026-03-14T20:30:00Z', { locale: 'en-GB', timeZone: 'UTC' });
// '14 March 2026' on every machine`,
        notes: [
          'The function takes everything it needs as arguments. Given the same arguments, the server and the browser return the same text.',
          'Because the second parameter has no default, TypeScript reports every call that leaves it out. A default would bring the hidden input back quietly.',
          'One small caution remains. The exact punctuation of formatted dates comes from language data that ships with Node and with each browser, and it can differ slightly between versions. For text that must match exactly, prefer simple formats and keep Node up to date.'
        ] },
      { label: 'LocalTime.jsx: agree first, then show local time', lang: 'jsx',
        code: `// LocalTime.jsx: two-pass rendering without an effect
'use client';
import { useSyncExternalStore } from 'react';
import { formatDate } from './formatDate';

const noSubscription = () => () => {};
const useHydrated = () => useSyncExternalStore(
  noSubscription,
  () => true,   // in the browser, after hydration
  () => false   // on the server, and while hydrating
);

export function LocalTime({ iso, locale }) {
  const hydrated = useHydrated();
  const timeZone = hydrated
    ? Intl.DateTimeFormat().resolvedOptions().timeZone
    : 'UTC';
  return <time dateTime={iso}>{formatDate(iso, { locale, timeZone })}</time>;
}`,
        notes: [
          '`useSyncExternalStore` accepts a third function, the server snapshot. React uses it on the server and again while hydrating, so both renders see `false` and both write the UTC date.',
          'Once hydration is finished, React uses the second function, gets `true` and renders again with the browser\'s time zone. The date is now allowed to change, because the comparison is over.',
          'You will also meet a version with `useState(false)` and an effect that sets it to `true`. It does the same job. This one has the small advantage that a component added later, by a click for example, shows local time in its first render.',
          'The `locale` still comes in as a prop. The server decided it, so the browser does not decide again.'
        ] },
      { label: 'OrdersPage.jsx: let the server know the time zone', lang: 'jsx',
        code: `// app/orders/page.jsx: Next.js App Router, rendered for each request
import { cookies } from 'next/headers';

export default async function OrdersPage() {
  const saved = (await cookies()).get('tz')?.value;
  const timeZone = isKnownZone(saved) ? saved : 'UTC';
  const orders = await getOrders();
  return <OrderList orders={orders} timeZone={timeZone} locale="en-GB" />;
}

function isKnownZone(zone) {
  if (!zone) return false;
  try { new Intl.DateTimeFormat('en-GB', { timeZone: zone }); return true; }
  catch { return false; }
}`,
        notes: [
          'A small script in the browser saves `Intl.DateTimeFormat().resolvedOptions().timeZone` in a cookie called `tz`. From the second visit onwards, the server renders in the user\'s own zone and there is no change after loading.',
          'The first visit has no cookie, so it falls back to UTC on both sides. `OrderList` must use the `timeZone` prop it receives and must not ask the browser, or the mismatch returns.',
          'A cookie is user input. `isKnownZone` checks it, because an unknown zone makes `Intl.DateTimeFormat` throw, and one damaged cookie would then break the page.',
          'Reading cookies makes this route render on every request. For an orders page that is right. For a public page, use the previous unit instead.'
        ] },
      { label: 'orders.spec.ts: a browser that is not in your office', lang: 'ts',
        code: `// orders.spec.ts: Playwright, run against a build started with TZ=UTC
import { test, expect } from '@playwright/test';

test.use({ timezoneId: 'Asia/Kolkata', locale: 'en-IN' });

test('an order from late evening UTC hydrates cleanly', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });

  await page.goto('/orders/order-placed-at-2030-utc');
  await page.getByRole('button', { name: 'Track order' }).click();

  expect(problems).toEqual([]);
});`,
        notes: [
          'The two settings on the `test.use` line are the point of this test. They make the browser differ from the server in the way that real users do.',
          'The order in the test was placed at 20:30 UTC. An order from noon would pass with the bug still in place, so choose data that crosses midnight.',
          'Clicking a button before checking makes sure that hydration has really happened. A test that only reads the text could finish while the page is still plain HTML.'
        ] }
    ],
    demos: [
      {
        title: 'Mismatch lab',
        intro: 'The server is in UTC with language en-US. Set up a visitor, choose how the date is written, and see whether the two renders agree. The dates are formatted live by your browser.',
        markup: `<div class="demo-controls"><label>Visitor's time zone <select class="hm-tz"><option value="UTC">UTC</option><option value="America/New_York">America/New_York</option><option value="Asia/Kolkata" selected>Asia/Kolkata</option><option value="Australia/Sydney">Australia/Sydney</option></select></label>
          <label>Visitor's language <select class="hm-loc"><option>en-US</option><option>en-GB</option><option>de-DE</option></select></label>
          <label>How the date is written <select class="hm-fix"><option value="none">toLocaleDateString()</option><option value="fixed">fixed locale and UTC</option><option value="cookie">zone and language from a cookie</option><option value="two">two-pass rendering</option><option value="suppress">suppressHydrationWarning</option></select></label>
          <label>Order placed on 14 March at (UTC) <input class="hm-hour" type="range" min="0" max="23" value="20"></label>
          <label class="hm-check"><span><input class="hm-bound" type="checkbox"> Suspense boundary around the order list</span></label></div>
          <div class="demo-stage"><table><tbody class="hm-rows"></tbody></table><div class="hm-page"></div></div><p class="demo-readout hm-read" aria-live="polite"></p>`,
        css: '.hm-page{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:12px}.hm-region{border:2px solid #4ade80;border-radius:8px;padding:6px 10px;font-size:.9rem}.hm-region.is-bad{border-color:#f87171}.hm-region b{display:block}.hm-check{align-self:center}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fmt = (hour, locale, timeZone) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }).format(new Date(Date.UTC(2026, 2, 14, hour, 30)));
          const advice = {
            fixed: 'Both renders use the same explicit settings, so they always agree. Everybody sees the UTC date.',
            cookie: 'The server knew the visitor\'s settings, so the first paint is already local. The page can no longer be one shared cached copy.',
            two: 'The renders agree on the UTC date, and the local date arrives one render later.'
          };
          function draw() {
            const tz = $('.hm-tz').value, loc = $('.hm-loc').value, fix = $('.hm-fix').value, hour = Number($('.hm-hour').value);
            const serverText = fmt(hour, 'en-US', 'UTC'), localText = fmt(hour, loc, tz);
            const html = fix === 'cookie' ? localText : serverText;
            const first = fix === 'fixed' || fix === 'two' ? serverText : localText;
            const same = html === first, error = !same && fix !== 'suppress';
            const end = fix === 'two' ? localText : fix === 'suppress' ? html : first;
            const row = (a, b) => G.el('tr', {}, G.el('th', { scope: 'row' }, a), G.el('td', {}, b));
            G.put($('.hm-rows'), row('Order placed', '14 March, ' + String(hour).padStart(2, '0') + ':30 UTC'), row('Server HTML', html), row('First browser render', first), row('What the visitor ends up with', end));
            const bound = $('.hm-bound').checked;
            G.put($('.hm-page'), ['Header', 'Order list', 'Recommendations'].map(n => { const bad = error && (!bound || n === 'Order list'); return G.el('div', { class: 'hm-region' + (bad ? ' is-bad' : '') }, G.el('b', {}, n), bad ? 'rebuilt in the browser' : 'server HTML kept'); }));
            G.put($('.hm-read'), fix === 'suppress' ? (same ? 'The two happen to agree, so there was nothing to suppress.' : 'No error is reported, and the visitor keeps reading the server\'s text, "' + html + '". Their own date is "' + localText + '".')
              : error ? 'Mismatch. ' + (bound ? 'Only the order list is rebuilt.' : 'There is no boundary, so the whole page is rebuilt.')
              : fix === 'none' ? 'No mismatch for this visitor and this hour. The bug is still in the code.' : advice[fix]);
          }
          ['.hm-tz', '.hm-loc', '.hm-fix', '.hm-hour', '.hm-bound'].forEach(s => $(s).addEventListener('input', draw));
          draw();
        },
        read: 'Move the hour from 18 back to 17 for a visitor in Kolkata. One hour makes the error vanish, which is what "cannot reproduce" usually means.'
      },
      {
        title: 'Whose page is in the cache?',
        intro: 'Asha pays in euros and Ben pays in rupees. Choose what the CDN uses as its cache key, then send visits in any order.',
        markup: `<div class="demo-controls"><label>Cache key <select class="hc-key"><option value="path">path only</option><option value="currency">path and currency</option><option value="none">do not store this page</option></select></label>
          <button type="button" class="hc-asha">Asha visits</button><button type="button" class="hc-ben">Ben visits</button><button type="button" class="hc-clear">Empty the cache</button></div>
          <div class="demo-stage"><p class="hc-store"></p><table><thead><tr><th scope="col">Visit</th><th scope="col">CDN</th><th scope="col">HTML received</th><th scope="col">Browser renders</th><th scope="col">Result</th></tr></thead><tbody class="hc-rows"></tbody></table></div><p class="demo-readout hc-read" aria-live="polite"></p>`,
        css: '.hc-rows .is-bad td{color:var(--bad)}',
        js(root, G) {
          const $ = s => root.querySelector(s), price = { EUR: '€40', INR: '₹3,600' };
          let cache = {}, rows = [];
          function draw(note) {
            const keys = Object.keys(cache);
            G.put($('.hc-store'), 'Stored pages: ' + (keys.length ? keys.map(k => k + ' = ' + cache[k]).join(', ') : 'none'));
            G.put($('.hc-rows'), rows.slice(-5).map(r => G.el('tr', { class: r.bad ? 'is-bad' : null }, G.el('th', { scope: 'row' }, r.who), G.el('td', {}, r.hit), G.el('td', {}, r.html), G.el('td', {}, r.own), G.el('td', {}, r.bad ? 'mismatch' : 'match'))));
            G.put($('.hc-read'), note);
          }
          function visit(who, currency) {
            const mode = $('.hc-key').value, key = mode === 'path' ? '/orders' : '/orders + ' + currency;
            const hit = mode !== 'none' && key in cache, html = hit ? cache[key] : price[currency];
            if (!hit && mode !== 'none') cache[key] = html;
            const bad = html !== price[currency];
            rows.push({ who, hit: hit ? 'hit' : 'miss', html, own: price[currency], bad });
            draw(bad ? who + ' received a page made for somebody else.' : hit ? who + ' received a stored copy, and it was the right one.' : 'The server rendered a page for ' + who + '.');
          }
          function clear() { cache = {}; rows = []; draw('The cache is empty. Send two different visitors.'); }
          $('.hc-asha').addEventListener('click', () => visit('Asha', 'EUR'));
          $('.hc-ben').addEventListener('click', () => visit('Ben', 'INR'));
          $('.hc-clear').addEventListener('click', clear);
          $('.hc-key').addEventListener('change', clear);
          clear();
        },
        read: 'With the path as the only key, the first visitor after each deploy decides who sees the error. That is a very hard pattern to spot from the reports alone.'
      }
    ],
    mistakes: [
      { wrong: 'It only happens in production, so the production build must be broken.', right: 'The code behaves the same. What differs is the inputs: on your laptop the server and the browser share a clock, a time zone and a language.' },
      { wrong: 'React recovers by itself, so we can ignore the error.', right: 'The user sees a flash and waits longer, because the browser repeats the server\'s work. React\'s documentation says to fix these errors like any other bug.' },
      { wrong: 'I check `typeof window !== "undefined"` in the render, so the server is safe.', right: 'The check gives one answer on the server and another in the first browser render, which creates the mismatch. Render a neutral value and switch after hydration.' },
      { wrong: 'Add `suppressHydrationWarning` to the page wrapper and the errors go away.', right: 'It covers one element, not the tree below it, and it does not correct the text. Use it on a single element whose server value would be fine to keep.' },
      { wrong: 'A Suspense boundary fixes hydration errors.', right: 'It limits how much is rebuilt. The mismatch and the error report remain until both renders receive the same input.' },
      { wrong: 'CDN settings belong to another team and cannot break a React page.', right: 'A shared cache can hand one visitor\'s HTML to another. Vary the cache key by what the page depends on, and keep personal pages out of shared caches.' },
      { wrong: 'Turn off server rendering for the orders page and close the ticket.', right: 'That removes the comparison along with the fast first paint, for everybody. Keep it for widgets that cannot run on a server, such as a map.' },
      { wrong: 'The error count dropped after the release, so we are finished.', right: 'Wait for a full day, because time zone bugs follow the clock, and compare the same countries and hours as before. Then keep a test in another time zone and an alert on the error rate for the route.' }
    ],
    say: [
      'Hydration is React running my components in the browser and matching the result to the HTML that the server sent. The first client render has to agree with that HTML. If it does not, React rebuilds that part in the browser, up to the nearest Suspense boundary, so the user sees a flash and a slower page.',
      'When only some users see it in production, I look for an input that differs between the server and those users. On my laptop both sides are one machine, so time zone and language always agree. I group the reports by country, hour, language, cookies and cache status. If the errors come from India for orders placed late in the evening UTC, I suspect a date formatted in the local zone.',
      'I reproduce that with a production build running in UTC and the browser set to Kolkata, changing one thing at a time. Then I fix the input. Either I pass an explicit locale and time zone, or I send the user\'s zone to the server in a cookie, or I render the UTC value first and switch after hydration. I use suppressHydrationWarning only when keeping the server\'s text would be fine.',
      'To stop it coming back, I would add a formatting helper that requires a time zone, a browser test in another zone, and an alert on recoverable errors per route.'
    ],
    follow: [
      ['Does putting the time zone in a cookie hurt caching?', 'Yes, if the page was shared before. The HTML now depends on the visitor, so a single stored copy would be wrong for most people. For an orders page behind a login nothing is lost, because it was never safe to share. For a public page I would keep one cached copy in UTC and switch to local time after hydration, accepting a small text change.'],
      ['How is this different from a slow page or a layout shift?', 'It can cause both. When React rebuilds a region, the browser repeats work, and content may move if the new version has a different size. The cause is different, though, so the usual remedies such as smaller images will not help. Check the recoverable errors for the route before you start tuning. If they line up with the slow visits, fix the mismatch first.'],
      ['How do you handle a theme that is stored in `localStorage`?', 'The server cannot read it, so rendering a sun or a moon from storage will not match. A cookie lets the server render the right theme, at the price of per-visitor HTML. The usual alternative is a tiny inline script that sets a class on `<html>` before the first paint, with `suppressHydrationWarning` on that one element. Icons that depend on the theme can be chosen in CSS, so React renders the same elements either way.'],
      ['What if the difference comes from a browser extension?', 'You cannot control it, so aim not to be alarmed by it. The sign is an attribute or element that your code never writes, reported from many routes. React 19 skips unexpected tags in the head and body, which removes many of these errors. For an attribute on `<body>`, suppressing on that element is reasonable. Filter the known patterns in your tracker, but keep counting them so that you notice a change.'],
      ['When would you skip server rendering for a component?', 'When it cannot produce anything useful there: a map, a canvas editor or a chart that measures its container. In Next.js, a dynamic import with `ssr: false` inside a Client Component does this. The user sees a placeholder until the JavaScript arrives, and search engines may see no content, so reserve a fixed space and keep important text outside it. It is a poor answer to a wrongly formatted date.'],
      ['Could invalid HTML cause this too?', 'Yes. If you put a `<div>` inside a `<p>`, the browser moves it while parsing, so the page no longer has the structure React expects. That kind of mismatch happens for every user, not for some, which makes it easy to tell apart. Development builds warn about it, and an HTML validator in CI finds it cheaply.']
    ],
    quiz: [
      ['An order was placed at 03:00 UTC on 14 March. The server formats the date in UTC. Does a visitor in New York see a mismatch?', 'Yes. New York is 4 hours behind UTC on that date, so it is 23:00 on 13 March there. The server says the 14th and the browser says the 13th.'],
      ['A component renders `{Math.random() > 0.5 ? <A /> : <B />}` on a server-rendered page. What share of visits mismatch?', 'About half. The two renders draw random numbers independently, and they disagree half of the time. Choose once on the server and pass the result down as a prop.'],
      ['The error appears in every country, at every hour, but only for browsers set to German. What do you suspect?', 'The locale. A number or a date is formatted without an explicit language, so the server writes `1,299.00` and the browser writes `1.299,00`. The time zone would show an hourly pattern.'],
      ['A price widget mismatches. It sits inside its own Suspense boundary. The header has an open menu. Does the menu close?', 'No. React rebuilds only the region inside the nearest boundary, and the header is outside it. Without that boundary the whole page would be rebuilt.'],
      ['A colleague adds `suppressHydrationWarning` to the order date and the errors stop. The visitor in Kolkata now reads "14 March". Is that right?', 'No. Their local date is 15 March. React does not correct suppressed text, so the wrong value stays and you have lost the error that revealed it.'],
      ['You set the browser to Kolkata and load an order from 10:00 UTC. There is no error. Have you disproved the time zone theory?', 'No. At 10:00 UTC it is 15:30 on the same date in Kolkata, so both sides agree. Try an order from after 18:30 UTC.'],
      ['Errors begin at a random moment after each deploy, on a page that shows prices in the visitor\'s currency. Reloading does not help. Where do you look?', 'The CDN. After a deploy the cache is empty, and the first visitor\'s currency is stored for everyone. Look at the cache status header and at what the key contains.'],
      ['A component uses `useHydrated()` and returns `null` until it is true. Is there a mismatch, and is there a cost?', 'No mismatch, because both first renders return nothing. The cost is that the content is missing from the server\'s HTML, so it appears late and may push other content down. A neutral version of the same size is better.']
    ],
    takeaways: [
      'Hydration needs the first browser render to produce the same output as the server render.',
      'A mismatch comes from a hidden input: time zone, locale, storage, randomness, a cached page or an extension.',
      'Development hides these bugs because the server and the browser are the same machine.',
      'Group the error reports by country, hour, language, cookies and cache status before you read any code.',
      'Reproduce with a production build in UTC and a browser in another time zone, changing one input at a time.',
      'Fix the input by making it explicit, sending it to the server, or waiting until hydration is finished.',
      'Use `suppressHydrationWarning` only on a single element whose server value would be fine for the whole visit.',
      'A Suspense boundary limits how much of the page React rebuilds, but it does not remove the mismatch.',
      'Personal HTML does not belong in a shared cache, and varied HTML needs a cache key that includes what it varies by.'
    ],
    related: ['zustand-cross-user-ssr-leak', 'use-client-bundle-bloat', 'app-router-rendering', 'dates-time-zones', 'cdn-cache-key'],
    staff: [
      'Remove hidden inputs for good: one `formatDate` helper that requires a locale and a time zone, plus a lint rule against `toLocaleString()` in components.',
      'Count recoverable hydration errors per route and release, and alert on a jump after a deploy.',
      'Decide locale, currency and experiment group once on the server, and pass the result down.',
      'Design the page and its cache together: personal HTML stays out of shared caches, and varied HTML needs the right cache key.'
    ],
    sources: [
      ['React Docs: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React Blog: React 19 (hydration error diffs)', 'https://react.dev/blog/2024/12/05/react-19'],
      ['Next.js Docs: Text content does not match server-rendered HTML', 'https://nextjs.org/docs/messages/react-hydration-error']
    ],
    portal: {
      good: [
        'A mismatch means the first browser render differs from the server HTML. For some users, that points to time zone, locale, storage, extensions or a cached page.',
        'Group the reports, reproduce with `TZ=UTC` and another browser time zone, then make the input explicit or delay it until after hydration.'
      ],
      code: { lang: 'jsx', tags: ['react', 'ssr', 'hydration'], src: "const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);\nconst timeZone = hydrated ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';" }
    }
  });
})();
