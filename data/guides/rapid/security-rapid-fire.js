(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('security-rapid-fire', {
    schema: 3,
    id: 'security-rapid-fire',
    track: 'rapid',
    order: 15,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Security rapid-fire: 15 quick questions',
    concepts: ['security', 'browser', 'revision'],
    goal: 'After this guide you can answer 15 short questions about frontend security: the attack, how it works, and the protection that really helps.',
    ask: ['**Attacks:** What are XSS, CSRF and clickjacking?', '**Browser rules:** What do the same-origin policy and CORS protect?', '**Login:** Cookie or `localStorage`? What are a JWT and PKCE?', '**Headers:** What does a CSP do?', '**Everyday work:** What must never be in the frontend?'],
    plain: 'Security questions in frontend interviews are mostly the same ones. Many candidates know the abbreviations, but mix up which protection belongs to which attack. That is what this set is for.',
    start: {
      know: 'You know the guides on XSS, cookies and CSRF, CORS, and storing tokens.',
      need: 'For each attack, answer three things: **who sends what, why does it work, what stops it?** And one sentence is always true: the browser belongs to the user, so the server decides.'
    },
    words: [
      ['XSS', 'Cross-site scripting: untrusted JavaScript runs in your page.'], ['CSRF', 'Cross-site request forgery: another site makes the browser send a request with your cookies.'], ['Origin', 'Protocol, host and port together.'], ['CORS', 'Rules by which a server allows other origins to read its answers.'], ['CSP', 'Content Security Policy: a header that says from where scripts and other things may come.'], ['HttpOnly', 'A cookie that JavaScript cannot read.'], ['SameSite', 'A cookie attribute that limits sending with requests from other sites.'], ['Escaping', 'Writing characters such as `<` so that they appear as text and not as HTML.'], ['PKCE', 'A proof in the OAuth login that the one who fetches the token also started the login.']
    ],
    big: [
      { figure: 'pairs' },
      { table: { title: 'The 15 questions', head: ['Attacks', 'Browser rules', 'Login and everyday work'], rows: [['1. XSS', '6. Same-origin policy', '11. Where to keep the token'], ['2. Protection against XSS', '7. CORS', '12. What is a JWT'], ['3. CSRF', '8. Preflight', '13. OAuth with PKCE'], ['4. Protection against CSRF', '9. CSP', '14. Secrets in the frontend'], ['5. Clickjacking', '10. Cookie attributes', '15. Dependencies']] } }
    ],
    lesson: [
      { title: 'XSS: questions 1 and 2', body: [
        { word: ['XSS', 'Stored: it comes from the database. Reflected: it comes back from the request. DOM-based: only the JavaScript of the page is involved.'] },
        { think: { q: '1. What is XSS, and what can an attacker do with it?', a: 'Input of a person is inserted as code instead of text, and runs with all rights of my page. The script can read everything on the page, act as the logged-in user, and record what is typed. The place where it goes wrong is called a sink, for example `innerHTML`.' } },
        { word: ['Escaping', '`<` becomes `&lt;`. React does this for everything in curly brackets.'] },
        { play: { id: 'escape', title: 'Try it: text or HTML', task: 'Show the comment without `escape`. In a real page, what would the browser do with it?', js: 'const escape = text => text.replace(/[&<>"\']/g, c => \'&#\' + c.charCodeAt(0) + \';\');\nconst comment = \'Nice! <img src=x onerror="alert(1)">\';\nconsole.log(\'<p>\' + escape(comment) + \'</p>\');\n\nconst safeLink = url => { try { return [\'http:\', \'https:\'].includes(new URL(url, \'https://shop.example\').protocol); } catch { return false; } };\nconsole.log(safeLink(\'/cart\'), safeLink(\'https://example.com\'), safeLink(\'javascript:alert(1)\'));' } },
        { think: { q: '2. Is React safe against XSS?', a: 'Mostly: it escapes text. Holes remain: `dangerouslySetInnerHTML`, addresses from users in `href`, and direct work with the DOM. For HTML from users I use a sanitiser such as DOMPurify, I allow only `https:` for links, and a CSP is the second line of defence.' } }
      ] },
      { title: 'CSRF and clickjacking: questions 3 to 5', body: [
        { word: ['CSRF', 'The attacker never sees the answer. The effect of the request is enough.'] },
        { think: { q: '3. How does CSRF work?', a: 'I am logged in at the bank. Another site sends a form to the bank in the background. The browser adds my cookies, and the bank believes it was me. It works because cookies are sent automatically. A token in an `Authorization` header is not affected.' } },
        { word: ['SameSite', '`Lax` sends the cookie from other sites only when someone follows a link. `Strict` never does. `None` always does and needs `Secure`.'] },
        { think: { q: '4. What protects against CSRF?', a: 'Cookies with `SameSite=Lax` or `Strict`, no changes through GET, and on the server a check of the `Origin` header or a CSRF token that another site cannot know. I use at least two of them, because `SameSite` treats subdomains as the same site.' } },
        { think: { q: '5. What is clickjacking?', a: 'Another site shows mine in an invisible iframe above its own buttons, so people click on something of mine without knowing it. The protection is the header `Content-Security-Policy: frame-ancestors \'self\'`. The older `X-Frame-Options` does the same with fewer choices.' } }
      ] },
      { title: 'Browser rules: questions 6 to 8', body: [
        { word: ['Origin', '`https://a.example` and `https://a.example:8443` are two origins, but one site.'] },
        { play: { id: 'origin', title: 'Try it: same origin?', task: 'Add `https://shop.example:443/x`. Why is the answer `true`?', js: 'const base = \'https://shop.example/cart\';\nfor (const url of [\'https://shop.example/help\', \'http://shop.example/\', \'https://api.shop.example/\', \'https://shop.example:8443/\']) {\n  console.log(url.padEnd(30), new URL(url).origin === new URL(base).origin);\n}' } },
        { think: { q: '6. What does the same-origin policy forbid?', a: 'JavaScript of one origin may not **read** the data of another: no answers, no DOM, no storage. Sending is often allowed, and pictures and scripts may be loaded. This is exactly why CSRF is possible although the policy exists.' } },
        { word: ['CORS', 'The server answers with `Access-Control-Allow-Origin`. The browser then decides whether the page may read.'] },
        { think: { q: '7. Does CORS protect my API?', a: 'No. It protects people in their browser and **loosens** the same-origin policy. With curl or from a server, anybody can call my API. So authentication and permissions belong on the server. An error in the console because of CORS is repaired on the server, not in the frontend.' } },
        { think: { q: '8. When does the browser send a preflight?', a: 'Before requests that a simple form could not send: other methods such as PUT or DELETE, own headers, or JSON as the content type. It asks with OPTIONS whether this is allowed. `Access-Control-Max-Age` stores the answer, which saves requests.' } }
      ] },
      { title: 'Headers and cookies: questions 9 and 10', body: [
        { word: ['CSP', 'For example `script-src \'self\' \'nonce-r4nd0m\'`: only my own scripts, and inline ones with this one-time value.'] },
        { think: { q: '9. What does a CSP help against, and what not?', a: 'It makes XSS much harder to use, because inserted scripts do not run. It does not repair the hole itself. `unsafe-inline` for scripts takes nearly all of the protection away. I start with `Content-Security-Policy-Report-Only`, look at the reports, and then switch it on.' } },
        { word: ['HttpOnly', 'Together with `Secure` and `SameSite`, it is the normal case for a session cookie.'] },
        { think: { q: '10. Which attributes does a session cookie need?', a: '`HttpOnly`, so that scripts cannot read it. `Secure`, so that it goes only over HTTPS. `SameSite=Lax`, against CSRF. The prefix `__Host-` in the name also fixes it to exactly this host. And a sensible lifetime.' } }
      ] },
      { title: 'Login and everyday work: questions 11 to 15', body: [
        { think: { q: '11. Token in `localStorage` or in a cookie?', a: 'In an `HttpOnly` cookie, because every script on the page can read `localStorage`. The cookie in turn needs protection against CSRF. If a token must be in the browser, then short-lived and in memory. The cleanest form is a backend for the frontend that keeps the tokens.' } },
        { think: { q: '12. What is a JWT?', a: 'A signed text with three parts: header, content, signature. Anybody can **read** it, nobody can change it without being noticed. So nothing secret belongs in it. The weak point: it is valid until it expires, and it is hard to revoke. So short lifetimes.' } },
        { word: ['PKCE', 'The app creates a secret, sends its hash at the beginning, and the secret itself when it fetches the token.'] },
        { think: { q: '13. Why does an SPA need PKCE?', a: 'It cannot keep a fixed client secret, since everybody can read its code. With PKCE, a stolen authorisation code is worthless, because the thief lacks the secret of this one login. The old implicit flow should not be used any more.' } },
        { think: { q: '14. May an API key be in the frontend?', a: 'A secret one never. Everything in the bundle is public, also with the prefix `NEXT_PUBLIC_` or `VITE_`. A public key, for example for maps, is fine if it is limited to my domain and to a quota. All others stay on the server, which passes the request on.' } },
        { think: { q: '15. How do you deal with npm packages?', a: 'Few of them, a lockfile, `npm ci` in the pipeline, automatic updates with tests, and an audit for known gaps. For scripts from a third-party CDN: Subresource Integrity, so that a changed file does not run. Before adding a package, I look at who maintains it.' } }
      ] }
    ],
    deeper: [
      { title: 'Checks in the frontend', body: [
        'Validating a form in the browser is comfort and not protection. Hidden buttons, `disabled` and roles in the state can all be changed in the DevTools. For each of them, there must be a check on the server. If you say this unasked, the interviewer knows that you have understood the model.'
      ] },
      { title: 'Open redirects', body: [
        '`/login?next=https://evil.example`: after the login, the page sends people to a stranger. Accept only paths of your own origin. Check with `new URL(next, location.origin).origin === location.origin`, because `//evil.example` also begins with a slash.'
      ] },
      { title: 'postMessage', body: [
        'With `postMessage`, windows of different origins talk to each other. The receiver must compare `event.origin` with a fixed list, and the sender must name the target instead of `"*"`. Both are often forgotten in widgets and payment frames.'
      ] },
      { title: 'Trusted Types', body: [
        'With the CSP directive `require-trusted-types-for \'script\'`, dangerous places such as `innerHTML` accept only values that a checked function has created. So you find all these places at once, instead of searching for them one by one.'
      ] }
    ],
    walk: [
      'The question that combines everything, with a good answer:',
      { code: { label: '"How would you secure our web app?"', lang: 'text', src: '"I go from the outside to the inside.\n\n Injection: React escapes text. I look for dangerouslySetInnerHTML\n and links from users, sanitise HTML, and add a CSP with a nonce.\n\n Session: an HttpOnly, Secure, SameSite=Lax cookie. For requests\n that change something, the server also checks the Origin header.\n\n Permissions: on the server, for each request and each object.\n The frontend only hides what is not allowed.\n\n Supply chain: a lockfile, automatic updates, few third-party\n scripts, and integrity hashes where they come from a CDN.\n\n Then I would ask what is most valuable here, and begin with that."', notes: ['**An order** instead of a heap of abbreviations.', '**Each protection is listed with its attack.**', '**The last sentence** is what experienced people say: protection costs effort, so it depends on the value.'] } }
    ],
    mistakes: [
      { wrong: '"CORS protects our API."', right: 'It controls reading in the browser. The server must check rights.' },
      { wrong: '"HttpOnly prevents XSS."', right: 'It only keeps the cookie from being read. The script can still act.' },
      { wrong: '"A JWT is encrypted."', right: 'It is signed, and everybody can read it.' },
      { wrong: 'Confusing XSS and CSRF.', right: 'XSS: untrusted code in my page. CSRF: another site uses my cookies.' }
    ],
    say: [
      'XSS means untrusted code runs in my page. Escaping and sanitising prevent it, and a CSP limits the damage. CSRF means another site uses my cookies. SameSite and an origin check or token stop it.',
      'The same-origin policy blocks reading across origins, and CORS relaxes that in a controlled way. Neither replaces authorisation on the server.',
      'I keep the session in an HttpOnly, Secure, SameSite cookie rather than in localStorage, because any injected script could read localStorage.',
      'Everything in the bundle is public. Secrets and permission checks belong on the server.'
    ],
    follow: [
      ['If XSS happens, does an HttpOnly cookie still help?', 'A little. The attacker cannot take the session with them, but can act within the page as long as it is open. So the main goal remains to prevent XSS.'],
      ['How do you embed content of strangers safely?', 'In an iframe from another origin with `sandbox` and only the rights it needs, and `postMessage` with a check of the origin for talking.'],
      ['Why not simply write your own sanitiser?', 'Because browsers repair broken HTML in surprising ways, and attackers know them. DOMPurify is tested against thousands of cases.'],
      ['What do you do when a dependency has a security gap?', 'I check whether our code reaches the affected part, update or override the version, release, and look in the logs for signs of use. Then I write down how we can notice it sooner.']
    ],
    quiz: [
      ['Untrusted code runs in your page. Which attack?', 'XSS'],
      ['Another site sends a request with your cookies. Which attack?', 'CSRF'],
      ['Who repairs a CORS error?', 'The server that is called.'],
      ['Which header stops clickjacking?', '`Content-Security-Policy` with `frame-ancestors`.'],
      ['Can you read the content of a JWT?', 'Yes, everybody can.'],
      ['Which cookie attribute hides it from JavaScript?', '`HttpOnly`']
    ],
    takeaways: [
      'Attack, cause, protection: always all three.',
      'Reading is forbidden, sending is not.',
      'Session in an HttpOnly cookie.',
      'Nothing secret in the bundle.',
      'The server decides.'
    ],
    figures: [
      { id: 'pairs', viewBox: '0 0 360 200', title: 'Attack and protection', desc: 'XSS to escaping and CSP; CSRF to SameSite and token; clickjacking to frame-ancestors; supply chain to lockfile and SRI.', caption: 'Learn them as pairs. Mixing them up is the most frequent mistake.',
        svg: `${[['XSS', 'escape, CSP'], ['CSRF', 'SameSite, token'], ['clickjacking', 'frame-ancestors'], ['bad package', 'lockfile, SRI']].map(([a, b], i) => `${B(4, 6 + i * 48, 140, 40, 'f-red', a)}${A(`M146 ${26 + i * 48} H196`)}${B(200, 6 + i * 48, 156, 40, 'f-green', b)}`).join('')}` }
    ],
    steppers: [
      { id: 'csrf', viewBox: '0 0 360 140', title: 'CSRF, step by step', desc: 'Login at bank, visit evil page, hidden form, SameSite stops the cookie.',
        svg: frames([[['cookie', '', ''], 'You log in at the bank. The browser stores a session cookie.'], [['cookie', 'visit', ''], 'In another tab you open a page of an attacker.'], [['cookie', 'form', 'transfer!'], 'It sends a hidden form to the bank. Without `SameSite`, the browser adds the cookie, and the bank accepts.'], [['cookie', 'form', 'no cookie'], 'With `SameSite=Lax`, the same request goes out without the cookie. The bank answers 401.']].map(([[a, b, c], t]) => [t, `${B(4, 46, 90, 50, 'f-blue', 'browser', a)}${B(134, 46, 92, 50, b ? 'f-red' : 'f-grey', 'evil page', b)}${B(266, 46, 90, 50, c === 'transfer!' ? 'f-red' : c ? 'f-green' : 'f-grey', 'bank', c)}${b ? A('M96 71 H130') : ''}${c ? A('M228 71 H262') : ''}`])) }
    ],
    after: [{ stepper: 'csrf' }],
    demos: [],
    prereqs: [['xss', 'untrusted code in the page'], ['cookies-samesite-csrf', 'cookies and CSRF'], ['same-origin-cors', 'origins and CORS'], ['auth-token-storage', 'where tokens live'], ['security-headers-csp', 'headers']],
    related: ['xss', 'cookies-samesite-csrf', 'same-origin-cors', 'oauth-pkce-sso-logout', 'supply-chain-third-party-sri', 'security-headers-csp'],
    staff: ['Order risks by value and probability, not by how interesting they are.', 'Say how you make the safe way the easy one: lint rules, shared components.', 'Know whom you would call when something has happened.'],
    sources: [
      ['OWASP: Cross Site Scripting Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],
      ['OWASP: CSRF Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html'],
      ['MDN: Same-origin policy', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy'],
      ['MDN: Content Security Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP']
    ],
    portal: { good: ['XSS: untrusted code in my page, stopped by escaping, sanitising and a CSP. CSRF: another site uses my cookies, stopped by `SameSite` and an origin check or token. Clickjacking: `frame-ancestors`.', 'The same-origin policy forbids reading, CORS allows it selectively, and neither protects an API. Session in an `HttpOnly; Secure; SameSite=Lax` cookie. Bundles are public, and the server checks every right.'], code: { lang: 'text', tags: ['security', 'revision'], src: 'Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax\n\nContent-Security-Policy: default-src \'self\'; script-src \'self\' \'nonce-r4nd0m\';\n  object-src \'none\'; base-uri \'none\'; frame-ancestors \'self\'\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin' } }
  });
})();
