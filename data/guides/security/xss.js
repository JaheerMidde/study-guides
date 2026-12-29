(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('xss', {
    schema: 3,
    id: 'xss',
    track: 'security',
    order: 1,
    level: 'Easy',
    title: 'What is cross-site scripting (XSS)?',
    concepts: ['security', 'html', 'browser'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain one of the most common security holes of websites, find it in code, and close it.',
    ask: ['What is **XSS**, and what could an attacker do with it?', 'How do **stored**, **reflected** and **DOM-based** XSS differ?', 'What does **React** protect, and what does it not?', 'Which **extra layers** limit the damage?'],
    plain: 'A user writes a comment. How can a comment turn into a program that runs in the browsers of all others?',
    start: {
      know: 'You know HTML, and how JavaScript changes the page.',
      need: 'The whole problem is one confusion: the browser takes **text** for **code**. Everything in this guide serves to keep the two apart.'
    },
    words: [
      ['XSS', 'Cross-site scripting: untrusted text runs as code on your page.'], ['Sink', 'A place that turns text into code, for example `innerHTML`.'], ['Encoding', 'Writing special characters so that they are only shown.'], ['Sanitising', 'Removing everything dangerous from HTML.'], ['Stored XSS', 'The harmful text is saved on the server.'], ['Reflected XSS', 'It comes back directly from the request.'], ['DOM-based XSS', 'Only the script in the page makes the mistake.'], ['CSP', 'Content Security Policy: a header that says which scripts may run.'],
      ['Source', 'A place from which untrusted text comes into your code.'],
      ['Mutation XSS', 'Text that is harmless when it is checked and becomes dangerous when it is read a second time.']
    ],
    big: [
      { figure: 'way' },
      'The harmful script runs **on your page**, with all the rights of your page. For the browser it looks as if you had written it yourself.',
      'What can it do? Everything that the logged-in user can do: read what is on the page, send requests in their name, and show a false login form.'
    ],
    lesson: [
      {
        title: 'How text becomes code',
        body: [
          { word: ['XSS', 'The X stands for "cross", so that nobody confuses it with CSS.'] },
          'Here is the mistake in one line. `name` comes from a user:',
          { play: { id: 'inner', title: 'Try it: text or HTML?', run: true, height: 110, html: "<p id=\"a\"></p>\n<p id=\"b\"></p>\n\n<script>\n  const name = 'Asha <b>big</b> <img src=x onerror=\"console.log(\\'the untrusted code is running\\')\">';\n\n  document.querySelector('#a').innerHTML = name;     // wrong\n  document.querySelector('#b').textContent = name;   // right\n</script>", task: 'Look at the console. Then delete the line with `innerHTML` and run it again.' } },
          '`innerHTML` reads the text as HTML. The picture cannot be loaded, so `onerror` runs. `textContent` only shows the characters.',
          { word: ['Sink', 'The most important ones: `innerHTML`, `outerHTML`, `document.write`, `eval`, and `href` with an unchecked address.'] },
          { think: { q: 'Someone says: "We remove `<script>` from the text, so we are safe." Is that right?', a: 'No. The example has no `<script>` at all. There are hundreds of other ways, such as `onerror`, `onload` or `javascript:` addresses.' } }
        ]
      },
      {
        title: 'The three kinds',
        body: [
          { word: ['Stored XSS', 'The most dangerous one: everybody who opens the page is hit.'] },
          { word: ['Reflected XSS', 'The attacker sends a link such as `/search?q=<img …>`. The server writes `q` unchecked into the page.'] },
          { word: ['DOM-based XSS', 'The server is not involved at all. The script reads the address and puts it into `innerHTML`.'] },
          { table: { title: 'Compared', head: ['Kind', 'Where is the harmful text?', 'Who makes the mistake?'], rows: [['Stored', 'In the database', 'Anyone who shows it'], ['Reflected', 'In the link', 'The server'], ['DOM-based', 'In the link, often after `#`', 'The script in the browser']] } },
          { stepper: 'stored' },
          { think: { q: 'Why does the server not notice a DOM-based attack with `#`?', a: 'What is after `#` is not sent to the server at all. It appears in no log.' } }
        ]
      },
      {
        title: 'From the source to the sink',
        body: [
          'A sink alone is not a hole. The hole is the **way** from a place with untrusted text to a place that runs it. So learn the beginning of the way as well:',
          { word: ['Source', 'A place whose content someone else can decide.'] },
          { table: { title: 'Sources that people forget', head: ['Source', 'Who decides about it?'], rows: [
            ['`location.search`, `location.hash`', 'anyone who has written the link'],
            ['`document.referrer`, `window.name`', 'the page before'],
            ['`event.data` in a `message` listener', '**any** page that has a connection to your window'],
            ['`localStorage`', 'an earlier hole, or a colleague who saved it without checking'],
            ['The answer of your own API', 'anyone who has typed it in at some time'],
            ['The name of an uploaded file', 'the user, for example `<img src=x onerror=…>.png`']
          ] } },
          'The case with `message` comes up often in interviews. A small widget listens for messages and shows them:',
          { lines: { title: 'Three checks', lang: 'js', rows: [
            ["window.addEventListener('message', event => {", 'Listens for messages from other windows.'],
            ["  if (event.origin !== 'https://widget.example') return;", '**1. Who** sends it? Without this line, everybody could.'],
            ["  if (typeof event.data?.text !== 'string') return;", '**2. What** is it? Only accept the expected shape.'],
            ['  box.textContent = event.data.text;', '**3. Where** does it go? As text, never into `innerHTML`.'],
            ['});', 'The end.']
          ] } },
          { play: { id: 'flow', title: 'Try it: follow the way', task: 'The last two are safe for different reasons. Which ones?', js: "const paths = [\n  ['location.hash', 'innerHTML'],\n  ['event.data (no origin check)', 'eval'],\n  ['API answer', 'textContent'],\n  ['constant in the code', 'innerHTML'],\n];\nconst foreign = source => !source.startsWith('constant');\nconst runs = sink => ['innerHTML', 'eval', 'href'].includes(sink);\n\nfor (const [source, sink] of paths) {\n  console.log(foreign(source) && runs(sink) ? 'HOLE' : 'ok  ', source, '->', sink);\n}" } },
          'In a review, go **backwards**: search for the sinks, because there are only a few of them. From each one, ask where the value comes from.',
          { think: { q: '"The text comes from our own database, so it is safe." Is that right?', a: 'No. Someone has written it into the database, and that can be a user from years ago. What counts is who decided the content and not where it is stored.' } }
        ]
      },
      {
        title: 'The right protection for each place',
        body: [
          { word: ['Encoding', '`<` becomes `&lt;`. The browser then shows a `<` and does not start a tag.'] },
          { play: { id: 'enc', title: 'Try it: a small encoder', wait: 100, js: "function encode(text) {\n  return text\n    .replaceAll('&', '&amp;')\n    .replaceAll('<', '&lt;')\n    .replaceAll('>', '&gt;')\n    .replaceAll('\"', '&quot;')\n    .replaceAll(\"'\", '&#39;');\n}\n\nconsole.log(encode('<img src=x onerror=\"alert(1)\">'));\nconsole.log(encode('Pens & books'));", task: 'Put the line with `&` at the end. Why does the result become wrong?' } },
          'But it depends on **where** the text goes:',
          { table: { title: 'Place and protection', head: ['Where?', 'What helps?'], rows: [['Text in the page', '`textContent`, or encoding'], ['The value of an attribute', 'Quotation marks and encoding'], ['The address of a link', 'Check the beginning: only `https:` and `http:`'], ['HTML from an editor', 'Sanitise'], ['Inside `<script>`', 'Avoid it']] } },
          { callout: { kind: 'info', title: 'When do you encode?', paras: ['When you **show** it, not when you save it. Only then do you know the place. In the database, the original text remains.'] } },
          { demo: 0 },
          { think: { q: 'A user may enter a link to their website. They write `javascript:alert(1)`. Does encoding help?', a: 'No, there are no special characters in it. You must check the address: `new URL(text).protocol` must be `https:` or `http:`.' } }
        ]
      },
      {
        title: 'If HTML is really wanted',
        body: [
          'An editor with bold and links produces HTML. Encoding would make the tags visible. So you need something else:',
          { word: ['Sanitising', 'Everything that is not on the list of allowed things is removed.'] },
          { code: { label: 'with DOMPurify', lang: 'js', src: "import DOMPurify from 'dompurify';\n\nconst clean = DOMPurify.sanitize(html, {\n  ALLOWED_TAGS: ['p', 'b', 'i', 'a', 'ul', 'li'],\n  ALLOWED_ATTR: ['href']\n});\nbox.innerHTML = clean;", notes: ['**A short list** of what is allowed is safer than a long list of what is forbidden.', '**Never write it yourself.** HTML is too complicated for that. Keep the library up to date.'] } },
          { think: { q: 'You clean the text first and then replace `[b]` with `<b>`. What is the danger?', a: 'The later step can produce something harmful again. Cleaning must be the **last** step before showing.' } }
        ]
      },
      {
        title: 'Harmless when checked, dangerous when read',
        body: [
          'Why should nobody write a cleaner themselves? Because the browser **repairs** HTML, and its repair can make something new out of the text.',
          { word: ['Mutation XSS', 'The cleaner reads the HTML and finds nothing bad. It writes the result as text. Then `innerHTML` reads this text a **second** time and builds another tree out of it. Suddenly a dangerous tag is outside of the harmless one.'] },
          { play: { id: 'twice', title: 'Try it: the browser changes your HTML', task: 'Compare the input and the output. Which parts did the browser add or move?', html: "<pre id=\"out\"></pre>\n<script>\n  const box = document.createElement('div');\n  const show = html => {\n    box.innerHTML = html;\n    document.querySelector('#out').textContent += html + '\\n   -> ' + box.innerHTML + '\\n';\n  };\n  show('<p>One<div>Two</div>');\n  show('<table><b>Bold</b><tr><td>Cell</td></tr></table>');\n  show('<a title=\"x>y\">link');\n</script>" } },
          'Look at the second line: the browser has moved `<b>` **out of** the table. An attacker looks for combinations of such moves, often with `<svg>`, `<math>` and `<style>`, because other reading rules apply inside them.',
          'What follows from this:',
          { list: ['Use DOMPurify and keep it up to date. Its authors collect exactly such cases.', 'Do not change the text after the cleaning, not even with a small `replace`.', 'If possible, let the cleaner give you finished elements and no text: `RETURN_DOM_FRAGMENT: true`. Then nothing is read twice.'] },
          "Browsers are also getting a cleaner of their own, `element.setHTML(text)`. It cleans and inserts in one step, so there is no second reading. Not all browsers have it yet, so ask before you use it: `'setHTML' in Element.prototype`.",
          { think: { q: 'You clean on the server when saving, and show it three years later. What is the danger?', a: 'Browsers and attacks have changed since then. Clean when **showing**, with a current version.' } }
        ]
      },
      {
        title: 'Files from users',
        body: [
          'A user uploads a profile picture. The file is called `me.svg`. An SVG looks like a picture, but it is **text with tags**, and it may contain a `<script>`:',
          { code: { label: 'me.svg', lang: 'html', src: "<svg xmlns=\"http://www.w3.org/2000/svg\">\n  <circle cx=\"5\" cy=\"5\" r=\"5\" />\n  <script>steal()</script>\n</svg>" } },
          { table: { title: 'How is the file shown?', head: ['Way', 'Does the script run?'], rows: [
            ['`<img src="me.svg">`', 'no. In an `img` the browser never runs scripts.'],
            ['`background-image`', 'no'],
            ['Opened directly in a tab: `/uploads/me.svg`', '**yes, on your origin**'],
            ['Written into the page as HTML', '**yes**']
          ] } },
          'The third row is the trap. The attacker does not need your page. They send around the link to the file, and it is on **your** domain, so it has the rights of your page. The same applies to uploaded `.html` files.',
          'What helps, best of all together:',
          { list: ['**Another domain** for files of users, for example `example-usercontent.com`. There is nothing to steal.', 'Send them with `Content-Disposition: attachment`, so that they are downloaded and not opened.', 'Send `X-Content-Type-Options: nosniff`, so that the browser does not guess a "picture" to be HTML.', 'For profile pictures: allow only PNG, JPEG and WebP, and let the server draw the picture again.'] },
          { think: { q: 'You only check that the name ends in `.png`. Why is this not enough?', a: 'The name says nothing about the content. The server must look into the file, decide the type itself, and send this type with it.' } }
        ]
      },
      {
        title: 'What React does for you',
        body: [
          'React encodes everything that you write in curly brackets. `<p>{comment}</p>` is safe, whatever is in it.',
          'But there are holes that React does not close:',
          { table: { title: 'Look here', head: ['Code', 'Problem'], rows: [['`dangerouslySetInnerHTML`', 'The same as `innerHTML`. Only with sanitised HTML.'], ['`<a href={link}>`', 'Check the beginning of the address. React stops `javascript:` in the newest version, but not everything.'], ['`ref.current.innerHTML = …`', 'React knows nothing about it.'], ['`<div {...data} />`', 'Untrusted data could bring `dangerouslySetInnerHTML` along.']] } },
          { lines: { title: 'a safe link', lang: 'jsx', rows: [
            ['function UserLink({ url, children }) {', 'The address comes from a user, so do not trust it.'],
            ['  let safe = null;', 'Start with "not safe".'],
            ['  try {', 'Taking the address apart can fail.'],
            ['    const u = new URL(url);', 'Let the browser take the address apart. If it makes no sense, this throws an error.'],
            ['    if (u.protocol === \'https:\' || u.protocol === \'http:\') safe = u.href;', 'Only these two kinds are allowed. `javascript:` addresses are dropped here.'],
            ['  } catch {', 'The browser could not read it as an address.'],
            ['    // not a valid address', 'A text that is not an address. `safe` stays `null`.'],
            ['  }', ''],
            ['  return safe ? <a href={safe} rel="noopener">{children}</a> : <span>{children}</span>;', 'Make a link only if it is safe. Otherwise show just the text.'],
            ['}', '']
          ] } },
          { think: { q: 'How do you find the dangerous places in a large React app?', a: 'Search for `dangerouslySetInnerHTML`, `innerHTML` and `href={`. This takes minutes and finds most of them.' } }
        ]
      },
      {
        title: 'More layers',
        body: [
          'Everybody makes a mistake at some time. So you build layers that limit the damage:',
          { word: ['CSP', 'Even if untrusted code gets into the page, the browser refuses to run it.'] },
          { lines: { title: 'A strict CSP', lang: 'http', rows: [
            ['Content-Security-Policy:', 'The name of the header. The rules follow.'],
            ["script-src 'nonce-R4nd0m' 'strict-dynamic';", 'Only scripts with this secret value may run. The server makes a new one for each page view.'],
            ["object-src 'none'; base-uri 'none'", 'Closes two old side entrances.']
          ] } },
          { list: ['**Login cookie with `HttpOnly`:** an untrusted script cannot read it.', '**Short rights:** ask for the password again for important actions.', '**Files of users** under another domain.'] },
          { demo: 1 },
          { think: { q: 'We have a strict CSP. May we use `innerHTML` with untrusted text now?', a: 'No. The CSP is the safety belt, not the brake. Untrusted HTML can still change the page, for example show a false form.' } }
        ]
      }
    ],
    deeper: [
      { title: 'XSS and CSRF', body: [
        'With XSS, untrusted code runs **inside** your page. With CSRF, another site sends a request **from outside** with your cookies. XSS is stronger: it can also get around a protection against CSRF.'
      ] },
      { title: 'Trusted Types', body: [
        'With this browser function, `innerHTML` no longer accepts normal text, but only text that has gone through your checking function. So the browser itself finds forgotten places.'
      ] },
      { title: 'Markdown and AI texts', body: [
        'Markdown may contain HTML. The answers of an AI are also untrusted text. Treat both like the input of a user.'
      ] },
      { title: 'Testing', body: [
        'Enter something harmless such as `<b>test</b>` into every field. If it appears bold somewhere, you have found a hole. Do this only on your own pages.'
      ] }
    ],
    walk: [
      'A comment list, first with the hole and then repaired. Find the mistake yourself first:',
      { play: { id: 'fix', title: 'Repair the comment list', run: true, height: 130, html: "<ul></ul>\n\n<script>\n  const comments = [\n    { name: 'Ravi', text: 'Very good!' },\n    { name: 'X', text: '<img src=x onerror=\"console.log(\\'untrusted code!\\')\">' }\n  ];\n\n  const list = document.querySelector('ul');\n\n  for (const c of comments) {\n    list.innerHTML += '<li><b>' + c.name + '</b>: ' + c.text + '</li>';\n  }\n</script>", task: 'Build each `li` with `createElement`, and set the texts with `textContent` or `append`. The console must stay empty.', solution: "<ul></ul>\n\n<script>\n  const comments = [\n    { name: 'Ravi', text: 'Very good!' },\n    { name: 'X', text: '<img src=x onerror=\"console.log(\\'untrusted code!\\')\">' }\n  ];\n\n  const list = document.querySelector('ul');\n\n  for (const c of comments) {\n    const li = document.createElement('li');\n    const name = document.createElement('b');\n    name.textContent = c.name;\n    li.append(name, ': ' + c.text);\n    list.append(li);\n  }\n</script>" } },
      { lines: { title: 'Why the solution is safe', lang: 'js', rows: [
        ["document.createElement('li')", 'You decide which elements there are, not the user.'],
        ['name.textContent = c.name', 'Text stays text.'],
        ["li.append(name, ': ' + c.text)", '`append` also adds a string as text, never as HTML.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Only removing `<script>`.', right: 'Encode everything, or use `textContent`.' },
      { wrong: 'Encoding when saving.', right: 'When showing, because only then do you know the place.' },
      { wrong: 'React cannot have XSS.', right: '`dangerouslySetInnerHTML`, links and refs remain your job.' },
      { wrong: 'Writing the sanitiser yourself with a regular expression.', right: 'DOMPurify, with a short list of allowed tags.' },
      { wrong: 'With a CSP the hole does not matter.', right: 'The CSP limits the damage. The mistake must be repaired all the same.' },
      { wrong: 'Showing uploaded SVG or HTML files under your own domain.', right: 'Use another domain, and send them as a download.' },
      { wrong: 'Changing the text once more after DOMPurify.', right: 'Cleaning is the last step. Every later change can make something dangerous out of it.' }
    ],
    say: [
      'XSS means that untrusted text runs as code on my page. The script then has all the rights of the logged-in user. It is caused by places that read text as HTML, for example innerHTML.',
      'There are three kinds: stored, reflected and DOM-based. The protection is the same: show text as text, check addresses, and clean wanted HTML with DOMPurify.',
      'React encodes text by itself, but not with dangerouslySetInnerHTML. In addition I use a strict CSP and HttpOnly cookies. They limit the damage, but they do not replace the repair.'
    ],
    follow: [
      ['Is `textContent` always safe?', 'On normal elements yes. Not on a `<script>` or `<style>` element, because there the text is the code.'],
      ['Where do you sanitise: on the server or in the browser?', 'Where the HTML is put into the page, and as the last step. Both together do no harm.'],
      ['Why must the nonce be new at each page view?', 'If it were always the same, the attacker could write it into their own script.'],
      ['What do you do if you find an XSS hole on the live site?', 'Close the place first, then remove the stored harmful texts, end all logins, and check what has been read.'],
      ['What is mutation XSS?', 'Text that is harmless for the cleaner, but the browser builds another tree when it reads it again. So I use a well-kept library and let it return finished nodes.'],
      ['Is an uploaded SVG dangerous?', 'In an `img` it is not. If it is opened directly on my domain, its scripts run with the rights of my page. So files of users go to a domain of their own.']
    ],
    quiz: [
      ['Which one is safe: `innerHTML` or `textContent`?', '`textContent`.'],
      ['Which kind of XSS hits everybody who opens the page?', 'The stored one.'],
      ['What does `<` become when it is encoded?', '`&lt;`.'],
      ['What do you check in the link of a user?', 'The protocol: only `https:` or `http:`.'],
      ['Which React attribute is dangerous?', '`dangerouslySetInnerHTML`.'],
      ['What does `HttpOnly` prevent?', 'That a script reads the cookie.'],
      ['Where do you begin when you search for DOM-based XSS?', 'At the sinks, such as `innerHTML`. From there backwards to the source of the value.']
    ],
    takeaways: [
      'XSS = untrusted text runs as code.',
      '`textContent` instead of `innerHTML`.',
      'Encode when showing, suited to the place.',
      'React protects text, not `dangerouslySetInnerHTML` and not addresses.',
      'CSP and `HttpOnly` are additional layers.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 190', title: 'The way of a harmful comment',
        desc: 'The attacker writes a comment with code. The server stores it. The browsers of Asha and Ravi show it, and the code runs there.',
        caption: 'The attacker writes it once. It runs at everybody who reads it.',
        svg: `${B(6, 66, 92, 56, 'f-red', 'attacker', 'a comment')}${A('M102 94 H124')}${B(128, 66, 96, 56, 'f-blue', 'your server', 'stores it')}${A('M228 82 L252 50')}${A('M228 106 L252 138')}${B(256, 12, 98, 64, 'f-yellow', 'Asha', 'the code runs')}${B(256, 112, 98, 64, 'f-yellow', 'Ravi', 'the code runs')}`
      }
    ],
    steppers: [
      {
        id: 'stored', viewBox: '0 0 360 130', title: 'Where does the mistake happen?',
        desc: 'The text goes from the form to the database and to the page. Only when it is inserted with innerHTML does it become code.',
        svg: frames([
          ['The attacker types a text with HTML. Up to here it is only text.', `${B(6, 34, 104, 60, 'f-red', 'form', 'text')}${B(128, 34, 104, 60, 'f-grey', 'database')}${B(250, 34, 104, 60, 'f-grey', 'page')}`],
          ['It is stored unchanged. This is all right: in the database it does no harm.', `${B(6, 34, 104, 60, 'f-grey', 'form')}${A('M112 64 H126')}${B(128, 34, 104, 60, 'f-red', 'database', 'text')}${B(250, 34, 104, 60, 'f-grey', 'page')}`],
          ['With innerHTML, text becomes code. HERE is the mistake.', `${B(6, 34, 104, 60, 'f-grey', 'form')}${B(128, 34, 104, 60, 'f-grey', 'database')}${A('M234 64 H248')}${B(250, 34, 104, 60, 'f-red', 'innerHTML', 'code runs')}`],
          ['With textContent, the characters are only shown.', `${B(6, 34, 104, 60, 'f-grey', 'form')}${B(128, 34, 104, 60, 'f-grey', 'database')}${A('M234 64 H248')}${B(250, 34, 104, 60, 'f-green', 'textContent', 'only shown')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Is this place safe?',
        intro: 'The text comes from a user. Decide.',
        markup: `<div class="demo-stage"><code class="xq-q"></code></div><div class="demo-controls"><button type="button" data-a="1">Safe</button><button type="button" data-a="0">Dangerous</button><button type="button" class="xq-n">Next</button></div><p class="demo-readout xq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['box.textContent = text', 1, 'It is only shown.'], ['box.inner' + 'HTML = text', 0, 'The text is read as HTML.'], ['<p>{text}</p> in React', 1, 'React encodes it.'], ['<a href={text}> in React', 0, 'Check the protocol yourself.'], ['input.value = text', 1, 'The value of a field is always text.'], ['<div dangerouslySetInner' + 'HTML={{ __html: text }} />', 0, 'Only with sanitised HTML.'], ['eval(text)', 0, 'Runs the text directly as a program. Never use it.']];
          let at = 0;
          function draw() { G.put($('.xq-q'), Q[at][0]); G.put($('.xq-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.xq-r'), (+b.dataset.a === a ? 'Right. ' : 'No. ') + w); });
          $('.xq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask each time: is the text read as code here, or only shown?'
      },
      {
        title: 'What do the layers stop?',
        intro: 'There is a hole in the page, and untrusted code got in. Which layers do you have?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="xl-c"> strict CSP</label><label><input type="checkbox" class="xl-h"> login cookie with HttpOnly</label></div><div class="demo-stage"><ul class="xl-l"></ul></div><p class="demo-readout xl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = $('.xl-c').checked, h = $('.xl-h').checked; $('.xl-l').replaceChildren(...[['Run a script', !c], ['Read the login cookie', !c && !h], ['Send requests in the name of the user', !c], ['Insert false text and pictures', true]].map(([t, y]) => { const li = document.createElement('li'); li.textContent = t + ': ' + (y ? 'possible' : 'stopped'); return li; })); G.put($('.xl-r'), c && h ? 'Much is stopped, but not everything. The hole must be closed.' : c ? 'The CSP stops the script.' : h ? 'The cookie is safe, but the script can still act for the user.' : 'The attacker can do everything.'); }
          $('.xl-c').addEventListener('change', draw); $('.xl-h').addEventListener('change', draw); draw();
        },
        read: 'The last line always stays "possible". Only the repair in the code helps against it.'
      }
    ],
    prereqs: [['security-basics', 'why input cannot be trusted'], ['dom-events', 'how a script changes the page'], ['html-basics', 'tags and attributes']],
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
      ['webstatus.dev: Trusted types', 'https://webstatus.dev/features/trusted-types'],
      ['OWASP: DOM based XSS Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html'],
      ['MDN: Element.setHTML()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML']
    ],
    portal: {
      good: ['XSS is outside data run as code in your site: stored, reflected or DOM-based. Encode by context, use safe sinks, sanitise wanted HTML.', 'CSP, Trusted Types and `HttpOnly` are extra layers. React does not protect `dangerouslySetInnerHTML` or your own sinks.'],
      code: { lang: 'js', tags: ['security', 'html'], src: "item.textContent = comment; // text, never markup\nconst url = new URL(link);\nif (url.protocol === 'https:') a.href = url.href;" }
    }
  });
})();
