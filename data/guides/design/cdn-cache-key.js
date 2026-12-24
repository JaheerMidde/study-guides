(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: a skier, the edge in Zurich, the origin in Oregon.
  const fr = (time, who, edge, origin, header, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(100, 46, who[0], 'd-bold d-mid')}${T(360, 46, 'edge in Zurich', 'd-bold d-mid')}${T(620, 46, 'origin in Oregon', 'd-bold d-mid')}
    ${B(12, 58, 176, 74, who[1], ...who[2])}${B(264, 58, 192, 74, edge[0], ...edge[1])}${B(532, 58, 176, 74, origin[0], ...origin[1])}${arrows}${T(360, 160, header, M + ' d-mid')}${T(360, 186, note, k + ' d-mid')}`;
  const toSkier = A('M262 95 H196', '-good'), toOrigin = A('M460 95 H526');

  registerGuide('cdn-cache-key', {
    schema: 2,
    id: 'cdn-cache-key', track: 'design', order: 4, level: 'Easy',
    title: 'What a CDN does, and how the cache key decides what gets shared',
    concepts: ['networking', 'caching', 'performance', 'security'],
    verified: '2026-12-24',
    goal: 'It has snowed all night. At seven in the morning thousands of people open the snow report of one ski resort on `snow.example` within a few minutes, and the server is far away. By the end of this guide you will know what a content delivery network does with those requests, what it uses to decide that two requests are the same, how one person can be shown the page of another, how one tracking code can destroy the cache, and how to check all of it.',
    question: ['What a CDN does, and how the cache key decides what gets shared.'],
    ask: [
      'What does a **CDN** do, and why is it faster?',
      'What is the **cache key**, and what belongs in it?',
      'What goes wrong when the key is **too narrow** or **too wide**?',
      'How do you keep the answers **fresh**, and how do you check what happened?'
    ],
    plain: 'A CDN keeps copies close to your visitors. It must decide when two requests may get the same copy. That decision is the cache key.',
    expects: [
      'That you explain distance with **round trips**, not only with "it is closer".',
      'That you name what is **in the key** and what changes the answer but is not in it.',
      'That you treat a shared personal answer as a **security** fault.',
      'That you can **calculate** what a tracking parameter does to the hit rate.',
      'That you check with **response headers** and not with hope.'
    ],
    words: [
      ['CDN', 'Content delivery network: many servers around the world that serve copies close to visitors.'],
      ['Edge location', 'One of those places, with servers and a cache.'],
      ['Origin', 'Your own server, where answers are made.'],
      ['Round trip time', 'The time for a message to go there and an answer to come back.'],
      ['Hit', 'The edge answers from its cache.'],
      ['Miss', 'The edge does not have it and asks the origin.'],
      ['Hit rate', 'The share of requests answered without going to the origin.'],
      ['Cache key', 'The text that decides which stored copy belongs to a request.'],
      ['Time to live (TTL)', 'How long a copy is fresh.'],
      ['Purge', 'Telling the CDN to drop copies before their time is over.'],
      ['Origin shield', 'One extra cache between all edges and your server.'],
      ['Request coalescing', 'Many equal requests wait for one trip to the origin.'],
      ['Cache poisoning', 'An attacker gets a harmful answer stored, and others receive it.'],
      ['Cache deception', 'An attacker gets a victim\'s private answer stored, and then reads it.']
    ],
    prereqs: [['http-caching-etag', 'Cache-Control, fresh and stale'], ['page-load', 'requests, round trips and TLS'], ['security-basics', 'what an attacker tries']],
    analogy: {
      title: 'the kiosks at the valley stations',
      paras: [
        'The ski resort prints the snow report in its office up on the mountain. It could hand it to everyone there, but they would all have to go up. So it puts printed copies in kiosks at each valley station. A skier takes one at the nearest kiosk, at once. When a kiosk has none, or its copy is too old, the kiosk fetches one from the office.',
        'The kiosk sorts copies by label. "Report for Gentian, German" is one shelf. If the label says only "Report for Gentian", a French skier may get the German sheet. If a copy has a name written on it, the next person gets the letter of a stranger. If each skier\'s ticket number is part of the label, every shelf holds one sheet for one person, and the kiosk is useless.'
      ]
    },
    figures: [
      {
        id: 'distance', viewBox: '0 0 720 236', title: 'Three round trips, near or far',
        desc: 'Bars drawn to scale for the time until the report starts to arrive on a new HTTPS connection. Directly from Oregon: three round trips of 150 milliseconds, 450 milliseconds. From the edge in Zurich, hit: three round trips of 10 milliseconds, 30 milliseconds. From the edge with a miss: 30 plus one trip of 150 from the edge to Oregon, 180 milliseconds.',
        caption: 'Drawn to scale. Connection, TLS and request are **three** round trips: from far away 450 ms, from nearby **30 ms**.',
        svg: `${[['no CDN', [['150', 150], ['150', 150], ['150', 150]], 'f-red', '450 ms'], ['edge, hit', [['', 10], ['', 10], ['', 10]], 'f-green', '30 ms'], ['edge, miss', [['', 10], ['', 10], ['', 10], ['to Oregon: 150', 150]], 'f-yellow', '180 ms']].map(([n, parts, c, sum], i) => { const y = 24 + i * 58; let x = 130; return `${T(12, y + 19, n, 'd-bold')}${parts.map(([l, ms]) => { const w = ms * 1.15, r = R(x, y, w, 28, c) + (l ? T(x + w / 2, y + 19, l, s0 + ' d-mid') : ''); x += w; return r; }).join('')}${T(x + 10, y + 19, sum, 'd-bold')}`; }).join('')}${T(12, 214, 'skier in the Alps · edge in Zurich 10 ms away · origin in Oregon 150 ms away (assumed)', S)}`
      },
      {
        id: 'shield', viewBox: '0 0 720 250', title: 'Edges, shield and origin',
        desc: 'Three edge locations on the left, one origin shield in the middle and the origin server on the right. A miss at any edge goes to the shield first. Only a miss at the shield reaches the origin.',
        caption: 'Without a shield, **every edge** asks the origin for itself. With one, the origin is asked **once**.',
        svg: `${['edge Zurich', 'edge Vienna', 'edge Lyon'].map((n, i) => B(12, 14 + i * 70, 170, 50, 'f-blue', [n, s0]) + A(`M186 ${39 + i * 70} L296 ${109}`)).join('')}${B(302, 80, 150, 60, 'f-purple', ['origin shield', 'd-bold'], ['one extra cache', S])}${A('M456 110 H526')}${B(532, 80, 176, 60, 'f-green', ['origin server', 'd-bold'], ['Oregon', S])}${T(360, 232, 'three misses at the edges: one request at the origin', 'd-small d-good d-mid')}`
      },
      {
        id: 'key', viewBox: '0 0 720 210', title: 'What can go into the key',
        desc: 'A request is cut into parts: method, host, path, query, headers and cookies. Method, host and path are in the key. Query parameters, headers and cookies are in the key only if chosen, or by the default of the provider.',
        caption: 'Every part that **changes the answer** must be in the key. Every part that does not should stay out.',
        svg: `${[['method', 'GET', 'f-green'], ['host', 'snow.example', 'f-green'], ['path', '/report/gentian', 'f-green'], ['query', 'unit=cm', 'f-yellow'], ['header', 'language: de', 'f-yellow'], ['cookie', 'session=…', 'f-red']].map(([n, v, k], i) => B(12 + i * 118, 46, 108, 66, k, [n, 'd-bold'], [v, S])).join('')}${T(180, 148, 'normally in the key', 'd-small d-good d-mid')}${T(478, 148, 'only if chosen', 'd-small d-warn d-mid')}${T(656, 148, 'almost never', 'd-small d-bad d-mid')}${L('M12 126 H354', '')}${L('M366 126 H590', '')}${L('M602 126 H710', '')}${T(360, 192, 'key: GET snow.example /report/gentian?unit=cm de', M + ' d-mid')}`
      },
      {
        id: 'leak', viewBox: '0 0 720 250', title: 'A key that is too narrow',
        desc: 'Marta opens the report while signed in. The origin writes hello Marta into the page. The edge stores it under a key that has no cookie. Jonas opens the same address a moment later and receives the page with hello Marta. Below: the repair is to keep personal answers private, or to fetch the greeting separately.',
        caption: 'The answer depended on a **cookie** that the key did not contain.',
        svg: `${B(12, 20, 176, 62, 'f-blue', ['Marta, signed in', s0], ['cookie: Marta', S])}${B(272, 20, 176, 62, 'f-purple', ['edge stores', s0], ['“hello Marta”', 'd-bold'])}${B(532, 20, 176, 62, 'f-green', ['origin', s0])}${A('M192 50 H266')}${A('M452 50 H526')}${B(12, 120, 176, 62, 'f-red', ['Jonas', s0], ['sees hello Marta', 'd-bold'])}${A('M268 100 L196 142', '-bad')}${T(300, 150, 'same key, stored copy', 'd-small d-bad')}${T(360, 226, 'repair: the shared page has no name; the greeting comes separately, private, no-store', 'd-small d-good d-mid')}`
      },
      {
        id: 'hitrate', viewBox: '0 0 720 262', title: 'One key, five hit rates',
        desc: 'Five bars drawn to scale for the simulation of 10,000 requests in 10 minutes with a lifetime of 30 seconds. Tracking code ignored: 99.8 per cent. Language reduced to three values: 99.4. Raw language header: 98.4. User-Agent in the key: 33.0. Tracking code in the key: 0.0.',
        caption: 'The same traffic. The only change is **what is in the key**.',
        svg: `${[['tracking code ignored', 99.8, '20', 'f-green'], ['language: 3 values', 99.4, '60', 'f-green'], ['raw Accept-Language', 98.4, '160', 'f-green'], ['User-Agent in key', 33.0, '6,703', 'f-orange'], ['tracking code in key', 0.0, '10,000', 'f-red']].map(([n, v, t, k], i) => { const y = 16 + i * 44; return `${T(12, y + 20, n, s0)}${R(180, y + 4, Math.max(2, +(v * 3.6).toFixed(1)), 24, k)}${T(180 + v * 3.6 + 10, y + 21, v.toFixed(1) + '%', 'd-bold')}${T(708, y + 21, t + ' trips', S + ' d-end')}`; }).join('')}${T(12, 250, 'simulated: 10,000 requests, 600 seconds, lifetime 30 seconds, one edge', S)}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 200', title: 'One report at the edge in Zurich',
      desc: 'Seven frames. Marta misses, the edge stores the report with a lifetime of 30 seconds. Jonas gets a hit. New snow arrives at the origin. At 7:00:40 Lea gets the stale report while the edge fetches the new one. The next visitor gets the new one. The ski patrol purges the report by its tag, and the next request is a miss.',
      svg: `<g class="step-frame" data-caption="Step 1: 07:00:00, Marta asks. The edge has nothing, so this is a miss. It fetches the report, 120 cm, and stores it.">${fr('07:00:00', ['Marta', 'f-blue', [['report: 120 cm', 'd-text']]], ['f-green', [['stores 120 cm', 'd-text'], ['fresh 30 s', S]]], ['f-grey', [['120 cm', 'd-text']]], 'Cache-Status: Demo; fwd=uri-miss; stored', 'a miss: one trip to Oregon', 'd-warn', toSkier + toOrigin)}</g>
        <g class="step-frame" data-caption="Step 2: 07:00:10, Jonas asks. The copy is 10 seconds old, so it is a hit. The origin is not asked.">${fr('07:00:10', ['Jonas', 'f-green', [['120 cm', 'd-text']]], ['f-green', [['120 cm', 'd-text'], ['age 10 s', S]]], ['f-grey', [['not asked', S]]], 'Demo; hit; ttl=20 · Age: 10', 'a hit: answered in Zurich', 'd-good', toSkier)}</g>
        <g class="step-frame" data-caption="Step 3: 07:00:35, new snow is measured: 140 cm. The edge does not know. Its copy is past its 30 seconds.">${fr('07:00:35', ['nobody', 'f-grey', [['', S]]], ['f-yellow', [['120 cm', 'd-text'], ['stale', S]]], ['f-blue', [['140 cm', 'd-bold'], ['measured', S]]], 'max-age=30, stale-while-revalidate=60', 'stale, but may be served for 60 s more', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: 07:00:40, Lea asks and gets the old report at once. The edge fetches the new one in the background.">${fr('07:00:40', ['Lea', 'f-yellow', [['120 cm', 'd-text']]], ['f-yellow', [['120 cm', 'd-text'], ['fetching new', S]]], ['f-blue', [['140 cm', 'd-text']]], 'Demo; hit; ttl=-10', 'the visitor does not wait', 'd-warn', toSkier + toOrigin)}</g>
        <g class="step-frame" data-caption="Step 5: 07:00:41, the next skier gets 140 cm, a hit again.">${fr('07:00:41', ['Nils', 'f-green', [['140 cm', 'd-text']]], ['f-green', [['140 cm', 'd-text'], ['new copy', S]]], ['f-grey', [['not asked', S]]], 'Demo; hit; ttl=29', 'the new report is at the edge', 'd-good', toSkier)}</g>
        <g class="step-frame" data-caption="Step 6: 07:05, the ski patrol corrects the report to 160 cm and purges by the tag resort-gentian. Every copy with that tag is dropped.">${fr('07:05:00', ['ski patrol', 'f-blue', [['purges the tag', 'd-text']]], ['f-grey', [['dropped', S]]], ['f-blue', [['160 cm', 'd-bold']]], 'purge tag: resort-gentian', 'no need to wait for the lifetime', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 7: the next request is a miss and brings 160 cm. Then hits again.">${fr('07:05:01', ['Marta', 'f-green', [['160 cm', 'd-text']]], ['f-green', [['stores 160 cm', 'd-text']]], ['f-grey', [['160 cm', 'd-text']]], 'Demo; fwd=uri-miss; stored', 'a miss once, then hits', 'd-good', toSkier + toOrigin)}</g>`
    }],
    bigPicture: [
      'A CDN is a chain of caches that you rent. Your visitor\'s request goes to a nearby edge location first. If the edge has a fresh copy under the right **key**, it answers. If not, it asks further on, at last your server, and often keeps the answer for the next person.',
      { figure: 'distance' },
      'Two good things follow: a shorter way for the visitor, and far fewer requests for your server. One danger follows too: what is stored once is given to **everybody** who matches the key.'
    ],
    stepsIntro: ['The site is `snow.example`. The page `/report/gentian` shows the snow depth at the Gentian resort. It is read by everyone at once on a snowy morning, changes a few times an hour, and may be a minute old. The origin server stands in Oregon, and the skiers are in the Alps. The examples use a small simulated CDN written in JavaScript, shown in the code further down.'],
    steps: [
      {
        title: 'count the distance in round trips',
        body: [
          'Light in a glass fibre travels about 200,000 km per second. Oregon is about 9,000 km from the Alps, so a round trip takes **at least** 90 ms. Real routes are longer, so assume 150 ms here.',
          'A new HTTPS connection needs one round trip to open the TCP connection, one for TLS 1.3, and one for the request: three. Directly to Oregon that is 450 ms before the first byte arrives. To an edge in Zurich 10 ms away, it is 30 ms.',
          'On a miss the edge still has to go to Oregon. It usually keeps a connection open to the origin, so it pays one round trip, not three: 30 + 150 = 180 ms. Even a miss can be quicker than no CDN.',
          'The CDN also takes on work: it ends the TLS connection near the visitor, can compress the answer and absorbs sudden traffic. The price is one more system that can be wrong, and one that reads your traffic.'
        ]
      },
      {
        title: 'follow a miss, a hit and the crowd',
        body: [
          'The first request at an edge is a **miss**. The next ones, while the copy is fresh, are **hits**. Step through one report.',
          { stepper: 'life' },
          'At 07:00 thousands ask at once. Suppose the copy has just expired and 500 requests arrive while the origin takes half a second. Without care, all 500 go to Oregon. With **request coalescing**, one goes and the others wait for its answer. Cloudflare calls it a cache lock, Amazon CloudFront request collapsing.',
          'Coalescing works at one edge location. With 100 locations you still send up to 100 requests. An **origin shield** is one extra layer: all edges ask the shield, and only the shield asks you. Cloudflare calls a similar idea Tiered Cache.',
          { figure: 'shield' },
          'A warning: waiting requests must never receive an answer that may not be shared. A private page that happens to be asked twice at once must be fetched twice. Test this in your own setup.'
        ]
      },
      {
        title: 'see what the key is made of',
        body: [
          'The CDN cannot read your mind. It looks at the request and builds a **key**: a text such as `GET snow.example /report/gentian`. Two requests with the same key get the same copy. Everything that is not in the key is treated as if it did not matter.',
          { figure: 'key' },
          'The key can hold the method, the host, the path, chosen query parameters, chosen headers and chosen cookies. Defaults differ much between providers, so read them for yours.',
          { table: { title: 'Two providers, as their documentation says in December 2026', head: ['Question', 'Cloudflare', 'Amazon CloudFront'], rows: [['Default key', 'whole URL with query string, and a few headers', 'distribution domain and path only'], ['Cached by default', 'files by extension, not HTML or JSON', 'what the cache policy lifetimes allow'], ['`Vary` from the origin', 'ignored (except `Accept-Encoding`) unless set up in Cache Rules', 'the cache policy decides the key'], ['`private`, `no-store`', 'respected when origin cache control is on (default on Free to Business)', 'overridden if the minimum TTL is above 0'], ['`Set-Cookie` answers', 'not cached when origin cache control is on', 'with cookies forwarded, stored and sent on hits'], ['Coalescing and shield', 'cache lock, Tiered Cache', 'request collapsing, Origin Shield'], ['Purge', 'by URL, by `Cache-Tag`', 'by path, by cache tag']], note: 'Check the current pages before you rely on a line.' } },
          'Read the rows on `private` and `Set-Cookie` twice. A header that protects you with one provider may not protect you with another setting.'
        ]
      },
      {
        title: 'prevent the leak of a key that is too narrow',
        body: [
          'Suppose the report greets signed-in skiers: "Hello Marta, your favourite run is open." The key has no cookie in it.',
          { figure: 'leak' },
          'Marta\'s request made the copy, so Jonas gets the greeting meant for Marta. In a shop it would be an address or an order. This is a **security incident**, not a small bug.',
          'Prevent it in this order. First, keep personal parts **out of the shared page**: the public report is cached, and the greeting comes from a second request with `Cache-Control: private, no-store`. Second, send `private` or `no-store` on every personal answer, and check that your CDN obeys it. Third, if a cookie really changes a public page, such as the unit of measure, put exactly that cookie in the key, normalised to a few values.',
          'Be careful with a session cookie in the key. Every user then has a copy of their own: nothing is shared and the personal pages lie in a cache all over the world. Usually you should not cache them at all.',
          'What about **signed-in users** as a whole? The files of the app, pictures and public data can be shared by everyone, signed in or not. Only the few personal parts need their own requests. An edge function can check the session and then hand out a shared copy, for example of a members\' map, but then the check must run before the cache answers, on every request.',
          'Watch `Set-Cookie` as well. If an answer with a session cookie is stored, other people may receive the cookie and be signed in as that person. Never send `Set-Cookie` on a cacheable answer.'
        ]
      },
      {
        title: 'keep a key that is too wide from killing the hit rate',
        body: [
          'The opposite error is a key with things that change nothing. A newsletter adds `?utm_id=` with a different code for each reader. The page is the same, but every code makes a new key.',
          'A simulation sent 10,000 requests for the report over 10 minutes, with a lifetime of 30 seconds, to one edge. When the code was **ignored**, only 20 trips went to the origin: a hit rate of 99.8%. With the code **in the key**, all 10,000 went to the origin: 0.0%.',
          { figure: 'hitrate' },
          'The `User-Agent` header is the other classic. There were 1,000 different values in the simulation, and the hit rate fell to 33.0%. In real traffic the list is much longer.',
          'Three tools help. **Choose** the query parameters that change the page and ignore the rest. **Sort** them, so that `?a=1&b=2` equals `?b=2&a=1`. **Normalise** headers: the raw language header had 8 values, and reducing them to `de`, `fr` and `en` cut the trips from 160 to 60.',
          '**`Vary` against the key.** `Vary` is a header from your origin that says "my answer depends on this request header". The key is what the CDN is set up to look at. They should agree. Do not expect `Vary` alone to protect you: some CDNs ignore it unless configured. A response with `Vary: *` is not shared.'
        ]
      },
      {
        title: 'keep copies fresh, and remove them',
        body: [
          'The report sends `Cache-Control: public, max-age=30, stale-while-revalidate=60`. For 30 seconds a copy is fresh. For 60 more it may be served while the edge fetches a new one, as in step 4 of the diagram. `stale-if-error` lets a copy be used when the origin fails.',
          'With the HTTP rules, `s-maxage` gives shared caches their own lifetime, but it also forbids serving stale. Cloudflare follows this when origin cache control is on: with `s-maxage`, `stale-while-revalidate` has no effect. Choose which of the two you need.',
          'For files that never change, use an address with a version or hash in it, such as `trail-map.4f2a.png`, and a long lifetime. For the report, **purge**. A purge by address removes one page. A purge by **tag** removes every answer that carried that tag, such as all pages that show this resort.',
          'A purge takes some time to reach every location, and it does not reach the browser cache. That is why browser lifetimes of HTML should be short, as in the guide "HTTP caching: Cache-Control, ETag and content-hashed assets".'
        ]
      },
      {
        title: 'defend the cache, and check what happens',
        body: [
          '**Cache poisoning** means that an attacker causes a harmful answer to be stored for others. It happens when the origin builds the answer from something that is not in the key, for example a header that the attacker can set. Defence: do not build pages from such headers, or add them to the key, or remove them at the edge. Do not store errors for long.',
          '**Cache deception** is the reverse: an attacker lures a signed-in victim to an address such as `/account/x.css`. If the origin answers with the account page and the CDN caches by the file ending, the attacker reads the copy. Defence: answer `404` for unknown paths, send `private, no-store` on account pages, and let the CDN check that the type matches the ending.',
          '**Edge functions** are small programs that run at the edge, such as Cloudflare Workers, CloudFront Functions or Lambda@Edge. They can rewrite the address, normalise headers or choose a version before the cache is asked. A mistake in them affects all visitors.',
          'To **check**, read the response headers. The standard `Cache-Status` header (RFC 9211) says what each cache did, for example `hit; ttl=20` or `fwd=uri-miss; stored`. Providers have their own, such as `CF-Cache-Status` and `X-Cache`. `Age` gives the seconds a copy has spent in caches. Use `curl -I` twice and compare.',
          { list: ['the hit rate, by requests and by bytes, for each kind of page', 'requests per second at the origin, and its errors', 'the time to the first byte at the edge and at the origin', 'how often stale copies are served'] }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Three questions for every page' },
      { ordered: ['Is the answer the same for everybody with the same key?', 'What changes it, and is that in the key, normalised?', 'How old may it be, and how do you remove it sooner?'] }
    ],
    staffIntro: 'A staff-level answer adds how the settings are kept safe over time.',
    staffPoints: [
      { title: 'Keep the key as code', body: [
        'Write the cache rules in a file, review them, and test them with two visitors and two languages before release. A rule changed in a dashboard is a change nobody reviews.'
      ] },
      { title: 'Treat a leak as an incident', body: [
        'If one user saw another\'s data, purge at once, turn off caching for that route, keep the logs and tell the people who handle data protection. The repair comes after. The guide "A Zustand store showed one customer another customer\'s cart" walks through such a day.',
        { callout: { kind: 'warn', paras: ['Purging does not remove copies from browsers that already have the page.'] } }
      ] },
      { title: 'Plan for the cold cache', body: [
        'A purge of everything sends all traffic to the origin at once. Purge by tag, and make sure the origin can take a burst. Keep `stale-if-error` for the hour when it fails.'
      ] },
      { title: 'Measure per route', body: [
        'One hit rate for the whole site hides the pages that matter. Images make the number look good while every page goes to the origin.'
      ] }
    ],
    walks: [
      { label: 'cdn.mjs: one edge location, small enough to read', lang: 'js',
        code: `// cdn.mjs: one edge location of a CDN, small enough to read
export function createCdn({ origin, now = Date.now, query = [], headers = [], cookies = [] }) {
  const store = new Map();                      // key -> { res, at, maxAge, swr, url }
  const pending = new Map();                    // key -> promise of a stored entry, or null

  function key({ method = 'GET', url, headers: h = {}, cookie = {} }) {
    const u = new URL(url);
    const q = query.filter(n => u.searchParams.has(n)).sort()
      .map(n => \`\${n}=\${u.searchParams.get(n)}\`).join('&');
    const extra = [...headers.map(n => \`\${n}=\${h[n] ?? ''}\`), ...cookies.map(n => \`\${n}=\${cookie[n] ?? ''}\`)];
    return [method, u.host, u.pathname + (q ? '?' + q : ''), ...extra].join(' ');
  }

  function lifetime(res) {
    const cc = res.headers['cache-control'] ?? '';
    if (/private|no-store|no-cache/.test(cc) || res.headers['set-cookie'] || res.status !== 200) return null;
    const num = name => Number(cc.match(new RegExp(\`(?:^|[ ,])\${name}=(\\\\d+)\`))?.[1] ?? NaN);
    const shared = num('s-maxage');
    const maxAge = Number.isNaN(shared) ? num('max-age') : shared;
    if (Number.isNaN(maxAge)) return null;
    // s-maxage forbids serving stale (RFC 9111), so it also switches stale-while-revalidate off
    return { maxAge, swr: Number.isNaN(shared) ? num('stale-while-revalidate') || 0 : 0 };
  }

  async function fill(k, req) {                 // ask the origin, store what may be stored
    const res = await origin(req);
    const life = lifetime(res);
    const entry = life && { res, at: now(), url: req.url, ...life };
    if (entry) store.set(k, entry);
    return { res, entry };
  }

  function shared(k, req) {                     // one trip to the origin per key
    if (!pending.has(k)) pending.set(k, fill(k, req).finally(() => pending.delete(k)));
    return pending.get(k);
  }

  const answer = (res, status, age) =>
    ({ ...res, headers: { ...res.headers, 'cache-status': \`Demo; \${status}\`, ...(age !== undefined && { age: String(age) }) } });

  return {
    key,
    async handle(req) {
      if (!['GET', 'HEAD'].includes(req.method ?? 'GET')) return answer(await origin(req), 'fwd=method');
      const k = key(req);
      const e = store.get(k);
      const age = e && Math.floor((now() - e.at) / 1000);
      if (e && age < e.maxAge) return answer(e.res, \`hit; ttl=\${e.maxAge - age}\`, age);
      if (e && age < e.maxAge + e.swr) {
        shared(k, req).catch(() => {});         // revalidate behind the visitor
        return answer(e.res, \`hit; ttl=\${e.maxAge - age}\`, age);
      }
      const waiting = pending.has(k);
      const { res, entry } = await shared(k, req);
      const why = e ? 'fwd=stale' : 'fwd=uri-miss';
      if (!waiting) return answer(res, \`\${why}\${entry ? '; stored' : ''}\`);
      if (entry) return answer(res, \`\${why}; collapsed\`);
      return answer((await fill(k, req)).res, why);   // never share what may not be stored
    },
    purge(url) { for (const [k, e] of store) if (e.url === url) store.delete(k); },
    purgeTag(tag) {
      for (const [k, e] of store) if ((e.res.headers['cache-tag'] ?? '').split(',').includes(tag)) store.delete(k);
    }
  };
}`,
        notes: [
          'This is a teaching model, not how a real CDN is built. It has no size limit, no eviction and no `Vary`.',
          'The key is built only from what you list. A query parameter that is not listed is ignored.',
          '`pending` is the coalescing. The last line of `handle` sends a waiting request to the origin if the answer may not be shared.',
          'The lifetime function refuses `private`, `no-store`, `Set-Cookie` and errors. Real providers have their own rules, as in the table.'
        ] },
      { label: 'cdn.test.mjs: the leak, the crowd and the purge', lang: 'js',
        code: `// cdn.test.mjs: node --test cdn.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCdn } from './cdn.mjs';

const URL_ = 'https://snow.example/report/gentian';
function setup(options = {}, cc = 'public, max-age=30, stale-while-revalidate=60') {
  let time = 0, depth = 120, calls = 0;
  const origin = async req => {
    calls++;
    await new Promise(r => setImmediate(r));
    const who = req.cookie?.name;
    return { status: 200, headers: { 'cache-control': cc, 'cache-tag': 'resort-gentian' },
      body: \`\${depth} cm\` + (who ? \`, hello \${who}\` : '') };
  };
  const cdn = createCdn({ origin, now: () => time, ...options });
  return { cdn, calls: () => calls, wait: s => { time += s * 1000; }, snow: d => { depth = d; } };
}
const get = (cdn, more = {}) => cdn.handle({ url: URL_, ...more });
const tick = () => new Promise(r => setImmediate(r)).then(() => new Promise(r => setImmediate(r)));

test('miss, then hit, then stale while it revalidates', async () => {
  const t = setup();
  assert.equal((await get(t.cdn)).headers['cache-status'], 'Demo; fwd=uri-miss; stored');
  t.wait(10);
  const hit = await get(t.cdn);
  assert.equal(hit.headers['cache-status'], 'Demo; hit; ttl=20');
  assert.equal(hit.headers.age, '10');
  t.snow(140);
  t.wait(30);
  const stale = await get(t.cdn);
  assert.deepEqual([stale.body, stale.headers['cache-status']], ['120 cm', 'Demo; hit; ttl=-10']);
  await tick();
  assert.equal((await get(t.cdn)).body, '140 cm');
  assert.equal(t.calls(), 2);
});

test('100 visitors at once cause one trip to the origin', async () => {
  const t = setup();
  const all = await Promise.all(Array.from({ length: 100 }, () => get(t.cdn)));
  assert.equal(t.calls(), 1);
  assert.equal(all.filter(r => r.headers['cache-status'].includes('collapsed')).length, 99);
});

test('a key without the cookie leaks a greeting', async () => {
  const t = setup();
  await get(t.cdn, { cookie: { name: 'Marta' } });
  assert.equal((await get(t.cdn, { cookie: { name: 'Jonas' } })).body, '120 cm, hello Marta');
});

test('private answers are never shared, also not while waiting', async () => {
  const t = setup({}, 'private, no-store');
  const [a, b] = await Promise.all(['Marta', 'Jonas'].map(name => get(t.cdn, { cookie: { name } })));
  assert.deepEqual([a.body, b.body], ['120 cm, hello Marta', '120 cm, hello Jonas']);
});

test('tracking codes do not split the key, a chosen parameter does', () => {
  const t = setup({ query: ['unit'] });
  const k = u => t.cdn.key({ url: URL_ + u });
  assert.equal(k('?utm_id=a1'), k('?utm_id=b2'));
  assert.notEqual(k('?unit=cm'), k('?unit=in'));
});

test('purging by tag', async () => {
  const t = setup();
  await get(t.cdn);
  t.snow(160);
  t.cdn.purgeTag('resort-gentian');
  assert.equal((await get(t.cdn)).body, '160 cm');
});`,
        notes: [
          'All six tests passed with Node 26.',
          'The third test **expects** the leak. It shows the bug; a real test of your site expects the opposite.',
          'The fourth test is the one most often missing: two private requests at the same moment.'
        ] },
      { label: 'hitrate.mjs: what the key does to a snowy morning', lang: 'js',
        code: `// hitrate.mjs: what the cache key does to the hit rate on a snowy morning
import { createCdn } from './cdn.mjs';

const READERS = 10_000, SECONDS = 600;          // 10,000 opens of one report in 10 minutes

async function morning(name, options, request) {
  let time = 0, trips = 0;
  const origin = async () => (trips++, { status: 200, headers: { 'cache-control': 'public, max-age=30' }, body: '' });
  const cdn = createCdn({ origin, now: () => time, ...options });
  for (let i = 0; i < READERS; i++) {
    time = Math.floor(i * SECONDS * 1000 / READERS);
    await cdn.handle(request(i));
  }
  console.log(name.padEnd(30), \`\${trips} trips to the origin, hit rate \${(100 * (1 - trips / READERS)).toFixed(1)}%\`);
}

const url = 'https://snow.example/report/gentian';
await morning('tracking code ignored', {}, i => ({ url: \`\${url}?utm_id=\${i}\` }));
await morning('tracking code in the key', { query: ['utm_id'] }, i => ({ url: \`\${url}?utm_id=\${i}\` }));
let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const agents = Array.from({ length: READERS }, () => Math.floor(random() * 1000));
await morning('User-Agent in the key', { headers: ['user-agent'] }, i => ({ url, headers: { 'user-agent': \`browser \${agents[i]}\` } }));
const langs = ['de-CH', 'de-DE', 'fr-CH', 'en-GB', 'en-US', 'it-IT', 'de-AT', 'fr-FR'];
await morning('raw Accept-Language in the key', { headers: ['accept-language'] }, i => ({ url, headers: { 'accept-language': langs[i % 8] } }));
await morning('language normalised to 3', { headers: ['accept-language'] }, i => ({ url, headers: { 'accept-language': ['de', 'fr', 'en'][i % 3] } }));`,
        notes: [
          'It printed 20 trips (99.8%), 10,000 (0.0%), 6,703 (33.0%), 160 (98.4%) and 60 (99.4%).',
          'The numbers are of this model with evenly spread traffic. Real traffic is bursty and has many more variants.',
          'Run it with your own lifetime before you argue about a setting.'
        ] },
      { label: 'report-headers.js: what the origin should send', lang: 'js',
        code: `// report-headers.js: the headers of the public report and of the personal greeting
export const reportHeaders = resort => ({
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=30, stale-while-revalidate=60',
  'cache-tag': \`resort-\${resort}\`,
  'content-language': 'de'
});

export const greetingHeaders = () => ({
  'content-type': 'application/json',
  'cache-control': 'private, no-store'
});`,
        notes: [
          'The report has no name in it, and sends no cookie.',
          'The greeting is a separate request that the shared cache never keeps.',
          'The header for tags is named differently by providers. `Cache-Tag` is the Cloudflare name.',
          'One language per address, for example `/de/report/gentian`, avoids a language header in the key altogether.'
        ] }
    ],
    demos: [
      {
        title: 'Choose the key, then watch six requests',
        intro: 'Marta and Jonas are signed in and read German, Lea reads French, Nils German. Some arrive from a newsletter. Choose what goes into the key.',
        markup: `<div class="demo-controls"><label class="ck-check"><input type="checkbox" class="ck-lang"> language</label><label class="ck-check"><input type="checkbox" class="ck-cookie"> session cookie</label><label class="ck-check"><input type="checkbox" class="ck-utm"> tracking code</label><label class="ck-check"><input type="checkbox" class="ck-ua"> User-Agent</label><label class="ck-check"><input type="checkbox" class="ck-greet" checked> page greets by name</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Visitor</th><th scope="col">Cache</th><th scope="col">What they see</th></tr></thead><tbody class="ck-rows"></tbody></table></div><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.demo-controls label.ck-check{flex-direction:row;align-items:center;gap:6px}.ck-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .ck-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const reqs = [['Marta', 'de', 'a1', 'phone 1', true], ['Jonas', 'de', 'b2', 'laptop', true], ['Lea', 'fr', '', 'phone 2', false], ['Marta', 'de', 'a1', 'phone 1', true], ['Nils', 'de', 'c3', 'phone 3', false], ['Lea', 'fr', '', 'phone 2', false]];
          function draw() {
            const store = new Map(); let hits = 0, wrong = 0;
            const rows = reqs.map(([name, lang, utm, ua, signedIn]) => {
              const key = ['/report/gentian', $('.ck-lang').checked ? lang : '', $('.ck-cookie').checked && signedIn ? name : '', $('.ck-utm').checked ? utm : '', $('.ck-ua').checked ? ua : ''].join('|');
              const hit = store.has(key);
              if (!hit) store.set(key, { lang, name: $('.ck-greet').checked && signedIn ? name : '' });
              else hits++;
              const page = store.get(key), badLang = page.lang !== lang, badName = page.name && page.name !== name;
              if (badLang || badName) wrong++;
              const text = 'report in ' + page.lang + (page.name ? ', hello ' + page.name : '') + (badName ? ' (a stranger)' : '') + (badLang ? ' (wrong language)' : '');
              return G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', {}, hit ? 'hit' : 'miss'), G.el('td', { class: badLang || badName ? 'is-bad' : null }, text));
            });
            G.put($('.ck-rows'), rows);
            $('.ck-read').textContent = hits + ' of 6 from the cache, ' + wrong + ' wrong page' + (wrong === 1 ? '' : 's') + '.';
          }
          for (const c of ['.ck-lang', '.ck-cookie', '.ck-utm', '.ck-ua', '.ck-greet']) $(c).addEventListener('change', draw);
          draw();
        },
        read: 'At the start the key is only the address: 5 hits, but 4 wrong pages. Tick language and session cookie: no wrong page, 2 hits. Then untick "page greets by name" and the cookie: 4 hits, all correct. Now tick the tracking code: only 2 hits.'
      },
      {
        title: 'The snowy morning at the origin',
        intro: 'How many requests reach the origin each minute? The model assumes that requests are spread evenly, the origin needs half a second and every location expires at the same moment.',
        markup: `<div class="demo-controls"><label>Requests per second <select class="sm-rps"><option value="10">10</option><option value="100">100</option><option value="600" selected>600</option></select></label><label>Lifetime <select class="sm-ttl"><option value="10">10 s</option><option value="30" selected>30 s</option><option value="300">300 s</option></select></label><label>Edge locations <select class="sm-edges"><option value="1">1</option><option value="20">20</option><option value="100" selected>100</option></select></label><label class="ck-check"><input type="checkbox" class="sm-shield"> origin shield</label><label class="ck-check"><input type="checkbox" class="sm-join" checked> coalescing</label></div>
          <p class="demo-readout sm-read" aria-live="polite"></p>`,
        css: '.demo-controls label.ck-check{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const rps = Number($('.sm-rps').value), ttl = Number($('.sm-ttl').value), edges = Number($('.sm-edges').value);
            const join = $('.sm-join').checked, shield = $('.sm-shield').checked;
            const during = join ? 1 : Math.max(1, rps / edges * 0.5);
            const perFill = shield && join ? 1 : during * edges;
            const trips = Math.min(rps * 60, perFill * 60 / ttl);
            const rate = 100 * (1 - trips / (rps * 60));
            $('.sm-read').textContent = Math.round(trips * 10) / 10 + ' requests a minute reach the origin, a hit rate of ' + rate.toFixed(2) + '%.';
          }
          for (const c of ['.sm-rps', '.sm-ttl', '.sm-edges', '.sm-shield', '.sm-join']) $(c).addEventListener('change', draw);
          draw();
        },
        read: 'With 600 requests a second, 100 locations and 30 seconds, the origin sees 200 a minute. Add the shield and it sees 2. Switch coalescing off and it sees 600.'
      }
    ],
    mistakes: [
      { wrong: 'A CDN only makes images faster.', right: 'It can cache pages and API answers, takes the connection near the visitor and protects the origin from bursts.' },
      { wrong: 'My server sends `private`, so no CDN keeps it.', right: 'Settings such as a minimum lifetime can override it. Test what your CDN really does.' },
      { wrong: 'I send `Vary`, so the CDN handles the variants.', right: 'Many CDNs key only on what they are told. Set the key too.' },
      { wrong: 'Put everything into the key to be safe.', right: 'Then every request is different and the hit rate is near zero. Put in only what changes the answer.' },
      { wrong: 'A purge removes all copies.', right: 'It removes copies at the CDN. Browsers keep theirs until their lifetime ends.' },
      { wrong: 'A signed-in page is fine to cache if the key has the session.', right: 'You gain almost nothing and risk a lot. Do not cache personal pages.' },
      { wrong: 'A high total hit rate means the site is well cached.', right: 'Images can hide that every page goes to the origin. Measure by kind of page.' }
    ],
    say: [
      'A CDN serves copies from a location near the user, so it saves round trips and takes load off the origin. On a miss it asks further on, often through a shield, and coalescing keeps a burst from reaching me.',
      'The cache key decides what is shared. It holds host and path, the query parameters that change the page, normalised headers, and no session cookie.',
      'Too narrow and one user gets another\'s page. Too wide and tracking codes or User-Agent destroy the hit rate. So I keep personal parts in a private request.',
      'I check with Cache-Status, Age and the provider\'s header, test with two users, and purge by tag with a short browser lifetime.'
    ],
    follow: [
      ['How would you cache a page that shows the number of items in a user\'s basket?', 'Cache the page without the number and fill it with a private request from the browser, or with an edge function that does not store its result.'],
      ['A marketing team needs their tracking parameters. What do you do?', 'The CDN ignores them in the key but the browser still has them in the address, so scripts can read them. I check what my CDN sends to the origin.'],
      ['How do you find a leak that was reported once?', 'Look at the logs for the key, the `Set-Cookie` and `Cache-Control` of that route and the age of the copy. Purge first, then reproduce with two users.'],
      ['When is a shield not worth it?', 'When nearly all traffic is at one location near the origin, or the answers cannot be cached at all. It adds a hop on each miss.'],
      ['What is the difference between `Age` and `ttl` in `Cache-Status`?', '`Age` is how long the answer has been in caches. `ttl` is how long it stays fresh at this cache, and is negative when stale.']
    ],
    quiz: [
      ['Three round trips of 150 ms: how long until the first byte on a new connection?', '450 ms.'],
      ['What is request coalescing?', 'Requests with the same key that arrive together wait for one trip to the origin.'],
      ['A page depends on the `Accept-Language` header, but the key does not contain it. What happens?', 'The first language is stored and given to everybody.'],
      ['Why can `?utm_id=` ruin the hit rate?', 'Each value makes a new key, although the page is the same.'],
      ['What does a purge by tag do?', 'It drops every stored answer that carried that tag, on the CDN only.'],
      ['Which header says what a cache did, in a standard way?', '`Cache-Status`, from RFC 9211.'],
      ['An attacker asks for `/account/x.css` and the CDN stores the account page. What is this?', 'Cache deception. Return 404 for unknown paths and mark account pages `no-store`.']
    ],
    takeaways: [
      'A nearby edge saves round trips; a miss still costs the trip to the origin.',
      'Coalescing and a shield protect the origin in a burst.',
      'The key says which requests share a copy.',
      'Everything that changes the answer must be in the key.',
      'Personal answers are `private, no-store` and stay out of shared pages.',
      'Ignore and sort what does not matter, and normalise headers.',
      'Purge by tag; browsers keep their own copies.',
      'Check `Cache-Status`, `Age` and your provider\'s header.'
    ],
    related: ['http-caching-etag', 'design-csr-ssr-ssg-isr', 'zustand-cross-user-ssr-leak', 'security-basics', 'service-worker-caching-strategies'],
    staff: [
      'Keep cache rules as reviewed code and test with two users.',
      'Treat a shared personal answer as an incident.',
      'Measure hit rate by route, not for the site.'
    ],
    sources: [
      ['RFC 9111: HTTP Caching', 'https://www.rfc-editor.org/rfc/rfc9111.html'],
      ['RFC 9211: The Cache-Status response header', 'https://www.rfc-editor.org/rfc/rfc9211.html'],
      ['web.dev: Content delivery networks', 'https://web.dev/articles/content-delivery-networks'],
      ['Cloudflare Docs: Cache keys', 'https://developers.cloudflare.com/cache/how-to/cache-keys/'],
      ['Cloudflare Docs: Default cache behaviour', 'https://developers.cloudflare.com/cache/concepts/default-cache-behavior/'],
      ['Cloudflare Docs: Vary', 'https://developers.cloudflare.com/cache/concepts/vary/'],
      ['Cloudflare Docs: Revalidation', 'https://developers.cloudflare.com/cache/concepts/revalidation/'],
      ['Cloudflare Docs: Cache Deception Armor', 'https://developers.cloudflare.com/cache/cache-security/cache-deception-armor/'],
      ['AWS Docs: CloudFront, understand the cache key', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html'],
      ['AWS Docs: CloudFront, how long objects stay in the cache', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html'],
      ['AWS Docs: CloudFront, request and response behaviour', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html'],
      ['AWS Docs: CloudFront, Origin Shield', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/origin-shield.html'],
      ['AWS Docs: CloudFront, invalidation by cache tags', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/invalidation-by-tags.html'],
      ['AWS Docs: CloudFront, functions at the edge', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions.html']
    ],
    portal: {
      good: [
        'A CDN answers from a nearby edge and shields the origin. The cache key decides who shares a copy.',
        'Too narrow leaks pages, too wide kills the hit rate. Keep personal data private and check `Cache-Status` and `Age`.'
      ],
      code: { lang: 'text', tags: ['caching', 'cdn', 'security'], src: 'key = host + path + chosen query (sorted) + normalised language\npublic page: public, max-age=30, stale-while-revalidate=60\npersonal:    private, no-store' }
    }
  });
})();
