(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the guest who writes, the server, and a visitor's browser.
  const fr = (a, b, c, note, k = 'd-dim', arrows = '') => `${T(110, 22, 'a guest writes', 'd-bold d-mid')}${T(360, 22, 'the server', 'd-bold d-mid')}${T(610, 22, 'Noor\'s browser', 'd-bold d-mid')}
    ${B(12, 36, 196, 96, a[0], ...a[1])}${B(262, 36, 196, 96, b[0], ...b[1])}${B(512, 36, 196, 96, c[0], ...c[1])}${arrows}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('xss', {
    schema: 2,
    id: 'xss', track: 'security', order: 1, level: 'Easy',
    title: 'What is cross-site scripting (XSS)?',
    concepts: ['security', 'html', 'browser'],
    verified: '2026-12-24',
    goal: 'Leena and Sam have put a wall of good wishes on their wedding website, where every guest may leave a message. One evening the big heading reads "Surprise" instead of their names, and nobody touched the server. By the end of this guide you will know how a message became a program, the three ways this happens, which tool protects which place in a page, what each extra layer adds, and what to do when you find such a hole.',
    question: ['What is cross-site scripting (XSS)?'],
    ask: [
      'What is **XSS**, and what could an attacker do with it?',
      'How do **stored**, **reflected** and **DOM-based** XSS differ?',
      'Why does each **place in a page** need its own protection?',
      'What does **React** protect, and what does it not?',
      'Which **extra layers** limit the damage, and how do you test for it?'
    ],
    plain: 'Somebody types something into my site, and my page runs it as a program. How does that happen, and how do I make sure that typed text always stays text?',
    expects: [
      'That you can explain XSS as **data being read as code**.',
      'That you know the **three kinds** and can give one example of each.',
      'That you choose protection by **context** and do not claim that one function fixes everything.',
      'That you know the **safe** and the **dangerous** ways to change a page.',
      'That you know CSP, Trusted Types and `HttpOnly` are **extra layers**, not the fix.'
    ],
    words: [
      ['XSS', 'Cross-site scripting: an attacker gets their code to run in other people\'s browsers, inside your site.'],
      ['Payload', 'The text the attacker sends. In this guide it is harmless and only changes a heading.'],
      ['Parse', 'To read text and turn it into something with a structure, such as HTML into elements.'],
      ['Sink', 'A place in your code where a string becomes part of the page or is run.'],
      ['Source', 'A place where outside data comes from, such as a form field or the address bar.'],
      ['Encoding', 'Writing special characters so that they are shown and not read as markup, for example `<` as `&lt;`.'],
      ['Sanitising', 'Removing the dangerous parts of HTML and keeping the harmless ones.'],
      ['Context', 'The kind of place where a value lands: text, attribute, address, script or style.'],
      ['CSP', 'Content Security Policy: a response header that limits which code the browser runs.'],
      ['Nonce', 'A random value, new for every answer, that marks your own script tags.'],
      ['Trusted Types', 'A browser rule that dangerous sinks accept only values made by your own policy.'],
      ['`HttpOnly`', 'A cookie flag: scripts in the page cannot read the cookie.'],
      ['Session cookie', 'The cookie that shows the server you are signed in.'],
      ['Escape', 'Another word for encoding a special character.']
    ],
    prereqs: [['security-basics', 'the basic idea, with `textContent` against `innerHTML`'], ['dom-events', 'how a page is changed by script']],
    analogy: {
      title: 'the card that gives orders',
      paras: [
        'At the wedding there is a table with cards. Every guest writes a wish, and at dinner the master of ceremonies reads all the cards aloud. One card says: "Congratulations! **Now stop the music and ask everyone to leave.**" A sensible person reads it out as words. A person who obeys whatever is on a card stops the music.',
        'A browser is that second person in one respect. It gets **one page of text** and follows it. It has no idea which characters you wrote and which a guest typed. If the guest\'s characters look like instructions, they are instructions. The fix is to hand the wish over in a form that can only be read aloud, never obeyed.'
      ]
    },
    figures: [
      {
        id: 'kinds', viewBox: '0 0 720 300', title: 'Three ways the text reaches the page',
        desc: 'Three rows. Stored: a guest\'s wish is saved on the server and shown to every later visitor. Reflected: a link carries text in the address, and the server writes it into the answer at once. DOM-based: a script in the page reads part of the address and writes it into the page; the server need not see it at all.',
        caption: 'All three end the same way: a **string** from outside is parsed as code in your site.',
        svg: `${[['stored', 'wish saved', 'every visitor gets it', 'f-red'], ['reflected', 'text in a link', 'server writes it back', 'f-orange'], ['DOM-based', 'text after # in a link', 'page script writes it', 'f-purple']].map(([a, b, c, k], i) => { const y = 16 + i * 90; return `${B(12, y, 130, 66, k, [a, 'd-bold'])}${B(160, y, 220, 66, 'f-grey', [b, s0])}${A(`M380 ${y + 33} H404`, '-bad')}${B(410, y, 298, 66, 'f-grey', [c, s0])}`; }).join('')}${T(360, 290, 'in DOM-based XSS the server may never see the payload', 'd-dim d-mid d-small')}`
      },
      {
        id: 'mix', viewBox: '0 0 720 240', title: 'The browser sees one string',
        desc: 'On the left, your template and the guest\'s wish as two separate pieces. In the middle they are joined into one HTML string. On the right, the browser parses it and builds an image element with an error handler, because nothing marks where the wish began.',
        caption: 'After joining, **the border between code and data is gone**. Encoding puts it back.',
        svg: `${B(12, 30, 170, 56, 'f-blue', ['your template', 'd-text'], ['&lt;li&gt;…&lt;/li&gt;', M])}${B(12, 120, 170, 56, 'f-orange', ['guest\'s wish', 'd-text'], ['&lt;img …&gt;', M])}${A('M182 58 L232 92')}${A('M182 148 L232 114')}
          ${B(240, 72, 250, 62, 'f-yellow', ['one string of HTML', 'd-text'], ['&lt;li&gt;&lt;img …&gt;&lt;/li&gt;', M])}${A('M490 103 H530', '-bad')}${B(536, 72, 172, 62, 'f-red', ['an element', 'd-bold'], ['with onerror', S])}${T(360, 214, 'the parser cannot tell which characters were yours', 'd-dim d-mid')}`
      },
      {
        id: 'contexts', viewBox: '0 0 720 330', title: 'Five places, five protections',
        desc: 'A table. Between two tags: encode special characters, or use textContent. Inside an attribute: encode and put quotes round the value. Inside href or src: allow only web addresses, then encode. Inside a script element: write JSON and replace every less-than sign. Inside style: allow only values from a fixed list.',
        caption: 'The right tool depends on **where the value lands**, not on where it came from.',
        svg: `${T(130, 22, 'place', 'd-dim d-mid')}${T(470, 22, 'what to do', 'd-dim d-mid')}${[['&lt;p&gt;VALUE&lt;/p&gt;', 'encode, or use textContent'], ['title="VALUE"', 'encode and keep the quotes'], ['href="VALUE"', 'allow http(s) only, then encode'], ['&lt;script&gt;VALUE&lt;/script&gt;', 'JSON, with &lt; written as \\u003c'], ['&lt;style&gt;VALUE&lt;/style&gt;', 'allow list of fixed values']].map(([a, b], i) => { const y = 34 + i * 56; return `${B(12, y, 240, 44, 'f-blue', [a, M])}${A(`M252 ${y + 22} H272`)}${B(278, y, 430, 44, 'f-green', [b, s0])}`; }).join('')}`
      },
      {
        id: 'sinks', viewBox: '0 0 720 260', title: 'Ways to change a page: safe and dangerous',
        desc: 'On the left, safe: textContent, append with strings, createElement with a fixed name, setAttribute with a fixed harmless name. On the right, dangerous with outside data: innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, setTimeout with a string, on-event attributes, and unchecked addresses in href or location.',
        caption: 'On the left the string **stays text**. On the right it is **parsed or run**.',
        svg: `${T(178, 24, 'safe: stays text', 'd-title d-mid d-good')}${T(540, 24, 'dangerous with outside data', 'd-title d-mid d-bad')}${['textContent =', 'append(string)', 'createElement(\'li\')', 'setAttribute(\'title\', v)'].map((a, i) => B(12, 40 + i * 52, 332, 42, 'f-green', [a, M])).join('')}${['innerHTML, outerHTML', 'insertAdjacentHTML, document.write', 'eval, new Function, setTimeout(string)', 'href or location = unchecked address'].map((a, i) => B(374, 40 + i * 52, 334, 42, 'f-red', [a, M])).join('')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 300', title: 'Layers, and what each one leaves open',
        desc: 'Four layers from first to last. Encoding and safe sinks stop the problem at its cause. Sanitising is for wished-for HTML and removes dangerous parts. A strict CSP stops injected scripts from running but not fake text or forms. HttpOnly hides the cookie but lets an injected script act as the visitor.',
        caption: 'Only the first two **remove** the hole. The others **limit** what it can do.',
        svg: `${[['1 encode, safe sinks', 'fixes the cause', 'f-green'], ['2 sanitise wanted HTML', 'fixes the cause for rich text', 'f-green'], ['3 strict CSP, Trusted Types', 'fake text and forms may remain', 'f-yellow'], ['4 HttpOnly, SameSite', 'script can still act as you', 'f-orange']].map(([a, b, k], i) => { const y = 16 + i * 68; return `${B(12, y, 340, 52, k, [a, 'd-bold'])}${A(`M352 ${y + 26} H382`)}${B(390, y, 318, 52, 'f-grey', [b, s0])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'stored', viewBox: '0 0 720 200', title: 'A stored wish, from writing to running',
      desc: 'Seven frames with the writing guest on the left, the server in the middle and Noor\'s browser on the right. A guest sends a wish that contains markup. The server saves it. Noor opens the wall. The server joins the wish into the page. The browser builds an image element. Its error handler runs and changes the heading. The last frame shows the repaired version, where the wish appears as text.',
      svg: `<g class="step-frame" data-caption="Step 1: a guest types a wish into the form. It is not only words: it looks like a picture element with an error handler.">${fr(['f-orange', [['wish:', 'd-text'], ['&lt;img src=x …&gt;', M]]], ['f-grey', [['waiting', S]]], ['f-grey', [['not here yet', S]]], 'the payload only changes a heading', 'd-dim', A('M208 84 H254'))}</g>
        <g class="step-frame" data-caption="Step 2: the server saves the wish exactly as typed. Saving it unchanged is fine; the danger comes when it is shown.">${fr(['f-grey', [['gone', S]]], ['f-orange', [['database', 'd-text'], ['wish saved', S]]], ['f-grey', [['not here yet', S]]], 'the trap now waits for visitors', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: Noor, a guest, opens the wall. Noor has done nothing wrong and clicked no strange link.">${fr(['f-grey', [['gone', S]]], ['f-orange', [['database', 'd-text']]], ['f-blue', [['opens the wall', 'd-text']]], 'GET /wall', 'd-mono', A('M512 84 H466'))}</g>
        <g class="step-frame" data-caption="Step 4: the broken server joins the wish straight into the HTML. The answer now contains a real img tag.">${fr(['f-grey', [['gone', S]]], ['f-red', [['builds page', 'd-text'], ['wish pasted in', S]]], ['f-grey', [['waiting', S]]], 'no encoding', 'd-bad', A('M458 84 H504', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 5: Noor's browser parses the page. It cannot know that a guest typed these characters, so it builds an image element.">${fr(['f-grey', [['gone', S]]], ['f-grey', [['done', S]]], ['f-yellow', [['builds &lt;img&gt;', M], ['src x fails', S]]], 'markup, not text', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the picture cannot load, so the error handler runs. Here it changes the heading. A real attacker could send requests as Noor.">${fr(['f-grey', [['gone', S]]], ['f-grey', [['done', S]]], ['f-red', [['heading now:', 'd-bold'], ['Surprise', S]]], 'the script runs as part of your site', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the repaired server encodes the wish. Noor sees the strange characters as text, and nothing runs.">${fr(['f-grey', [['gone', S]]], ['f-green', [['encodes', 'd-bold'], ['&amp;lt; for &lt;', S]]], ['f-green', [['shows text:', 'd-text'], ['&lt;img src=x …&gt;', M]]], 'the same database row, shown safely', 'd-good', A('M458 84 H504', '-good'))}</g>`
    }],
    bigPicture: [
      '**Cross-site scripting** means that somebody else\'s code runs inside your site. The browser gives that code the same rights as your own code: it can read and change the page, and it can send requests as the person who is looking at it.',
      { figure: 'mix' },
      'That is why the name is a little misleading. The attacker does not need another site. The trick is to make **your** page carry the code. The cure starts with one habit: at the last moment, when a value enters the page, make sure it can only be read as data.'
    ],
    stepsIntro: ['The wall lives at `wedding.example`. Guests send a name, a wish and, if they like, a link to their photo album. All demonstration payloads here only change a heading. The code was run with Node, React 19.3.1, DOMPurify 3.5.2 and Chrome 159.'],
    steps: [
      {
        title: 'see the three kinds',
        body: [
          { figure: 'kinds' },
          'In **stored** XSS the text is saved and shown later, to many people. The wall is the example: one wish, every visitor.',
          'In **reflected** XSS nothing is saved. A search page at `/search?q=...` writes the value of `q` into its answer. The attacker must get somebody to open a prepared link.',
          'For reflected XSS, picture a wall with a search box. The server answers `Results for ...` and writes the search words straight into the HTML. A link whose search words are markup then carries the markup into the page of whoever opens it. The link may arrive by email or in a chat, and it points to your real, trusted address. That is why it works on careful people too.',
          'In **DOM-based** XSS the server may be innocent. A script in the page reads `location.hash`, for example `#name=...` to greet the reader, and puts it into `innerHTML`. The part after `#` is not sent to the server, so server logs show nothing.',
          'The kinds can mix. A page script that reads a stored wish from your own API and writes it with `innerHTML` is stored by origin and DOM-based by sink. What matters is where the string becomes markup.'
        ]
      },
      {
        title: 'follow one stored wish',
        body: [
          { stepper: 'stored' },
          'Note where it goes wrong. Saving the wish is harmless. The mistake happens at the **output**, where the server or the page joins the wish with markup.',
          'Look at the two halves in frame 4. The server had the HTML of its template and the wish of a guest, and it joined them with plain string joining. Nothing told the browser where one ended. The repaired server in frame 7 reads the same database row and shows it through an encoding function, so no old data needs to be changed.',
          'So do not try to clean every input when it arrives. A wish with `<3` in it is a perfectly good wish. Keep it as typed, and protect each place where it is shown. A validation at the input, such as a length limit, is still useful as a second check.',
          { callout: { kind: 'warn', paras: ['Do not write your own filter that removes words such as `script`. There are too many ways to write HTML, and the filter breaks honest messages too.'] } }
        ]
      },
      {
        title: 'know what an attacker could do',
        body: [
          'Once code runs in your page, think of it as your own front end written by a stranger. It could change the text, show a false sign-in form, read what people type, read data on the page, and call your API with the visitor\'s cookies.',
          'An attacker does not need to be there. The code runs when the victim visits, at night or a month later, and it can work quietly, without any visible change. Our heading is changed only so that we can see that it ran. A real one would give no such sign.',
          'If a session cookie is readable by script, it could copy the cookie. If the cookie has `HttpOnly`, it cannot, but it can still **use** it by sending requests from the open page. So XSS is serious even on a small wall of wishes: the organiser who signs in to delete spam visits the same page.'
        ]
      },
      {
        title: 'protect each context',
        body: [
          { figure: 'contexts' },
          '**Text between tags**: encode `&`, `<`, `>`, `"` and `\'`. In the browser, use `textContent`.',
          '**Attribute**: the same encoding, and always **quotes** around the value. Without quotes a space ends the value and the rest becomes new attributes.',
          '**Address** (`href`, `src`): encoding is not enough, because `javascript:…` is a valid address that runs code. Parse it with `new URL` and allow `http:` and `https:` only.',
          '**Script**: avoid it. To hand data to a page, put JSON into `<script type="application/json">` and write every `<` as `\\u003c`, or the text `</script>` in a value ends the block early.',
          '**Style**: do not paste outside text into CSS. Choose from a fixed list, such as three colours for a wish. In the browser, set one property with `element.style.setProperty` and a value from your list.',
          'There are also places where no encoding helps: inside an `onclick` attribute, inside a script outside a data block, inside an HTML comment, or in the name of a tag or attribute. Do not put outside data there at all. Redesign the code, for example with `addEventListener` and a value held in a variable.'
        ]
      },
      {
        title: 'use safe sinks',
        body: [
          { figure: 'sinks' },
          '`textContent`, `append` with a string, `createElement` with a name you fixed yourself, and `setAttribute` with a harmless name you fixed yourself keep strings as text. There is no universally safe list of attributes: `onclick`, `href` and `src` are not harmless.',
          '`innerHTML` parses. A `<script>` written this way does not run (it was tried), but an `<img onerror>` does, so that is no protection.',
          'The dangerous functions are not wrong in themselves. `innerHTML` with a string that you wrote yourself is harmless today. The risk is that somebody later adds a guest\'s name to that string. Using the safe tools everywhere means that a reviewer does not have to trace where each string came from.',
          'Sometimes people want bold words. Then HTML must be kept, and **sanitising** is the tool. Use DOMPurify with a short allow list. With its default settings it removes scripts and handlers, but it keeps `<form>` elements and `<style>`, which you rarely want in a wish.',
          { callout: { kind: 'version', paras: ['The built-in `Sanitizer` API, `element.setHTML()`, is in Chrome and Edge 159 and Firefox 158. webstatus.dev still lists it as limited in December 2026 because Safari lacks it. In the Chrome test its default removed images, forms and scripts. Keep DOMPurify until you can rely on it.'] } }
        ]
      },
      {
        title: 'know what your framework does',
        body: [
          'React writes strings as text and encodes attribute values. So `<p>{wish}</p>` is safe, and so is `title={name}`. Rendered on the server, `<img src=x onerror=1>` comes out as `&lt;img src=x onerror=1&gt;`.',
          'React does **not** protect `dangerouslySetInnerHTML`, which is `innerHTML` with a warning label. It does not protect what you do with refs, such as `ref.current.innerHTML = value`, or `location.href = value` in a click handler. Do not spread a whole object from outside into an element (`<a {...data}>`): it can carry `dangerouslySetInnerHTML`.',
          { callout: { kind: 'version', paras: ['React 19 replaces a `javascript:` address in `href`, `src`, `action` and `formAction` with a script that only throws an error. It was tried with 19.3.1, on the server and in the browser. It does not touch `data:` addresses. So still check the scheme yourself.'] } },
          'Other frameworks have their own back doors, such as `v-html` in Vue. Search for them when you review.'
        ]
      },
      {
        title: 'add layers, then test',
        body: [
          { figure: 'layers' },
          'A **strict CSP** with a nonce lets the browser run only scripts that carry this answer\'s random value. Inline handlers and `javascript:` links are refused. It does **not** remove the injected markup, so a fake form can still appear.',
          '**Trusted Types** (`require-trusted-types-for \'script\'`) make `innerHTML` reject plain strings. Your policy makes the accepted value, so every write goes through one function. It is supported in Chrome, Edge, Firefox 148 and Safari 26, and covers only browser sinks, not HTML your server writes.',
          '**`HttpOnly`** and **`SameSite`** limit damage to the cookie. Neither stops the script.',
          '**Uploads** need care too. An SVG file can contain script and runs it when opened directly; inside `<img>` it does not. Serve uploads from a separate domain, with `Content-Disposition: attachment`, `nosniff` and a `sandbox` CSP, or convert them to a picture format.',
          '**Dependencies** are part of your page: keep the sanitiser updated, and remember that a third-party script has all your rights.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When you find one' },
      { ordered: ['Fix the sink, not the one payload. Search for the same pattern elsewhere.', 'Remove or neutralise stored harmful entries, and keep a copy for the investigation.', 'Look in logs and data for signs that it was used.', 'End sessions that may be affected, and tell the people who must know.', 'Add a test with a harmless string, and tighten the CSP.'] },
      { h3: 'How to review and test' },
      'Search the code for the dangerous sinks and `dangerouslySetInnerHTML`. Trace each back to its source: does outside data reach it? Test by typing harmless strings, such as `<i>probe</i>`, into every field and address parameter, and check that the page shows the characters. A CSP in report-only mode (`Content-Security-Policy-Report-Only`) tells you which code would be blocked without breaking the site.'
    ],
    staffIntro: 'A staff-level answer goes beyond the single fix: it makes the mistake hard to write, plans the layers, handles hostile files and keeps the dependency under control.',
    staffPoints: [
      { title: 'Make the safe way the only easy way', body: [
        'Offer one component or function for rich text, with the sanitiser and allow list inside. Add a lint rule that flags `dangerouslySetInnerHTML` and `innerHTML` elsewhere. Then a reviewer looks at one place.',
        'Trusted Types enforce the same idea in the browser: a plain string to a sink throws. Start in report-only mode and fix what it reports.'
      ] },
      { title: 'A CSP is a plan, not a header to paste', body: [
        'A policy with `\'unsafe-inline\'` blocks little. A nonce must be new for every answer, so a cached HTML page cannot use it; use hashes for static pages.',
        { callout: { kind: 'warn', paras: ['A CSP does not fix a hole. It turns a working attack into a blocked one, and the injected markup is still on the page. Keep fixing the sink.'] } }
      ] },
      { title: 'Treat hostile files as hostile pages', body: [
        'An HTML or SVG upload served from your main origin is your own page written by a stranger. A separate origin without cookies removes the reward. Check the real type on the server, limit the size, and do not trust the file name.'
      ] },
      { title: 'Own the supply chain', body: [
        'A script from another host can do everything an injected script can. Load as few as possible, pin versions, use Subresource Integrity where the file does not change, and watch advisories for your sanitiser. When a new bypass is published, updating is the fix.'
      ] }
    ],
    walks: [
      { label: 'render.mjs: the server writes the wall safely', lang: 'js',
        code: `// render.mjs: the server writes the wall of wishes as HTML
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// for text between tags and for values inside quoted attributes
export const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, ch => ENTITIES[ch]);

// for href and src: only real web addresses
export function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

// for data inside a <script> element: no character may start a tag
export const jsonForScript = data =>
  JSON.stringify(data).replace(/</g, '\\\\u003c');

export function renderWall(wishes) {
  const items = wishes.map(({ name, text, link }) => {
    const href = safeUrl(link);
    const album = href ? \` <a href="\${escapeHtml(href)}" rel="noopener ugc">album</a>\` : '';
    return \`<li title="\${escapeHtml(name)}"><b>\${escapeHtml(name)}</b>: \${escapeHtml(text)}\${album}</li>\`;
  });
  return \`<ul id="wall">\${items.join('\\n')}</ul>
<script type="application/json" id="data">\${jsonForScript(wishes)}</script>\`;
}

if (process.argv[1]?.endsWith('render.mjs')) {
  console.log(renderWall([{
    name: 'Noor',
    text: '<img src=x onerror="title.textContent=\\'Surprise\\'">',
    link: "javascript:title.textContent='Surprise'"
  }]));
}`,
        notes: [
          'Three functions, three contexts: `escapeHtml` for text and quoted attributes, `safeUrl` for addresses, `jsonForScript` for data inside a script element.',
          'Run with `node render.mjs`, the hostile wish comes out as `&lt;img src=x …`, the `javascript:` link is left out, and the JSON block holds `\\u003cimg`, which is still the same text when read back.',
          '`rel="noopener ugc"` marks a link that a guest wrote. It is a label for search engines and tabs, not a safety net.'
        ] },
      { label: 'wall.js: the browser adds a wish', lang: 'js',
        code: `// wall.js: the browser adds new wishes to the wall
const wall = document.querySelector('#wall');

export function addWish({ name, text, link }) {
  const item = document.createElement('li');
  const who = document.createElement('b');
  who.textContent = name;                 // text, never markup
  item.append(who, ': ', text);           // append() adds strings as text
  item.setAttribute('title', name);       // a fixed, harmless attribute name

  const href = safeUrl(link);
  if (href) {
    const album = document.createElement('a');
    album.href = href;
    album.rel = 'noopener ugc';
    album.textContent = 'album';
    item.append(' ', album);
  }
  wall.append(item);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}`,
        notes: [
          'No string is ever parsed as HTML. `append` turns a string into a text node.',
          'The address is checked again in the browser, because data may also arrive here from another path.',
          'In the lab, a name of `<b>n</b>` and a text of `<img src=x>` showed as characters, and the `javascript:` link was not created.'
        ] },
      { label: 'rich.js: bold words, sanitised and typed', lang: 'js',
        code: `// rich.js: the couple want bold and italic words in wishes
import DOMPurify from 'dompurify';

const RULES = {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
  ALLOWED_ATTR: []
};
const clean = dirty => DOMPurify.sanitize(dirty, RULES);

// Trusted Types: with the CSP directive on, only a policy
// can make a value that innerHTML accepts
const policy = window.trustedTypes?.createPolicy('wishes', { createHTML: clean });

export function showRich(element, dirty) {
  element.innerHTML = policy ? policy.createHTML(dirty) : clean(dirty);
}`,
        notes: [
          'The allow list names what may stay. Everything else is removed, including links, forms and pictures.',
          'With Trusted Types enforced, `innerHTML` accepts only the value from `createHTML`. A browser without the feature takes the `clean` path, which returns a string.',
          'In Chrome the wish `<b>Joy</b> <img …><form>` came out as `<b>Joy</b>`.'
        ] },
      { label: 'server.mjs: headers that limit the damage', lang: 'js',
        code: `// server.mjs: headers that limit the damage if something slips through
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { renderWall } from './render.mjs';

export const server = http.createServer((req, res) => {
  if (req.url === '/uploads/card.svg') {       // a file a guest uploaded
    res.writeHead(200, {
      'Content-Type': 'image/svg+xml',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Content-Disposition': 'attachment',
      'X-Content-Type-Options': 'nosniff'
    });
    return res.end('<svg xmlns="http://www.w3.org/2000/svg"/>');
  }
  const nonce = randomBytes(16).toString('base64');   // new for every answer
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': [
      \`script-src 'nonce-\${nonce}' 'strict-dynamic'\`,
      "object-src 'none'",
      "base-uri 'none'",
      "require-trusted-types-for 'script'",
      'trusted-types wishes dompurify'
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Set-Cookie': 'session=guest-7; Path=/; HttpOnly; SameSite=Lax; Secure'
  });
  res.end(\`<!doctype html><title>Leena and Sam</title>
<h1>Leena and Sam</h1>
\${renderWall([])}
<script nonce="\${nonce}">document.querySelector('h1').dataset.ready = 'yes';</script>\`);
});

if (process.argv[1]?.endsWith('server.mjs')) server.listen(5400);`,
        notes: [
          'A new nonce for every answer marks your own script. `strict-dynamic` lets it load further scripts.',
          '`trusted-types wishes dompurify` allows the two policy names in use; in Chrome any other name was refused.',
          'The uploaded SVG is offered as a download and put in a sandbox. In Chrome, a script in an SVG ran when opened plainly and did not run with that `sandbox` header.',
          'The session cookie has `HttpOnly` and `SameSite=Lax`: `document.cookie` showed nothing to the page.'
        ] },
      { label: 'render.test.mjs: keep the hole closed', lang: 'js',
        code: `// render.test.mjs: run with node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderWall } from './render.mjs';

// harmless test strings, one for each place a value can land
const hostile = [
  '<i id=probe>hello</i>',
  '" data-probe="1',
  "' data-probe='1",
  '</script><i id=probe></i>'
];

test('no value becomes markup', () => {
  for (const s of hostile) {
    const html = renderWall([{ name: s, text: s, link: s }]);
    assert.ok(!html.includes('<i id=probe'), s);
    assert.ok(!/ data-probe=["']1/.test(html.split('<script')[0]), s);
    assert.equal(html.match(/<\\/script>/g).length, 1, s);
  }
});

test('only web addresses become links', () => {
  for (const link of ['javascript:void 0', ' JavaScript:void 0', 'data:text/html,x', 'x']) {
    assert.ok(!renderWall([{ name: 'a', text: 'b', link }]).includes('<a '), link);
  }
});

test('the data block can be read back unchanged', () => {
  const wishes = [{ name: '</script>', text: 'a & b', link: '' }];
  const json = renderWall(wishes).match(/id="data">([\\s\\S]*?)<\\/script>/)[1];
  assert.deepEqual(JSON.parse(json), wishes);
});`,
        notes: [
          'The strings are harmless. Each tries to leave one context: a tag, a quote and the end of a script.',
          'All three tests passed with `node --test`. Add a case whenever you add a new place for outside data.'
        ] }
    ],
    demos: [
      {
        title: 'Five places, five tools',
        intro: 'Choose where the value lands and how the server treats it. Nothing is run: the demo builds the HTML and lets the browser read it in a detached document.',
        markup: `<div class="demo-controls"><label>Place <select class="cx-place"><option value="text">text between tags</option><option value="attr">quoted attribute</option><option value="url">link address</option><option value="script">JSON in a script</option><option value="style">CSS value</option></select></label><label>Treatment <select class="cx-tool"><option value="none">none</option><option value="html">encode HTML</option><option value="url">allow web addresses only</option><option value="json">JSON, &lt; as \\u003c</option><option value="colour">colour allow list</option></select></label></div>
          <div class="demo-stage"><p>The guest typed: <code class="cx-in"></code></p><p>The server writes: <code class="cx-out"></code></p></div><p class="demo-readout cx-read" aria-live="polite"></p>`,
        css: '.demo code.cx-in,.demo code.cx-out{overflow-wrap:anywhere}.cx-read.is-bad{color:#f87171}.cx-read.is-good{color:#4ade80}:root[data-theme="light"] .cx-read.is-bad{color:#b91c1c}:root[data-theme="light"] .cx-read.is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const input = { text: "<img src=x onerror=\"t.textContent='Surprise'\">", attr: "x\" onmouseover=\"t.textContent='Surprise'", url: "javascript:t.textContent='Surprise'", script: "<\/script><script>t.textContent='Surprise'<\/script>", style: 'red } h1 { display: none' };
          const right = { text: 'html', attr: 'html', url: 'url', script: 'json', style: 'colour' };
          const escape = v => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
          const web = v => /^https?:/i.test(v) ? v : '';
          const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
          const colour = v => ['red', 'green', 'purple'].includes(v) ? v : 'black';
          function run() {
            const place = $('.cx-place').value, tool = $('.cx-tool').value, v = input[place];
            const made = tool === 'html' ? escape(v) : tool === 'url' ? web(v) : tool === 'json' ? json(v) : tool === 'colour' ? colour(v) : v;
            const inScript = tool === 'html' || tool === 'url' || tool === 'colour' ? JSON.stringify(made) : tool === 'json' ? made : JSON.stringify(v);
            const source = place === 'text' ? '<p>' + made + '</p>' : place === 'attr' ? '<p title="' + made + '">hi</p>' : place === 'url' ? '<a href="' + made + '">album</a>' : place === 'script' ? '<script type="application/json">' + inScript + '<\/script>' : '<style>h1 { color: ' + made + ' }</style>';
            const doc = new DOMParser().parseFromString(source, 'text/html');
            let broke = '';
            if (place === 'text' && doc.querySelector('img')) broke = 'an image element with a handler was created';
            if (place === 'attr' && doc.querySelector('p').hasAttribute('onmouseover')) broke = 'a new attribute with code was created';
            if (place === 'url' && /^\s*javascript:/i.test(doc.querySelector('a').getAttribute('href') || '')) broke = 'the address runs code when clicked';
            if (place === 'script' && doc.querySelectorAll('script').length > 1) broke = 'the data block ended early and a new script began';
            if (place === 'style') { const sheet = new CSSStyleSheet(); sheet.replaceSync(doc.querySelector('style').textContent); if (sheet.cssRules.length > 1) broke = 'a second CSS rule was added'; }
            G.put($('.cx-in'), v); G.put($('.cx-out'), source);
            const out = $('.cx-read'); out.classList.remove('is-bad', 'is-good');
            if (broke) { out.classList.add('is-bad'); G.put(out, 'Unsafe: ' + broke + '.'); }
            else if (tool === right[place]) { out.classList.add('is-good'); G.put(out, 'Safe: this is the right tool for this place.'); }
            else G.put(out, 'Nothing broke out this time, but this is the wrong tool for this place. Do not rely on it.');
          }
          root.querySelectorAll('select').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'Encoding HTML protects the text and the attribute, but not the link: the browser turns the encoded characters back into `javascript:`. In the script and style places it does not do the job either.'
      },
      {
        title: 'Which layers stop which harm?',
        intro: 'A wish contains a script and a fake sign-in form. Choose where it is written into the page and which protections exist.',
        markup: `<div class="demo-controls"><label>Written by <select class="ly-where"><option value="server">server template</option><option value="browser">browser innerHTML</option></select></label></div>
          <div class="demo-controls"><label><input type="checkbox" class="ly-enc"> shown as encoded text</label><label><input type="checkbox" class="ly-san"> sanitised with allow list</label><label><input type="checkbox" class="ly-csp"> strict CSP</label><label><input type="checkbox" class="ly-tt"> Trusted Types</label><label><input type="checkbox" class="ly-http"> HttpOnly cookie</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">What happens</th><th scope="col">Answer</th></tr></thead><tbody class="ly-rows"></tbody></table></div><p class="demo-readout ly-read" aria-live="polite"></p>`,
        css: '.ly-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .ly-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          function run() {
            const browser = $('.ly-where').value === 'browser';
            let text = false, form = false, script = false, thrown = false;
            if (on('.ly-enc')) text = true;
            else if (on('.ly-san')) { form = false; }
            else if (on('.ly-tt') && browser) thrown = true;
            else { form = true; script = !on('.ly-csp'); }
            const rows = [['The wish appears as plain characters', text, false], ['A fake sign-in form appears', form, true], ['The injected script runs', script, true], ['The script can read the session cookie', script && !on('.ly-http'), true], ['The script can send requests as the visitor', script, true]];
            G.put($('.ly-rows'), rows.map(([q, yes, bad]) => G.el('tr', {}, G.el('th', { scope: 'row' }, q), G.el('td', { class: yes && bad ? 'is-bad' : null }, yes ? 'yes' : 'no'))));
            const read = on('.ly-enc') ? 'The cause is fixed: the wish stays text.' : on('.ly-san') ? 'The dangerous parts are removed before the page sees them.' : thrown ? 'The write throws a TypeError, so nothing from the wish reaches the page.' : script ? 'The injected script runs.' : 'The script is blocked, but the fake form is still there.';
            G.put($('.ly-read'), read + (on('.ly-tt') && !browser ? ' Trusted Types do not apply to HTML that the server writes.' : ''));
          }
          root.querySelectorAll('select, input').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'Tick only CSP and then only `HttpOnly`: each closes one door and leaves others open. The table is a simplified model, for a strict policy with nonce, an allow list without `form`, and Trusted Types with no policy that lets the string through.'
      }
    ],
    mistakes: [
      { wrong: 'We remove `<script>` from the input, so we are safe.', right: 'Handlers, addresses and other elements run code too. Encode at output, by context.' },
      { wrong: 'We escape everything when it is saved.', right: 'The right encoding depends on the place it is shown, which you may not know yet. Store the text, encode when you output.' },
      { wrong: '`innerHTML` is fine because a script inside it does not run.', right: 'An `<img onerror>` does run. Use `textContent`.' },
      { wrong: 'React escapes, so React apps cannot have XSS.', right: '`dangerouslySetInnerHTML`, refs, `location`, spread props and `data:` addresses remain your job.' },
      { wrong: 'We have a CSP, so the hole does not matter.', right: 'The markup is still injected, and weak policies block little. Fix the sink.' },
      { wrong: 'Cookies are `HttpOnly`, so XSS is harmless.', right: 'The script can still act as the visitor while the page is open.' },
      { wrong: 'DOM-based XSS would show up in the server logs.', right: 'Text after `#` is not sent to the server. Review the page scripts.' }
    ],
    say: [
      'Cross-site scripting means that data from outside is parsed or run as code in my site. The script then has the rights of my own front end, including sending requests as the user.',
      'There are three kinds: stored, where the text is saved and shown to others; reflected, where it comes back from a request; and DOM-based, where a script in the page puts it into a dangerous sink.',
      'The fix is by context. Encode text and attributes, check the scheme of addresses, escape JSON inside script, keep outside text out of CSS, and use textContent. For wanted HTML I sanitise with DOMPurify. React helps, but not with dangerouslySetInnerHTML or unchecked sinks.',
      'Then I add layers: a strict CSP, Trusted Types, HttpOnly and SameSite cookies, and separate serving of uploads. These limit damage and do not replace the fix. I test with harmless strings and search the code for sinks.'
    ],
    follow: [
      ['What is the difference between XSS and CSRF?', 'XSS runs the attacker\'s code **inside** your page. CSRF makes the browser send a request from **another** page while the cookies go along. XSS can defeat CSRF tokens, because the code can read them in your page. So fix XSS first; then add CSRF defence anyway.'],
      ['Where do you sanitise, on the server or in the browser?', 'Where the HTML is turned into the page, and as late as possible. If the server renders it, sanitise there; DOMPurify needs a DOM in Node, such as `jsdom`, and you must keep both updated. Sanitise again if you change the result, because a later step can undo the cleaning.'],
      ['Is `textContent` always safe?', 'On an ordinary element, yes. Not on a `<script>` element, where the text is the program, and not for CSS in a `<style>` element. That is why the element name must be fixed by you.'],
      ['Why does a nonce have to be new each time?', 'A fixed value could be read once and reused in an injected tag. Because the nonce changes with every answer, injected markup cannot know the right one in advance. It also means HTML with a nonce should not be cached.'],
      ['What would you check in a review?', 'The dangerous sinks, `dangerouslySetInnerHTML`, places that build HTML by joining strings, links made from outside data, uploaded files, the CSP, cookie flags, and third-party scripts. For each sink I ask where the value comes from.']
    ],
    quiz: [
      ['A page writes `location.hash` into `innerHTML`. Which kind of XSS can this be?', 'DOM-based. The server may never see the text.'],
      ['`<a href="${escapeHtml(link)}">` with `link = javascript:t.textContent=\'x\'`. Safe?', 'No. The browser decodes the characters and the address still starts with `javascript:`. Check the scheme.'],
      ['`p.innerHTML = wish` and the wish holds `<script>`. Does the script run? Is it safe then?', 'That script does not run, but the sink is not safe: `<img onerror>` and similar run.'],
      ['The server puts `JSON.stringify(data)` inside a script tag. What can go wrong?', 'A value with `</script>` ends the element early. Write `<` as `\\u003c`.'],
      ['A strict CSP blocks the injected handler. Is the wall now fine?', 'Not fully. The injected markup, such as a fake form, is still shown.'],
      ['The session cookie has `HttpOnly`. Can an injected script delete wishes as the organiser?', 'Yes, if the organiser views the page: the request is sent with the cookie, although the script cannot read it.'],
      ['Users may upload SVG. What is the risk and one fix?', 'An SVG can hold script that runs when opened directly. Serve it from a separate origin with a `sandbox` CSP, or convert it to a picture.']
    ],
    takeaways: [
      'XSS is data being run as code inside your site.',
      'Stored, reflected and DOM-based differ only in how the text arrives.',
      'Encode at output, according to the context.',
      'Use `textContent` and fixed element and attribute names; avoid `innerHTML`.',
      'Sanitise wanted HTML with a short allow list.',
      'React helps with text, not with `dangerouslySetInnerHTML` or your own sinks.',
      'CSP, Trusted Types and `HttpOnly` limit damage; they are not the fix.',
      'Test with harmless strings and review every sink.'
    ],
    related: ['security-basics', 'trusted-types-dom-sinks', 'security-headers-csp', 'cookies-samesite-csrf', 'supply-chain-third-party-sri', 'same-origin-cors'],
    staff: [
      'Give one safe path for rich text and lint the rest away.',
      'Roll out CSP and Trusted Types in report-only mode first.',
      'Serve user files from an origin without cookies.',
      'Keep the sanitiser and third-party scripts under watch.'
    ],
    sources: [
      ['OWASP: Cross Site Scripting Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],
      ['OWASP: DOM based XSS Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html'],
      ['OWASP: Content Security Policy Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html'],
      ['OWASP: File Upload Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html'],
      ['MDN: Cross-site scripting (XSS)', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS'],
      ['MDN: Element.setHTML()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML'],
      ['web.dev: Mitigate cross-site scripting with a strict Content Security Policy', 'https://web.dev/articles/strict-csp'],
      ['React: React 19 upgrade guide, javascript: URLs', 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
      ['React: dangerouslySetInnerHTML', 'https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html'],
      ['DOMPurify', 'https://github.com/cure53/DOMPurify'],
      ['webstatus.dev: setHTML and the built-in sanitiser', 'https://webstatus.dev/features/sanitizer'],
      ['webstatus.dev: Trusted types', 'https://webstatus.dev/features/trusted-types']
    ],
    portal: {
      good: [
        'XSS is outside data run as code in your site: stored, reflected or DOM-based. Encode by context, use safe sinks, sanitise wanted HTML.',
        'CSP, Trusted Types and `HttpOnly` are extra layers. React does not protect `dangerouslySetInnerHTML` or your own sinks.'
      ],
      code: { lang: 'js', tags: ['security', 'html'], src: "item.textContent = wish; // text, never markup\nconst url = new URL(link);\nif (url.protocol === 'https:') a.href = url.href;" }
    }
  });
})();
