(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('security-headers-csp', {
    schema: 3,
    id: 'security-headers-csp',
    track: 'security',
    order: 4,
    level: 'Medium',
    title: 'Security headers and Content Security Policy: a safe rollout',
    concepts: ['security', 'http', 'browser', 'devops'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what security headers are, write a strong Content Security Policy, and introduce it without breaking your website.',
    ask: ['What does a **Content Security Policy** do, and what makes one strong or weak?', 'What are a **nonce** and **`strict-dynamic`**?', 'How do you introduce it in an app that is **already in use**?', 'Which **other headers** belong to it, and which one can lock you out for a year?'],
    plain: 'Your server can send the browser a few lines along with each page: "only run my own scripts", "nobody may embed me". What are these lines called, and which ones should you know?',
    start: {
      know: 'You know that a server sends an answer with headers and HTML, and roughly what XSS is.',
      need: 'A security header is one line of text. The browser follows it, and nothing in your page has to change. Most of them are easy. One of them, the CSP, needs care, and we spend most of the time on it.'
    },
    words: [
      ['Response header', 'A line that the server sends before the HTML, for example `Content-Type: text/html`.'], ['CSP', 'Content Security Policy: a header that says what the page may load and run.'], ['Directive', 'One rule inside it, for example `script-src`.'], ['Inline script', 'JavaScript directly in the HTML.'], ['Nonce', 'A random number, new for each answer, that marks your own scripts.'], ['strict-dynamic', 'Scripts that are allowed may load further ones.'], ['Report-Only', 'Only report violations, block nothing.'], ['HSTS', 'A header: only ever visit me over HTTPS.'], ['Clickjacking', 'Another site places your page invisibly over a button.'],
      ['Permissions-Policy', 'A header that says which abilities of the device the page and its frames may use.'],
      ['COOP, COEP, CORP', 'Three headers that separate your page from windows from other sites and files.']
    ],
    big: [
      { figure: 'gate' },
      { ordered: ['Send the easy headers at once.', 'Write a CSP with a nonce.', 'First let it only watch.', 'Repair what it reports.', 'Then block.'] }
    ],
    lesson: [
      {
        title: 'The easy headers',
        body: [
          { word: ['Response header', 'You can send these almost without risk today:'] },
          { table: { title: 'Three easy ones', head: ['Header', 'What it does'], rows: [['`X-Content-Type-Options: nosniff`', 'the browser does not guess the type of a file'], ['`Referrer-Policy: strict-origin-when-cross-origin`', 'other sites only see your domain, not the whole address'], ['`Content-Security-Policy: frame-ancestors \'none\'`', 'nobody may embed your page in a frame']] } },
          { word: ['Clickjacking', 'Against this, `frame-ancestors` helps. Without it, another site could lay your page transparently over "Play video", and the click would hit your "Delete account".'] },
          { think: { q: 'When would `frame-ancestors \'none\'` be wrong?', a: 'If others are **supposed** to embed your page, for example a map or a video player. Then list the allowed addresses.' } }
        ]
      },
      {
        title: 'Permissions-Policy: camera, microphone, location',
        body: [
          'A page may ask for the camera, the microphone or the location. The user has to agree. But a frame from another site or a harmful script on your page can also ask, and the question then shows **your** name.',
          { word: ['Permissions-Policy', 'You switch off beforehand what your page never needs. Then nobody can even ask for it.'] },
          { lines: { title: 'A header for a normal shop', lang: 'http', rows: [
            ['Permissions-Policy: camera=(),', 'Empty brackets: **nobody** may, not even your own page.'],
            ['  microphone=(),', 'The same.'],
            ['  geolocation=(self),', 'Only your own page, for "Find a shop near me". Not a frame.'],
            ['  payment=(self "https://pay.example")', 'Your page and this one partner.']
          ] } },
          'If a frame should use something, it needs **two** permissions: the header must allow the origin, and the frame needs the attribute `allow`:',
          { code: { label: 'a map that may ask for the location', lang: 'html', src: '<iframe src="https://maps.example" allow="geolocation"></iframe>' } },
          { play: { id: 'perm', title: 'Try it: who may ask?', task: 'Give the map the location. Which two changes are necessary?', js: "const header = { camera: [], geolocation: ['self'], payment: ['self', 'https://pay.example'] };\nconst frames = { 'https://maps.example': ['geolocation'], 'https://pay.example': ['payment'] };\n\nfunction mayUse(feature, origin) {\n  const list = header[feature] ?? ['self'];\n  if (origin === 'self') return list.includes('self');\n  return list.includes(origin) && (frames[origin] ?? []).includes(feature);     // both must agree\n}\n\nfor (const [f, o] of [['camera', 'self'], ['geolocation', 'self'], ['geolocation', 'https://maps.example'], ['payment', 'https://pay.example']]) {\n  console.log(f.padEnd(12), o.padEnd(22), mayUse(f, o) ? 'may ask' : 'blocked');\n}" } },
          'Not every browser knows this header completely. So see it as one more layer, and set `allow` on your frames in any case.',
          { think: { q: 'The header allows the camera. May the page simply film now?', a: 'No. The user is still asked. The header can only take away, never give.' } }
        ]
      },
      {
        title: 'HSTS: carefully upwards',
        body: [
          { word: ['HSTS', '`Strict-Transport-Security: max-age=31536000` says: "For one year, visit me only over HTTPS." The browser remembers it.'] },
          'That is good against people who listen in. But if HTTPS does not work somewhere, visitors can no longer get in, and you **cannot call it back**, because their browser remembers it.',
          { ordered: ['Start with 5 minutes: `max-age=300`.', 'Then a day, a week, a month.', 'Only at the end a year, and `includeSubDomains` only when every subdomain has HTTPS.'] },
          { think: { q: 'You want to get rid of HSTS again. How?', a: 'Send `max-age=0` over HTTPS. But it only reaches those who still come to you over working HTTPS.' } }
        ]
      },
      {
        title: 'What does a CSP do?',
        body: [
          { word: ['CSP', 'With XSS, untrusted code gets into your HTML. The browser cannot know that it is not yours. With a CSP you tell it which scripts are yours.'] },
          { word: ['Directive', 'The policy consists of rules, separated by semicolons: `script-src …; img-src …; object-src \'none\'`.'] },
          { word: ['Inline script', '`<script>…</script>` in the HTML and `onclick="…"`. These are exactly the ways in which untrusted code gets in. As soon as there is a `script-src`, they are forbidden.'] },
          'Many people then add `\'unsafe-inline\'`, because their own page no longer works. With that, everything is allowed again, and the protection is gone.',
          { demo: 0 },
          { think: { q: 'Is a list of allowed addresses enough, such as `script-src cdn.example.com`?', a: 'Weak. Big public servers contain thousands of files, also ones that help an attacker. Better mark your own scripts.' } }
        ]
      },
      {
        title: 'The nonce marks your scripts',
        body: [
          { word: ['Nonce', '"Number used once". The server creates a random number for **each** answer. It is in the header and on every script of its own:'] },
          { code: { label: 'answer of the server', lang: 'http', src: "Content-Security-Policy: script-src 'nonce-r4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'none'\n\n<script nonce=\"r4nd0m\" src=\"/app.js\"></script>          runs\n<script>steal()</script>                                 does not run" } },
          { stepper: 'nonce' },
          { play: { id: 'nonce', title: 'Try it: which script may run?', js: "function mayRun(script, policy) {\n  if (policy.includes(\"'unsafe-inline'\") && !policy.includes('nonce-')) return true;\n  return Boolean(script.nonce) && policy.includes(\"'nonce-\" + script.nonce + \"'\");\n}\n\nconst policy = \"script-src 'nonce-r4nd0m'\";\nconsole.log('own script:       ', mayRun({ nonce: 'r4nd0m' }, policy));\nconsole.log('injected:         ', mayRun({}, policy));\nconsole.log('injected, guessed:', mayRun({ nonce: '12345' }, policy));\nconsole.log('unsafe-inline:    ', mayRun({}, \"script-src 'self' 'unsafe-inline'\"));", task: 'What happens if the server uses the same number for a whole day?' } },
          { word: ['strict-dynamic', 'Your script loads others, for example parts of the bundle. With this word they are allowed too, because a marked script has loaded them.'] },
          { think: { q: 'The page is stored at the CDN. What is the problem?', a: 'Everybody would get the same nonce, and it could be read beforehand. For stored pages use the hash of the script instead of a nonce.' } }
        ]
      },
      {
        title: 'First only watch',
        body: [
          'If you simply switch on a strict CSP, something will break: an old `onclick`, a statistics script, a payment provider.',
          { word: ['Report-Only', 'With the header `Content-Security-Policy-Report-Only` nothing is blocked. The browser only **reports** what would be blocked:'] },
          { code: { label: 'a report', lang: 'json', src: "{\n  \"document-uri\": \"https://example.com/cart\",\n  \"effective-directive\": \"script-src-attr\",\n  \"blocked-uri\": \"inline\",\n  \"line-number\": 42\n}" } },
          'This one says: on the cart page, line 42, there is an `onclick` in the HTML. Move it into a file with `addEventListener`.',
          { play: { id: 'reports', title: 'Try it: sort reports', js: "const reports = [\n  { page: '/cart', blocked: 'inline' },\n  { page: '/cart', blocked: 'inline' },\n  { page: '/cart', blocked: 'chrome-extension://abc' },\n  { page: '/help', blocked: 'https://stats.example.org/s.js' },\n  { page: '/cart', blocked: 'inline' },\n];\n\nconst counts = {};\nfor (const { page, blocked } of reports) {\n  if (blocked.includes('-extension:')) continue;          // extensions of the visitor, not ours\n  const key = page + ' <- ' + blocked;\n  counts[key] = (counts[key] ?? 0) + 1;\n}\nconsole.log(counts);", task: 'Which entry would you repair first?' } },
          { think: { q: 'How long should you watch?', a: 'At least two weeks, so that rare pages also occur, for example the one for the end of the month.' } }
        ]
      },
      {
        title: 'Several policies at the same time',
        body: [
          'You may send more than one CSP. Then **each** must agree. A second one can only make things stricter, never looser. Beginners often try it the other way round and wonder.',
          'This is useful for the way to a stricter policy: the current one blocks, and the next one only watches.',
          { code: { label: 'two headers at once', lang: 'http', src: "Content-Security-Policy: object-src 'none'; base-uri 'none'\nContent-Security-Policy-Report-Only: script-src 'nonce-r4nd0m' 'strict-dynamic'; report-to csp", notes: ['The first one protects from today. The second one collects what would break.'] } },
          'And where do the reports go? There are two spellings. `report-uri /csp-reports` is the old one, and all browsers understand it. `report-to csp` is the new one. It needs one more header that gives the name an address:',
          { code: { label: 'the address for the name', lang: 'http', src: 'Reporting-Endpoints: csp="https://example.com/csp-reports"' } },
          'Write both for now. A browser that knows `report-to` ignores the old one.',
          'The address for reports is open to everybody. So limit the size and the number, and do not show the content anywhere as HTML. Otherwise your protection against XSS becomes a new way in.',
          { think: { q: 'A script is allowed by the first policy and forbidden by the second one. Does it run?', a: 'No. All policies that really block must allow it. A Report-Only policy does not count, it only reports.' } }
        ]
      },
      {
        title: 'Then block, step by step',
        body: [
          { ordered: ['Everything repaired, only noise is left in the reports.', 'Block for 5 percent of the visitors.', 'Compare the **orders**, not only the reports.', 'Then for all, with a switch to go back.', 'Leave the reports switched on forever.'] },
          'The reports are later your alarm: they show at once when someone adds a new script, or when an attack is being tried.',
          { demo: 1 },
          { think: { q: 'Is XSS solved with a good CSP?', a: 'No. It is the **second** wall. The first remains: insert text from outside as text, never as HTML.' } }
        ]
      },
      {
        title: 'Three headers against windows from other sites: COOP, COEP, CORP',
        body: [
          'The CSP decides what gets **into** your page. These three decide who has a connection to it **from outside**.',
          { word: ['COOP, COEP, CORP', 'They begin with "Cross-Origin", and end with "Opener-Policy", "Embedder-Policy" and "Resource-Policy".'] },
          '**COOP** is about windows. If a page opens yours with `window.open`, it keeps a handle on your window. It can send it to another address, for example to a copied login page. With `Cross-Origin-Opener-Policy: same-origin` this handle is cut.',
          '**CORP** is about your files. `Cross-Origin-Resource-Policy: same-origin` in the answer of `/api/account` says: no other page may embed this, not even as a "picture". So the content never gets into the memory of another site.',
          '**COEP** is about what you embed yourself. With `require-corp` your page only loads files from other sites that expressly allow it. This breaks many pictures and adverts, and you need it only for special functions.',
          { table: { title: 'What would you switch on?', head: ['Header', 'For whom?', 'Risk'], rows: [
            ['`COOP: same-origin-allow-popups`', 'nearly everybody', 'small. Logins in a pop-up still work.'],
            ['`CORP: same-origin`', 'private answers of your API', 'small, if no other origin needs them'],
            ['`COEP: require-corp`', 'only for `SharedArrayBuffer`, for example a video editor', 'large. Test it for a long time.']
          ] } },
          'COOP and COEP also have a form with `-Report-Only`, as the CSP does. So you can first watch here too.',
          { think: { q: 'Your pictures are embedded by partners. You set `CORP: same-origin` for everything. What happens?', a: 'Their pages show empty places. For public pictures use `cross-origin`, and the strict value only for private answers.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Styles', body: [
        '`style-src` works in the same way. An attack through styles is less dangerous, so many teams first do the scripts and allow `\'unsafe-inline\'` for styles for the time being.'
      ] },
      { title: 'In a meta tag', body: [
        'A CSP can also go in `<meta http-equiv="Content-Security-Policy">`. But `frame-ancestors`, reports and Report-Only do not work there. The header is better.'
      ] },
      { title: 'base-uri and object-src', body: [
        'With an injected `<base>` tag, `/app.js` would suddenly come from another server. `base-uri \'none\'` prevents this. `object-src \'none\'` forbids old plug-ins.'
      ] },
      { title: 'Trusted Types', body: [
        '`require-trusted-types-for \'script\'` makes `innerHTML = text` an error, unless the text went through your own check. That finds dangerous places in your own code.'
      ] }
    ],
    walk: [
      'A small server that sends all headers. A switch decides whether the script rule blocks or only watches:',
      { code: { label: 'headers.js', lang: 'js', src: "import { randomBytes } from 'node:crypto';\n\nexport const newNonce = () => randomBytes(16).toString('base64');     // for EVERY answer\n\nexport function headers({ nonce, block = false }) {\n  const easy = [\"object-src 'none'\", \"base-uri 'none'\", \"frame-ancestors 'none'\"];\n  const scripts = [`script-src 'nonce-${nonce}' 'strict-dynamic'`, 'report-uri /csp-reports'];\n\n  const result = {\n    'x-content-type-options': 'nosniff',\n    'referrer-policy': 'strict-origin-when-cross-origin',\n    'strict-transport-security': 'max-age=300',                        // grows step by step\n    'content-security-policy': [...easy, ...(block ? scripts : [])].join('; '),\n  };\n  if (!block) result['content-security-policy-report-only'] = scripts.join('; ');\n  return result;\n}\n\n// for each request:\n//   const nonce = newNonce();\n//   response.writeHead(200, { 'content-type': 'text/html', ...headers({ nonce }) });\n//   response.end(`<script nonce=\"${nonce}\" src=\"/app.js\"></script>`);" } },
      { lines: { title: 'The strict policy, word by word', lang: 'http', rows: [
        ["script-src 'nonce-…'", 'Only scripts with this number run.'],
        ["'strict-dynamic'", 'What they load may run as well.'],
        ["object-src 'none'", 'No old plug-ins.'],
        ["base-uri 'none'", 'No injected `<base>`.'],
        ['report-uri /csp-reports', 'Send violations to this address.']
      ] } },
      'In Next.js you create the nonce in the proxy (formerly middleware) and pass it on in a header. The framework then puts it on its own scripts. These pages can no longer be static, because each answer needs a new number.',
      'You can see everything in the DevTools: "Network", click the page, then "Response Headers". Violations are shown in red in the "Console".'
    ],
    mistakes: [
      { wrong: 'Adding `\'unsafe-inline\'` until the errors are gone.', right: 'Then untrusted code runs as well. Move your own code into files, or give it the nonce.' },
      { wrong: 'Creating the nonce once when the server starts.', right: 'New for each answer. Otherwise everybody can read it.' },
      { wrong: 'Switching on a strict CSP at once for all.', right: 'First Report-Only for two weeks.' },
      { wrong: 'HSTS with one year on the first day.', right: 'Start with five minutes. It cannot simply be called back.' },
      { wrong: 'We have a CSP, so XSS is solved.', right: 'It is the second wall. The first is: text stays text.' },
      { wrong: 'Sending a second CSP to allow one more script.', right: 'All policies apply together. Change the first one.' },
      { wrong: 'Switching on `COEP: require-corp` because a list recommends it.', right: 'Only if you need `crossOriginIsolated`. It blocks files from other sites without permission.' }
    ],
    say: [
      'Security headers are lines that the server uses to tell the browser what the page may do. I send nosniff, Referrer-Policy and frame-ancestors at once. HSTS starts with minutes and grows.',
      'The CSP is a second wall against XSS. I use a nonce, new for each answer, with strict-dynamic, object-src none and base-uri none. No unsafe-inline, and no long lists of addresses.',
      'It starts as Report-Only for at least two weeks. I sort out noise from extensions, repair what is ours, then block for 5 percent, compare orders, and then for all. The reports stay on.'
    ],
    follow: [
      ['Our page is static. How do we get a nonce?', 'You do not. For static pages you write the hash of each inline script into the policy. The build can calculate it.'],
      ['Marketing wants to add a new script every week. What do you say?', 'Each one can read everything on the page. With a tag manager under the nonce it can run technically, but someone must be responsible for the list.'],
      ['How do you check the headers automatically?', 'A test loads the most important pages and compares the headers. Another one checks that two calls give two different nonces.'],
      ['What does `connect-src` do?', 'It says to which addresses `fetch` may send. It makes it harder to carry data away, but does not replace the script rule.'],
      ['What does `Permissions-Policy` do?', 'It switches off abilities such as the camera or the location for the page and its frames. It can only take away. The user is still asked.'],
      ['What does COOP protect against?', 'Another page that has opened mine loses its handle on my window. So it cannot send it to a false login page.']
    ],
    quiz: [
      ['What does `nosniff` do?', 'The browser does not guess the type of a file.'],
      ['Which rule prevents clickjacking?', '`frame-ancestors`'],
      ['How often is a nonce new?', 'With every answer.'],
      ['What does Report-Only do?', 'It reports violations and blocks nothing.'],
      ['Why do you start HSTS with a short time?', 'The browser remembers it, and it cannot be called back.'],
      ['What does `\'unsafe-inline\'` do?', 'It allows all inline scripts, also injected ones.'],
      ['What does `camera=()` mean?', 'Nobody may use the camera, not even the page itself.']
    ],
    takeaways: [
      'Easy headers today.',
      'HSTS from small to large.',
      'A nonce instead of address lists.',
      'Watch first, then block.',
      'The second wall, not the first.'
    ],
    figures: [
      {
        id: 'gate', viewBox: '0 0 360 190', title: 'The browser compares',
        desc: 'The server sends header and HTML with the same nonce. The browser lets the script with the nonce run and blocks the one without.',
        caption: 'Same number: run. No number: blocked.',
        svg: `${B(8, 14, 150, 60, 'f-blue', 'Header', 'nonce-r4nd0m')}${B(8, 104, 150, 60, 'f-blue', 'HTML', '2 scripts')}${A('M158 44 L186 74')}${A('M158 134 L186 104')}${T(212, 94, 'compare', 'd-dim d-small d-mid')}${A('M238 78 L256 50')}${A('M238 100 L256 128')}${B(260, 14, 92, 60, 'f-green', 'runs', 'with r4nd0m')}${B(260, 104, 92, 60, 'f-red', 'blocked', 'no nonce')}`
      }
    ],
    steppers: [
      {
        id: 'nonce', viewBox: '0 0 360 160', title: 'A new number each time',
        desc: 'First answer with nonce a1. An attacker injects a script with a1. Second answer has nonce b2, so the injected script does not run.',
        svg: frames([['a1', 'a1', 'f-green', '', '', 'First visit: the server makes the number a1. Header and script match.'], ['a1', 'a1', 'f-green', 'none', 'f-red', 'A comment contains an untrusted script. It has no number and does not run.'], ['b2', 'b2', 'f-green', 'a1', 'f-red', 'Next visit: the number is now b2. Anyone who copied a1 has nothing from it.']].map(([h, o, oc, f, fc, t]) => [t, `${B(100, 8, 160, 40, 'f-blue', 'header: ' + h)}${B(16, 86, 150, 56, oc, 'own script', 'nonce ' + o)}${A('M140 48 L104 82')}${f ? B(194, 86, 150, 56, fc, 'untrusted script', f === 'none' ? 'no nonce' : 'nonce ' + f) + A('M220 48 L256 82') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Four scripts, one policy',
        intro: 'Choose a policy. Which scripts run?',
        markup: `<div class="demo-controls"><label>script-src <select class="cp-p"><option value="0">(no CSP)</option><option value="1">'self'</option><option value="2">'self' 'unsafe-inline'</option><option value="3">'nonce-r4nd0m' 'strict-dynamic'</option></select></label></div><div class="demo-stage"><ul class="cp-u"></ul></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const S = [['own file /app.js', '1111'], ['own inline script with the nonce', '1011'], ['injected inline script', '1010'], ['injected onclick', '1010']];
          const R = ['Everything runs, untrusted code too.', 'Injected code does not run. But your own inline script does not either.', 'Convenient, but the protection is gone.', 'Your own scripts run, the injected ones do not.'];
          function draw() { const p = +$('.cp-p').value; $('.cp-u').replaceChildren(...S.map(([n, b]) => { const e = document.createElement('li'); e.textContent = n + ': ' + (b[p] === '1' ? 'runs' : 'blocked'); return e; })); G.put($('.cp-r'), R[p]); }
          $('.cp-p').addEventListener('change', draw); draw();
        },
        read: 'Only the last policy separates your code from untrusted code.'
      },
      {
        title: 'Introduce it step by step',
        intro: 'Go through the weeks and decide.',
        markup: `<div class="demo-controls"><button type="button" class="ro-b">Next week</button><button type="button" class="ro-f">Repair the most frequent report</button><button type="button" class="ro-s">Switch on blocking</button></div><div class="demo-stage"><p>Week: <b class="ro-w"></b></p><p>Own problems known / still there: <b class="ro-k"></b></p></div><p class="demo-readout ro-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let w = 0, known = 0, fixed = 0, on = false; const all = 4;
          function draw(t) { $('.ro-w').textContent = w; $('.ro-k').textContent = (known - fixed) + ' / ' + (all - fixed); G.put($('.ro-r'), t); }
          $('.ro-b').addEventListener('click', () => { w++; if (known < all) known += w === 1 ? 2 : 1; draw(known < all ? 'New reports have come in.' : 'No new kinds of reports any more.'); });
          $('.ro-f').addEventListener('click', () => { if (fixed < known) { fixed++; draw('Repaired.'); } else draw('Nothing is known that could be repaired. Go on watching.'); });
          $('.ro-s').addEventListener('click', () => { const l = all - fixed; draw(l ? 'Too early! ' + l + ' places on your page would now be broken. Switched back.' : 'Blocking is on, and nothing is broken.'); }); draw('Report-Only is switched on. Start with "Next week".');
        },
        read: 'Rare pages report late. That is why patience is worth it.'
      }
    ],
    prereqs: [['xss', 'how an untrusted script gets into a page'], ['cookies-samesite-csrf', 'what another site can do'], ['security-basics', 'origins and HTTPS']],
    related: ['xss', 'trusted-types-dom-sinks', 'supply-chain-third-party-sri', 'cookies-samesite-csrf', 'client-feature-flags-no-flicker', 'security-rapid-fire'],
    staff: [
      'Keep the tag manager away from the page where people pay.',
      'Define all headers in one file, and test them at the real address.',
      'Check the policy in the pipeline, and look for `unsafe-inline`.',
      'Say openly where the effort is not worth it.'
    ],
    sources: [
      ['MDN: Content Security Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP'],
      ['W3C: Content Security Policy Level 3', 'https://www.w3.org/TR/CSP3/'],
      ['web.dev: Mitigate cross-site scripting with a strict CSP', 'https://web.dev/articles/strict-csp'],
      ['Google: csp_evaluator', 'https://github.com/google/csp-evaluator'],
      ['OWASP: HTTP Security Response Headers Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html'],
      ['MDN: Strict-Transport-Security', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security'],
      ['MDN: form-action', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/form-action'],
      ['Helmet', 'https://helmetjs.github.io/'],
      ['MDN: Permissions-Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy'],
      ['MDN: Reporting API', 'https://developer.mozilla.org/en-US/docs/Web/API/Reporting_API']
    ],
    portal: {
      good: ['Strict CSP: nonce new per answer + `strict-dynamic`, `object-src \'none\'`, `base-uri \'none\'`; no `unsafe-inline`, no long address lists. Stored pages use hashes. It is the second wall: text stays text comes first.', 'Rollout: easy headers now (`frame-ancestors`, `nosniff`, `Referrer-Policy`, HSTS from 300 s up); script rule as Report-Only for 2+ weeks, drop extension noise, repair, block for 5%, compare orders, then all. Keep the reports on.'],
      code: { lang: 'js', tags: ['security', 'http'], src: "import { randomBytes } from 'node:crypto';\nconst newNonce = () => randomBytes(16).toString('base64');      // new for EVERY answer\n\n// the easy rules block from day one, the script rule only watches until block is true\nfunction policies({ nonce, block = false }) {\n  const easy = [\"object-src 'none'\", \"base-uri 'none'\", \"frame-ancestors 'none'\"];\n  const scripts = [`script-src 'nonce-${nonce}' 'strict-dynamic'`, 'report-uri /csp-reports'];\n  return {\n    'content-security-policy': [...easy, ...(block ? scripts : [])].join('; '),\n    ...(block ? {} : { 'content-security-policy-report-only': scripts.join('; ') })\n  };\n}" }
    }
  });
})();
