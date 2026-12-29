(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('cdn-cache-key', {
    schema: 3,
    id: 'cdn-cache-key',
    track: 'design',
    order: 4,
    level: 'Easy',
    title: 'What a CDN does, and how the cache key decides what gets shared',
    concepts: ['networking', 'caching', 'performance', 'security'],
    verified: '2026-12-24',
    goal: 'After this guide you can explain what a CDN is for, and how it decides whether two users get the same copy.',
    ask: ['What does a **CDN** do, and why is it faster?', 'What is the **cache key**, and what belongs in it?', 'What goes wrong when the key is **too narrow** or **too wide**?', 'How do you keep the copies **fresh**, and how do you check what happened?'],
    plain: 'Your server is in Mumbai, your user is in London. How do you still get a fast page?',
    start: {
      know: 'You know the browser cache and the header `Cache-Control`.',
      need: 'A CDN is a cache too. The big difference: it belongs to **all users together**. So one question becomes important: who may get whose copy?'
    },
    words: [
      ['CDN', 'Content delivery network: many servers all over the world that keep copies.'], ['Edge', 'One of these servers, near the user.'], ['Origin', 'Your own server, where the content is made.'], ['Hit', 'The edge has a copy.'], ['Miss', 'The edge has no copy and must ask the origin.'], ['Hit rate', 'How many of 100 requests are hits.'], ['Cache key', 'The name under which a copy is stored.'], ['Purge', 'To delete a copy in the CDN.'],
      ['Latency', 'The time that a request needs to travel to the server and back, before any data flows. A near server lowers it.']
    ],
    big: [
      { figure: 'way' },
      'The first user in London has to wait: the edge does not have the page yet and asks the origin (**miss**). All others in London get the copy at once (**hit**).',
      'For this, the edge must recognise that two requests want **the same**. It does this with the **cache key**. This is the main topic of the guide.'
    ],
    lesson: [
      {
        title: 'Why near is fast',
        body: [
          { word: ['CDN', 'Well-known ones are Cloudflare, CloudFront, Fastly and Akamai.'] },
          { word: ['Origin', 'Attention: in CORS the same word means something else, namely protocol, host and port.'] },
          { word: ['Edge', 'A large CDN has hundreds of them.'] },
          'A signal from London to Mumbai and back needs about 120 milliseconds. No faster server changes that, because it is the distance. A new connection needs several such trips.',
          { table: { title: 'Three trips there and back', head: ['Server', 'One trip', 'Three trips'], rows: [['Mumbai', '120 ms', '360 ms'], ['Edge in London', '10 ms', '30 ms']] } },
          { think: { q: 'A CDN helps even if it has no copy. Why?', a: 'The connection is made with the near edge, which is fast. The edge usually already has an open connection to your server.' } }
        ]
      },
      {
        title: 'Hit and miss',
        body: [
          { word: ['Miss', 'The edge fetches the file, gives it to the user and keeps a copy.'] },
          { word: ['Hit', 'The origin does not notice this request at all.'] },
          { word: ['Hit rate', 'At 95 percent, only 5 of 100 requests reach your server.'] },
          'So a CDN has a second advantage: it **protects your server**. If 10,000 people come at the same moment, a good CDN asks your server only once. The others wait for this one answer.',
          { demo: 0 },
          { think: { q: 'The hit rate rises from 90 to 95 percent. How much less work does the origin have?', a: 'Half. Before, 10 of 100 requests came through, now 5.' } }
        ]
      },
      {
        title: 'The cache key',
        body: [
          { word: ['Cache key', 'Usually it consists of the host, the path and the query.'] },
          { play: { id: 'key', title: 'Try it: which requests share a copy?', wait: 100, js: "function key(address) {\n  const url = new URL(address);\n  return url.host + url.pathname + url.search;\n}\n\nconsole.log(key('https://example.com/products?page=2'));\nconsole.log(key('https://example.com/products?page=3'));\nconsole.log(key('https://example.com/products?page=2&utm_source=mail'));", task: 'The third address shows the same page as the first one, but gets a key of its own. Delete the parameter `utm_source` in the function with `url.searchParams.delete(\'utm_source\')`.' } },
          'The rule is only one sentence: **everything that changes the answer belongs in the key. Everything else does not.**',
          { figure: 'keys' },
          { think: { q: 'The page exists in English and Hindi, at the same address. What must go into the key?', a: 'The language. Otherwise the first visitor decides the language for all others.' } }
        ]
      },
      {
        title: 'Too narrow: dangerous',
        body: [
          'Something is missing from the key. Then two users share a copy, although they should see **different** things.',
          { stepper: 'leak' },
          'This is one of the worst mistakes with a CDN, because a stranger sees private data. The remedy:',
          { ordered: ['Send personal answers with `Cache-Control: private, no-store`.', 'Do not use settings such as "cache everything" for these paths. They can override your header.', 'Test with **two** accounts one after the other.'] },
          'Often there is a better way. Make the page the same for everybody. Then fetch only the small personal part, such as "Hello Asha", with an extra request.',
          { think: { q: 'Why not simply put the user into the key?', a: 'Then it would be safe, but each user would have a copy of their own, and there would hardly ever be a hit. So the CDN would bring nothing.' } }
        ]
      },
      {
        title: 'Too wide: useless',
        body: [
          'Now the opposite: there is something in the key that does **not** change the answer. Then the same page is stored a hundred times, and nearly every request is a miss.',
          { table: { title: 'Typical causes', head: ['In the key', 'Remedy'], rows: [['`utm_source`, `fbclid` and other tracking parameters', 'Ignore them in the key'], ['The order: `?a=1&b=2` and `?b=2&a=1`', 'Sort them'], ['The whole `User-Agent` of the browser', 'Only "phone" or "computer", if at all'], ['The whole `Accept-Language`', 'Reduce it to your languages: `en` or `hi`'], ['Cookies', 'Leave them out']] } },
          { demo: 1 },
          { think: { q: 'After a mail campaign your server is suddenly overloaded, although the page is in the CDN. What do you suspect?', a: 'Each link in the mail has its own tracking parameter. So each one gets its own key, and every request is a miss.' } }
        ]
      },
      {
        title: 'Fresh copies, and checking',
        body: [
          'You can give the browser and the CDN different times:',
          { lines: { title: 'One header for two caches', lang: 'http', rows: [
            ['Cache-Control: public, max-age=0, s-maxage=600', '`max-age=0`: the browser asks every time. `s-maxage=600`: the CDN keeps it for ten minutes.']
          ] } },
          { word: ['Purge', 'You tell the CDN: "delete this page". It takes only seconds.'] },
          'This is the reason for the two times: **you can delete copies in the CDN, but not in the browsers of your users.** So give the browser a short time and the CDN a long one.',
          'To see whether it works, look at the headers of the answer in the Network tab:',
          { table: { title: 'Where can you see it?', head: ['Header', 'Meaning'], rows: [['`Age: 45`', 'The copy has been in the cache for 45 seconds, so it was a hit'], ['`Cache-Status` or `X-Cache`', '`hit` or `miss`, the name depends on the CDN']] } },
          { think: { q: 'You change a price. How does it reach the users quickly?', a: 'Purge the page in the CDN. Since the browser asks every time (`max-age=0`), it gets the new one at the next visit.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Latency', 'The time that a request needs to travel to the server and back, before any data flows. A near server lowers it.'] }
    ],
    deeper: [
      { title: 'Purging by tag', body: [
        'A product can appear on many pages. Give them a tag when you store them, for example `product-7`. Then you delete all of them with one command and do not need a list of addresses.'
      ] },
      { title: 'Attacks on the cache', body: [
        'If your page uses a header that is not in the key, an attacker can have a wrong page stored for everybody. This is called **cache poisoning**. So use only things in the page that are in the key.',
        'The other way round, an attacker sends somebody a link such as `/account/x.css`. If the CDN stores everything that ends in `.css`, the private page lands in the cache. So decide by the header and not by the ending.'
      ] },
      { title: 'Vary', body: [
        'With `Vary: Accept-Language`, the server says that the answer depends on this header. Browsers follow it. Many CDNs follow it only partly, so set the key there as well.'
      ] },
      { title: 'Code at the edge', body: [
        'Many CDNs can also run small programs, for example to choose a language or for an A/B test. This happens near the user, before the cache is asked.'
      ] }
    ],
    walk: [
      'A small CDN in 25 lines, with everything from this guide:',
      { play: { id: 'cdn', title: 'A CDN to try out', wait: 100, js: "const store = new Map();\nlet originCalls = 0;\n\nfunction origin(url, lang) {\n  originCalls++;\n  return 'Page ' + url.pathname + ' in ' + lang;\n}\n\nfunction key(url, lang) {\n  const page = url.searchParams.get('page') ?? '1';\n  return url.pathname + '|page=' + page + '|' + lang;\n}\n\nfunction edge(address, acceptLanguage) {\n  const url = new URL(address, 'https://example.com');\n  const lang = acceptLanguage.startsWith('hi') ? 'hi' : 'en';\n  const k = key(url, lang);\n\n  if (store.has(k)) return 'HIT  ' + store.get(k);\n  const answer = origin(url, lang);\n  store.set(k, answer);\n  return 'MISS ' + answer;\n}\n\nconsole.log(edge('/products', 'en-GB'));\nconsole.log(edge('/products?utm_source=mail', 'en-US'));\nconsole.log(edge('/products', 'hi-IN'));\nconsole.log(edge('/products?page=2', 'en-GB'));\nconsole.log('The origin was asked', originCalls, 'times');", task: 'Remove `lang` from the key. Which language does the third user get?' } },
      { lines: { title: 'The decisions in the key', lang: 'js', rows: [
        ["url.searchParams.get('page') ?? '1'", 'Only parameters that we know. All others are ignored.'],
        ["acceptLanguage.startsWith('hi') ? 'hi' : 'en'", 'Two values instead of thousands of different headers.'],
        ["url.pathname + '|page=' + page + '|' + lang", 'Exactly what changes the answer, and nothing else.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A CDN is only for pictures.', right: 'It can also store pages and data, and it protects your server.' },
      { wrong: 'Storing pages with personal content.', right: '`private, no-store`, and fetch the personal part separately.' },
      { wrong: 'Taking the whole query into the key.', right: 'Only the parameters that change the answer.' },
      { wrong: 'Giving the browser an hour, because the CDN can be purged.', right: 'You cannot purge browsers. Short time there, long time in the CDN.' },
      { wrong: 'Believing that the cache works.', right: 'Check `Age` and `X-Cache`, and test with two accounts.' }
    ],
    say: [
      'A CDN keeps copies near the user. That lowers the latency, and most requests never reach my origin server. The first request is a miss, the next ones are hits.',
      'The cache key decides who shares a copy. Everything that changes the answer belongs in it, such as the page and the language. Tracking parameters and cookies do not.',
      'If the key is too narrow, a user sees the page of somebody else. If it is too wide, the hit rate is low. Personal answers are private, no-store. The CDN gets a long time because I can purge it, the browser a short one.'
    ],
    follow: [
      ['A page shows the number of articles in the cart. How do you cache it?', 'I store the page without the number. The browser fetches the number with a small private request.'],
      ['What happens if a popular copy expires, and 10,000 requests come at that moment?', 'A good CDN sends only one request to the origin. With `stale-while-revalidate`, it even shows the old copy in the meantime.'],
      ['How do you find out why the hit rate is low?', 'I look at the misses for each path, and compare the addresses. Usually it is a parameter or a cookie that is in the key without need.'],
      ['What is the difference between `max-age` and `s-maxage`?', '`max-age` is for all caches. `s-maxage` is only for shared ones such as the CDN and goes first there.']
    ],
    quiz: [
      ['What is a miss?', 'The edge has no copy and must ask the origin.'],
      ['What belongs in the cache key?', 'Everything that changes the answer, and nothing else.'],
      ['What happens if the language is missing in the key?', 'Some users get the page in the wrong language.'],
      ['Which header protects personal pages?', '`Cache-Control: private, no-store`.'],
      ['What can you delete: the copy in the CDN or in the browser?', 'Only the one in the CDN.'],
      ['Which header tells you how old the copy is?', '`Age`.']
    ],
    takeaways: [
      'A CDN is near the user and protects your server.',
      'The cache key decides who shares a copy.',
      'Too narrow: strangers see private pages. Too wide: no hits.',
      'Browser: short time. CDN: long time, plus purge.',
      'Check `Age` and `X-Cache`.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 190', title: 'Hit and miss',
        desc: 'Three users in London ask the edge in London. Only on a miss does the edge ask the origin in Mumbai.',
        caption: 'The long way is needed only once.',
        svg: `${['Asha', 'Ravi', 'Meena'].map((n, i) => B(6, 10 + i * 58, 74, 44, 'f-grey', n) + A(`M84 ${32 + i * 58} L132 ${[70, 90, 110][i]}`)).join('')}${B(136, 56, 96, 68, 'f-green', 'edge', 'London')}${T(120, 26, 'miss, hit, hit', 'd-dim d-small')}${A('M236 82 H256')}${A('M256 100 H236')}${B(260, 56, 94, 68, 'f-blue', 'origin', 'Mumbai')}${T(307, 146, 'asked once', 'd-dim d-small d-mid')}`
      },
      {
        id: 'keys', viewBox: '0 0 360 200', title: 'What belongs in the key?',
        desc: 'Page number, language and filter belong in the key. Tracking parameters, the order and cookies do not.',
        caption: 'Ask for each part: does the answer change?',
        svg: `${B(6, 30, 168, 160, 'f-green', '')}${T(90, 20, 'in the key', 'd-bold d-mid')}${T(90, 66, 'path', 'd-mid')}${T(90, 98, 'page=2', 'd-mid')}${T(90, 130, 'filter=red', 'd-mid')}${T(90, 162, 'language', 'd-mid')}${B(186, 30, 168, 160, 'f-red', '')}${T(270, 20, 'leave out', 'd-bold d-mid')}${T(270, 66, 'utm_source', 'd-mid')}${T(270, 98, 'order of the query', 'd-mid')}${T(270, 130, 'whole User-Agent', 'd-mid')}${T(270, 162, 'cookies', 'd-mid')}`
      }
    ],
    steppers: [
      {
        id: 'leak', viewBox: '0 0 360 130', title: 'How a private page gets to a stranger',
        desc: 'Asha opens /account, the edge stores her page under /account. Then Ravi opens /account and gets Asha\'s page.',
        svg: frames([
          ['Asha is logged in and opens /account. The edge has no copy and asks the origin.', `${B(6, 32, 90, 64, 'f-grey', 'Asha')}${A('M100 64 H128')}${B(132, 32, 100, 64, 'f-blue', 'edge', 'empty')}${A('M236 64 H262')}${B(266, 32, 88, 64, 'f-blue', 'origin')}`],
          ['The origin makes the page for Asha. The edge stores it under the key "/account".', `${B(6, 32, 90, 64, 'f-green', 'Asha', 'her page')}${A('M128 64 H100')}${B(132, 32, 100, 64, 'f-yellow', 'edge', 'Asha\'s page')}${A('M262 64 H236')}${B(266, 32, 88, 64, 'f-blue', 'origin')}`],
          ['Ravi opens /account. The key is the same: "/account".', `${B(6, 32, 90, 64, 'f-grey', 'Ravi')}${A('M100 64 H128')}${B(132, 32, 100, 64, 'f-yellow', 'edge', 'Asha\'s page')}${B(266, 32, 88, 64, 'f-grey', 'origin')}`],
          ['A hit. Ravi gets the page of Asha, with her name and address.', `${B(6, 32, 90, 64, 'f-red', 'Ravi', 'Asha\'s page')}${A('M128 64 H100')}${B(132, 32, 100, 64, 'f-red', 'edge', 'Asha\'s page')}${B(266, 32, 88, 64, 'f-grey', 'origin')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'What does the hit rate change?',
        intro: '10,000 requests arrive. Move the slider.',
        markup: `<div class="demo-controls"><label>Hit rate <input type="range" class="cd-h" min="0" max="99" value="80"> <span class="cd-v"></span></label></div><div class="demo-stage"><p>At your server: <b class="cd-o"></b> requests</p><p>Average waiting time: <b class="cd-t"></b> ms</p></div><p class="demo-readout cd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = +$('.cd-h').value; $('.cd-v').textContent = h + '%'; G.put($('.cd-o'), (100 * (100 - h)).toLocaleString('en')); G.put($('.cd-t'), Math.round(h / 100 * 20 + (100 - h) / 100 * 250)); G.put($('.cd-r'), h > 94 ? 'Very good. From 95 to 99 percent the work of your server falls to a fifth.' : h > 70 ? 'Good, but look at the misses. Often a parameter is in the key without need.' : 'Most requests still take the long way.'); }
          $('.cd-h').addEventListener('input', draw); draw();
        },
        read: 'We assume 20 ms for a hit and 250 ms for a miss.'
      },
      {
        title: 'Build the key',
        intro: 'Four requests arrive. Choose what goes into the key.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ck-p" checked> page</label><label><input type="checkbox" class="ck-l"> language</label><label><input type="checkbox" class="ck-u" checked> utm_source</label></div><div class="demo-stage"><ol class="ck-o"></ol></div><p class="demo-readout ck-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [{ p: 1, l: 'en', u: 'mail' }, { p: 1, l: 'en', u: 'ad' }, { p: 1, l: 'hi', u: 'mail' }, { p: 2, l: 'en', u: 'mail' }];
          function draw() {
            const use = { p: $('.ck-p').checked, l: $('.ck-l').checked, u: $('.ck-u').checked }, m = new Map(); let wrong = 0, hits = 0;
            $('.ck-o').replaceChildren(...R.map(r => { const k = ['p', 'l', 'u'].filter(x => use[x]).map(x => r[x]).join('|'), li = document.createElement('li'); let t = 'page ' + r.p + ', ' + r.l + ', from ' + r.u + ': ';
              if (!m.has(k)) { m.set(k, r); t += 'miss'; } else { hits++; const c = m.get(k), bad = c.p !== r.p || c.l !== r.l; if (bad) wrong++; t += bad ? 'hit, but WRONG: gets page ' + c.p + ' in ' + c.l : 'hit'; }
              li.textContent = t; return li; }));
            G.put($('.ck-r'), wrong ? 'Too narrow: ' + wrong + ' wrong answer' + (wrong > 1 ? 's' : '') + '.' : hits ? 'Right: everything is correct, and there is a hit.' : 'Correct, but too wide: not a single hit.');
          }
          for (const c of root.querySelectorAll('input')) c.addEventListener('change', draw); draw();
        },
        read: 'Only one choice is right: page and language, without `utm_source`.'
      }
    ],
    prereqs: [['http-caching-etag', 'Cache-Control, fresh and stale'], ['page-load', 'trips between browser and server'], ['security-basics', 'why private data must stay private']],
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
    portal: { good: ['A CDN answers from a nearby edge and shields the origin. The cache key decides who shares a copy.', 'Too narrow leaks pages, too wide kills the hit rate. Keep personal data private and check `Cache-Status` and `Age`.'], code: { lang: 'text', tags: ['caching', 'cdn', 'security'], src: 'key = host + path + chosen query (sorted) + normalised language\npublic page: public, max-age=30, stale-while-revalidate=60\npersonal:    private, no-store' } },
  });
})();
