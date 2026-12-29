(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('trusted-types-dom-sinks', {
    schema: 3,
    id: 'trusted-types-dom-sinks',
    track: 'security',
    order: 6,
    level: 'Hard',
    title: 'Trusted Types, DOM sinks and defending a large codebase against XSS',
    concepts: ['security', 'browser', 'architecture', 'governance'],
    verified: '2026-12-29',
    goal: 'After this guide you can switch on a rule in the browser that refuses dangerous HTML by itself, and introduce it in a large old codebase without breaking the site.',
    ask: ['How large is the codebase, and how old?', 'Where does HTML from other people come in?', 'Which untrusted scripts are on the page?', 'Is there already a Content Security Policy?'],
    plain: 'Someone writes into a review: `<img src=x onerror="steal()">`. If you put this text into the page with `innerHTML`, untrusted code runs in the browser of everybody who reads the review. In a codebase with 3,000 files, one single forgotten line is enough. "Everybody please be careful" does not work for years. Trusted Types turns it around: the browser **itself** refuses each text that has not passed through a checked place.',
    start: {
      know: 'You know what XSS is: untrusted text becomes running code.',
      need: 'There are only a few places at which text can become code. They are called **sinks**. With one line in the header, the sinks no longer accept text, only a special object. And this object comes only from one small file. So instead of 3,000 files, you check one.'
    },
    words: [
      ['XSS', 'Untrusted text becomes code in your page.'], ['Sink', 'A place where text can become code.'], ['Trusted Types', 'The rule that sinks accept no plain text.'], ['TrustedHTML', 'The object that a sink does accept.'], ['Policy', 'A named place that makes such objects.'], ['Default policy', 'Is asked if plain text arrives anyway.'], ['Cleaning', 'Removes everything dangerous from HTML.'], ['CSP', 'The header that holds the rule.'], ['Report-only', 'Reports but forbids nothing.'], ['Ratchet', 'A number may only go down.'],
      ['DOM clobbering', 'HTML without a script changes your program, only with names.']
    ],
    big: [
      { figure: 'gate' },
      { ordered: ['Know the sinks.', 'What the rule does.', 'One small policy.', 'Mostly you need none of it.', 'Introduce it without breaking anything.', 'What it cannot do.'] }
    ],
    lesson: [
      {
        title: 'Know the sinks',
        body: [
          { word: ['XSS', 'Text is harmless as long as it stays text. It becomes dangerous where the browser **interprets** it.'] },
          { word: ['Sink', 'Such a place is called a sink. There are three kinds:'] },
          { table: { title: 'The sinks', head: ['Kind', 'Examples', 'What becomes of the text'], rows: [
            ['HTML', '`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`', 'elements, also with `onerror`'],
            ['Script address', '`script.src`', 'an untrusted script is loaded'],
            ['Code', '`eval`, `new Function`, `setTimeout("text")`', 'runs at once']
          ] } },
          { play: { id: 'find', title: 'Try it: find the sinks', js: "const file = [\n  'title.textContent = review.title;',\n  'box.innerHTML = review.text;',\n  'list.insertAdjacentHTML(\"beforeend\", row);',\n  'const n = box.innerHTML.length;',\n  'setTimeout(save, 100);',\n];\nconst SINK = /\\.(innerHTML|outerHTML)\\s*=(?!=)|insertAdjacentHTML\\(|document\\.write\\(|\\beval\\(/;\nfile.forEach((line, i) => console.log(SINK.test(line) ? 'SINK ' : '     ', i + 1, line));", task: 'Why is line 4 no sink, although `innerHTML` appears in it?' } },
          { think: { q: 'Is React not safe anyway?', a: '`{text}` is always safe. But there is `dangerouslySetInnerHTML`, old jQuery code beside it, and libraries that use `innerHTML` themselves.' } }
        ]
      },
      {
        title: 'What the rule does',
        body: [
          { word: ['Trusted Types', 'With this header the browser changes its behaviour at **all** sinks:'] },
          { code: { label: 'header', lang: 'http', src: "Content-Security-Policy: require-trusted-types-for 'script'" } },
          { stepper: 'sink' },
          { word: ['TrustedHTML', 'A sink now only accepts objects of this kind. An ordinary string causes a `TypeError`. So the forgotten line is no longer a gap but an error message.'] },
          { play: { id: 'refuse', title: 'Try it: rebuilt', js: "class TrustedHTML { constructor(text) { this.text = text; } toString() { return this.text; } }\nconst box = {\n  html: '',\n  set innerHTML(value) {                                     // this is how the sink behaves with the rule\n    if (!(value instanceof TrustedHTML)) throw new TypeError(\"This document requires 'TrustedHTML' assignment.\");\n    this.html = String(value);\n  },\n};\nfor (const v of ['<b>text</b>', new TrustedHTML('<b>checked</b>')]) {\n  try { box.innerHTML = v; console.log('accepted:', box.html); } catch (e) { console.log(e.name + ':', e.message); }\n}", task: 'In the real browser you cannot write `new TrustedHTML(…)`. Why does it have to be like this?' } },
          'It works in all current browsers. Older ones ignore the header. There the page runs on as before, without this extra protection.',
          { think: { q: 'What is the great gain compared with a rule in ESLint?', a: 'ESLint sees only your source code. The browser sees **everything** that really runs: libraries, the tag manager, text put together at run time.' } }
        ]
      },
      {
        title: 'One small policy',
        body: [
          { word: ['Policy', 'Such objects are made only by a policy. You create it with a name and say what has to happen beforehand:'] },
          { word: ['Cleaning', 'For HTML this is a library such as DOMPurify: it keeps `<b>` and removes `<script>` and `onerror`.'] },
          { lines: { title: 'policies.js', lang: 'js', rows: [
            ["const html = trustedTypes.createPolicy('app-html', {", 'A name that is in the header.'],
            ['  createHTML: text => DOMPurify.sanitize(text),', 'Everything goes through here.'],
            ['});', "The end of `const html = trustedTypes.createPolicy('ap …`."],
            ['box.innerHTML = html.createHTML(review.text);', 'Accepted, and clean.']
          ] } },
          'And in the header you name the permitted ones: `trusted-types app-html app-script`. So nobody can quickly create a policy of their own that lets everything through.',
          { play: { id: 'policy', title: 'Try it: who may create one?', js: "const allowed = ['app-html', 'app-script'], made = new Set();\nfunction createPolicy(name, rules) {\n  if (!allowed.includes(name)) throw new TypeError('policy \"' + name + '\" is not in the header');\n  if (made.has(name)) throw new TypeError('policy \"' + name + '\" exists already');\n  made.add(name);\n  return rules;\n}\nconst tryIt = (n, r) => { try { createPolicy(n, r); console.log(n, 'created'); } catch (e) { console.log(e.message); } };\ntryIt('app-html', { createHTML: t => 'cleaned: ' + t });\ntryIt('quick', { createHTML: t => t });\ntryIt('app-html', { createHTML: t => t });", task: 'What would the policy "quick" be worth, if it were allowed?' } },
          'A policy `text => text` is a guard who waves everybody through. So the file with the policies has an owner, and a change to it needs two people.',
          { think: { q: 'The policy for script addresses does not clean anything. What does it do instead?', a: 'It checks: is the address in our own folder? If not, it throws an error.' } }
        ]
      },
      {
        title: 'Mostly you need none of it',
        body: [
          'In most places nobody wants HTML at all, only text. Someone just took `innerHTML` out of habit. There the answer is:',
          { play: { id: 'text', title: 'Try it: textContent', html: "<label for=\"t\">Review</label>\n<input id=\"t\" value=\"Nice &lt;b&gt;pen&lt;/b&gt; &lt;img src=x&gt;\">\n<p id=\"out\"></p>\n<script>\n  const t = document.getElementById('t'), out = document.getElementById('out');\n  const show = () => { out.textContent = t.value; };\n  t.addEventListener('input', show); show();\n</script>", run: true, height: 120, task: 'Type HTML into it. What appears, and why can it never run?' } },
          '`textContent` is not a sink. No policy, no cleaning, and it is faster. In React it is `{text}`.',
          { table: { title: 'What instead of innerHTML?', head: ['You want …', 'Take'], rows: [
            ['show text', '`textContent`'],
            ['empty a box', '`replaceChildren()`'],
            ['build elements', '`createElement` and `append`'],
            ['HTML from an editor', 'the policy with cleaning']
          ] } },
          { demo: 0 },
          { think: { q: 'In React you use one single component for real HTML: `SafeHtml`. Why `useMemo` in it?', a: 'Because each call makes a new object. React would think that something has changed, and put in the same HTML again at each rendering. Selected text would be lost.' } }
        ]
      },
      {
        title: 'Harmless HTML that is not harmless',
        body: [
          'The cleaner has removed all scripts and all `onerror`. What remains is only this: `<a id="config" href="https://evil.example">`. A link. What can be bad about it?',
          'There is a very old rule in browsers: an element with an `id` is also available as a **global variable**. `<a id="config">` can be reached as `window.config`.',
          { word: ['DOM clobbering', 'Someone puts in HTML whose `id` or `name` has the same name as a variable in your program. The program then takes the **element** for its setting.'] },
          { lines: { title: 'the victim', lang: 'js', rows: [
            ["const config = window.config || { scriptUrl: '/widget.js' };", 'Old code: "If there is no setting, take the normal one."'],
            ["const s = document.createElement('script');", 'Create a script.'],
            ['s.src = config.scriptUrl || config;', 'A link as text gives its **address**. So `https://evil.example` is loaded here.']
          ] } },
          { play: { id: 'clobber', title: 'Try it: an id becomes a variable', task: 'Rename the id to `settings`. What does the first line say then?', html: "<a id=\"appConfig\" href=\"https://evil.example/x.js\">just a link</a>\n<form id=\"myForm\"><input name=\"attributes\" value=\"oops\"></form>\n<pre id=\"out\"></pre>\n<script>\n  const say = t => out.append(t + '\\n');\n  say('window.appConfig is: ' + (window.appConfig ? window.appConfig.tagName : window.appConfig));\n  say('as text: ' + window.appConfig);\n  say('myForm.attributes is: ' + myForm.attributes.constructor.name);\n</script>" } },
          'The third line shows a second kind: in a form, a field with `name="attributes"` hides the **real** property `attributes`. Some home-made cleaners go through `element.attributes` and see nothing dangerous there.',
          'How do you protect yourself? Several small things together:',
          { ordered: ["**No global variables** as settings. With modules (`import config from './config.js'`) there is no way in. This alone solves most of it.", "Look at the **kind**: `typeof x === 'object' && !(x instanceof Element)`.", 'Let the cleaner rename such names: `DOMPurify.sanitize(text, { SANITIZE_NAMED_PROPS: true })` puts `user-content-` in front of each `id` and `name`. GitHub does the same with comments.', 'Trusted Types catch the last step: `s.src = …` with an ordinary text is refused.'] },
          { think: { q: 'Does a strict CSP help against it?', a: 'Only partly. No untrusted code runs directly. But if your own, permitted script loads something from an address that was slipped in, `strict-dynamic` may even allow it.' } }
        ]
      },
      {
        title: 'Introduce it without breaking anything',
        body: [
          'If you switch the rule on tomorrow, half of an old site breaks. So four stages:',
          { word: ['Ratchet', '**1. Nothing new.** Count the sinks per file and write the numbers down. In the pipeline: may stay the same or go down, never up.'] },
          { play: { id: 'ratchet', title: 'Try it: the ratchet', js: "function check(old, now) {\n  const bad = [];\n  for (const file of Object.keys(now)) if (now[file] > (old[file] ?? 0)) bad.push(file + ': ' + (old[file] ?? 0) + ' -> ' + now[file]);\n  return bad.length ? 'RED ' + bad.join(', ') : 'green, write down the new numbers';\n}\nconst old = { 'list.js': 4, 'editor.js': 2 };\nconsole.log(check(old, { 'list.js': 3, 'editor.js': 2 }));\nconsole.log(check(old, { 'list.js': 4, 'editor.js': 2, 'new.js': 1 }));", task: 'Why numbers per file, and not only a total?' } },
          { word: ['Report-only', '**2. Listen.** With the header `Content-Security-Policy-Report-Only` the browser forbids nothing but reports each place, from real visitors. So you also find those in untrusted scripts.'] },
          { word: ['Default policy', '**3. Tidy up**, the most frequent place first. For what remains there is a policy with the special name `default`: it is asked whenever plain text arrives at a sink. It cleans and counts. It is a crutch with an end date.'] },
          '**4. Switch on**: first the test system, then 1 percent of the visitors, then everybody.',
          { play: { id: 'reports', title: 'Try it: where to begin?', js: "const reports = [...Array(700).fill('tagmanager.js:1'), ...Array(250).fill('list.js:88'), ...Array(40).fill('editor.js:12'), 'old.js:5'];\nconst by = Object.groupBy(reports, r => r);\nlet sum = 0;\nfor (const [place, all] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {\n  sum += all.length;\n  console.log(place.padEnd(18), String(all.length).padStart(4), ' together', Math.round(sum / reports.length * 100) + ' %');\n}", task: 'The first place is not in your code. What do you do with it?' } },
          { think: { q: 'How long do you leave it at report-only?', a: 'Until for two weeks no new place has come. Include one full month end if there are pages that are only used then.' } }
        ]
      },
      {
        title: 'What it cannot do',
        body: [
          { word: ['CSP', 'Trusted Types only looks at what happens in the **browser** at the sinks. Three things pass by it:'] },
          { list: ['HTML that comes **from the server** already with the untrusted code in it. Against this: escape on the server, and `script-src` with a nonce.', 'A malicious package in your **own** bundle. It already runs with all rights.', 'Addresses like `javascript:…` in a link. Check them yourself: only `https:` and `mailto:`.'] },
          { play: { id: 'link', title: 'Try it: a dangerous link', js: "function safeLink(text) {\n  try {\n    const url = new URL(text, 'https://shop.example');\n    return ['https:', 'mailto:'].includes(url.protocol) ? url.href : 'refused (' + url.protocol + ')';\n  } catch { return 'no address'; }\n}\nfor (const t of ['/help', 'https://example.com', 'javascript:steal()', ' JaVaScRiPt:steal()']) console.log(JSON.stringify(t), '->', safeLink(t));", task: 'Why is a check with `startsWith("javascript:")` not enough? Look at the last line.' } },
          'So it is one wall among several. But it is the one that catches the most frequent mistake, and it does so without anybody having to think of it.',
          { demo: 1 },
          { think: { q: 'How do you make sure that the rule is still on in a year?', a: 'With a small test in a real browser that puts a string into `innerHTML` and **expects** an error. If someone removes the header, the test turns red.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When cleaning is not enough', body: [
        'HTML must be cleaned as the **last** step. If someone changes the text afterwards, for example by replacing words, something dangerous can arise again.'
      ] },
      { title: 'A built-in way', body: [
        'Browsers are getting `element.setHTML(text)`, which cleans by itself and needs no policy. Until it is available everywhere, DOMPurify remains necessary.'
      ] },
      { title: 'Libraries that do not take part', body: [
        'Many large ones know Trusted Types: React, Angular, Lit. If one does not, the `default` policy helps. Or put it into an iframe with its own header.'
      ] },
      { title: 'Cleaning on the server?', body: [
        'It is good in addition. But anyone who cleans only when storing has a problem as soon as a gap in the cleaner becomes known: the old texts are already in the database.'
      ] }
    ],
    walk: [
      'The one file that has to be checked:',
      { code: { label: 'policies.js', lang: 'js', src: "// header: require-trusted-types-for 'script'; trusted-types app-html app-script default\nimport DOMPurify from 'dompurify';\n\nconst tt = globalThis.trustedTypes ?? { createPolicy: (name, rules) => rules };       // old browsers: still cleaned\n\nconst html = tt.createPolicy('app-html', { createHTML: text => DOMPurify.sanitize(text) });\n\nconst script = tt.createPolicy('app-script', {\n  createScriptURL(text) {\n    const url = new URL(text, location.href).href;                                   // first resolve, then compare\n    if (url.startsWith('https://cdn.example/js/')) return url;\n    throw new TypeError(`Script not allowed: ${url}`);\n  },\n});\n\nexport const cleanHtml = text => html.createHTML(String(text));\nexport const scriptUrl = text => script.createScriptURL(String(text));\n\nexport function crutch(report) {                                                      // until 30 June, then remove\n  tt.createPolicy('default', {\n    createHTML(text, type, sink) {\n      report({ sink, start: text.slice(0, 40) });\n      return DOMPurify.sanitize(text);\n    },\n  });                                                                                 // scripts and code: stay refused\n}" } },
      'And the only place in React where HTML may go in:',
      { code: { label: 'SafeHtml.jsx', lang: 'jsx', src: "export function SafeHtml({ text, as: Tag = 'div' }) {\n  const html = useMemo(() => ({ __html: cleanHtml(text) }), [text]);     // the same object as long as the text stays\n  return <Tag dangerouslySetInnerHTML={html} />;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['globalThis.trustedTypes ?? …', 'An old browser does not have the rule, but the cleaning still works.'],
        ['new URL(text, location.href).href', '`https://cdn.example/js/../evil.js` is resolved first.'],
        ["createPolicy('default', …)", 'The special name. Only for the time of the change.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A policy `createHTML: text => text`.', right: 'Clean or refuse. Otherwise it is only decoration.' },
      { wrong: 'Leaving `trusted-types …` with the names out of the header.', right: 'Otherwise anybody can create a policy of their own.' },
      { wrong: 'Switching it on for everybody at once.', right: 'Ratchet, report-only, tidy up, step by step.' },
      { wrong: 'Keeping the `default` policy forever.', right: 'It is a crutch and gets an end date.' },
      { wrong: 'Cleaning text that is only text.', right: '`textContent`.' },
      { wrong: 'Taking settings from `window.something`.', right: 'An element with this `id` can take its place. Import them from a module.' }
    ],
    say: [
      'Text can become code in only a few places, the sinks. With `require-trusted-types-for` in the CSP, these no longer accept strings, only objects that a policy has made. A forgotten line is then an error message and not a gap.',
      'There are two policies in one file: one cleans HTML, the other allows script addresses from our folder. The header names them, so nobody can add another one.',
      'In an old codebase I go in four stages: a ratchet so that nothing new is added, report-only with real visitors, tidying up mostly with `textContent`, and then switching on in steps.',
      'It does not replace the rest. HTML that is wrong already on the server needs a nonce for scripts, and a malicious package already has all rights.'
    ],
    follow: [
      ['How does this go together with a CSP with a nonce?', 'They complement each other. The nonce prevents injected `<script>` tags in the HTML from the server. Trusted Types prevents text from becoming code later in the browser.'],
      ['Does it cost speed?', 'The check itself practically nothing. Cleaning costs about a millisecond for a long article. So clean once per text and not at each rendering.'],
      ['The tag manager breaks because of the rule. What then?', 'First ask whether it is still needed. If so: into an iframe, or a policy of its own with strict addresses. Never a policy that lets everything through.'],
      ['How do you convince a team?', 'With the list from report-only: "These are 41 places at which untrusted text can become code." After that the conversation is a different one.'],
      ['What is DOM clobbering?', 'HTML without any script whose `id` or `name` has the same name as a global variable. The program takes the element for its setting. Against it: modules, checking the kind, and a prefix for outside ids.']
    ],
    quiz: [
      ['What is a sink?', 'A place where text can become code.'],
      ['What does a sink do with a string under the rule?', 'It throws a TypeError.'],
      ['Who makes TrustedHTML?', 'Only a policy whose name is in the header.'],
      ['What is the best replacement for `innerHTML` when showing text?', '`textContent`.'],
      ['What does report-only do?', 'It reports but forbids nothing.'],
      ['Name something that it does not prevent.', 'Wrong HTML from the server, or a malicious package.'],
      ['`<a id="config" href="…">` is on the page. What is `window.config`?', 'The link element. As text it gives its address.']
    ],
    takeaways: [
      'Few sinks, one gate.',
      'The browser checks, not the habit.',
      'Text is not HTML.',
      'First listen, then forbid.',
      'One wall among several.'
    ],
    figures: [
      {
        id: 'gate', viewBox: '0 0 360 170', title: 'One gate instead of many doors',
        desc: 'Three files; string refused at sink; via policy accepted.',
        caption: 'The direct way ends with an error. Only the way through the policy leads into the page.',
        svg: `${B(4, 14, 90, 44, 'f-grey', 'string')}${B(4, 106, 90, 44, 'f-grey', 'string')}${B(262, 52, 94, 62, 'f-blue', 'sink', 'innerHTML')}${A('M96 36 L256 66')}${T(176, 34, 'TypeError', 'd-bold d-mid')}${A('M96 128 H122')}${B(126, 100, 96, 56, 'f-green', 'policy', 'cleans')}${A('M224 122 L260 104')}`
      }
    ],
    steppers: [
      {
        id: 'sink', viewBox: '0 0 360 120', title: 'At the sink',
        desc: 'Without rule in; with rule string refused; object accepted.',
        svg: frames([['string', 'goes in', 'f-red', 'Without the rule: everything goes in, dangerous things as well.'], ['string', 'TypeError', 'f-yellow', 'With the rule: plain text is refused, no matter what is in it.'], ['TrustedHTML', 'goes in', 'f-green', 'An object from the policy is accepted. It has been cleaned beforehand.']].map(([a, r, c, t]) => [t, `${B(6, 34, 124, 50, a === 'string' ? 'f-grey' : 'f-green', a)}${A('M134 59 H206')}${B(210, 34, 144, 50, c, 'innerHTML', r)}`]))
      }
    ],
    demos: [
      {
        title: 'Clean, or text?',
        intro: 'What is the right way for each place?',
        markup: `<div class="demo-stage"><b class="sk-q"></b></div><div class="demo-controls"><button type="button" data-a="0">textContent</button><button type="button" data-a="1">Policy that cleans</button><button type="button" data-a="2">Remove it entirely</button><button type="button" class="sk-n">Next</button></div><p class="demo-readout sk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), H = 'box.inner' + 'HTML', N = ['textContent.', 'The policy.', 'Remove it.']; const Q = [[H + ' = user.name', 0, 'A name is text.'], [H + ' = article.html, from the editor', 1, 'Bold and links are wanted here.'], [H + ' = ""', 0, 'Nothing dangerous, but the rule refuses it. textContent = "" or replaceChildren().'], ['eval(settings)', 2, 'JSON.parse is enough. Never let settings run as code.'], [H + ' = price + " ₹"', 0, 'Also only text.'], ['setTimeout("save()", 100)', 2, 'Pass the function itself: setTimeout(save, 100).']]; let at = 0;
          const draw = () => { G.put($('.sk-q'), Q[at][0]); G.put($('.sk-r'), 'Place ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sk-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + ' ') + w); });
          $('.sk-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Only one of six places really needs the policy. This is about how it is in practice.'
      },
      {
        title: 'Which wall catches it?',
        intro: 'Four attacks. Switch the walls on.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wl" value="t"> Trusted Types</label><label><input type="checkbox" class="wl" value="n"> script-src with a nonce</label><label><input type="checkbox" class="wl" value="l"> check links yourself</label></div><div class="demo-stage"><ul class="wl-l"></ul></div><p class="demo-readout wl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A2 = [['Review with onerror, put in with innerHTML', 't', 'n'], ['Script tag already in the HTML from the server', 'n'], ['Link with a javascript: address', 'l', 'n'], ['Malicious package in the own bundle', 'x']];
          function draw() { const h = new Set([...root.querySelectorAll('.wl:checked')].map(x => x.value)); let n = 0; $('.wl-l').replaceChildren(...A2.map(([t, ...w]) => { const ok = w.some(x => h.has(x)); n += ok; const li = document.createElement('li'); li.textContent = t + ': ' + (ok ? 'stopped' : 'gets through'); return li; })); G.put($('.wl-r'), n + ' of 4 stopped.' + (h.size === 3 ? ' For packages other things are needed: see the guide on the supply chain.' : '')); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Two walls sometimes catch the same thing. This is intended: one of them may have a gap.'
      }
    ],
    prereqs: [['xss', 'how untrusted text becomes code'], ['security-headers-csp', 'the header in which the rule stands'], ['supply-chain-third-party-sri', 'untrusted code on the page']],
    related: ['xss', 'security-headers-csp', 'supply-chain-third-party-sri', 'mfe-partner-remote-checkout-sandbox', 'cookies-samesite-csrf'],
    staff: [
      'Send teams finished changes, not work.',
      'Show one number that goes down each week.',
      'Read all policies once a year, update the cleaner.',
      'Third-party tools: own policy name, iframe, or none.'
    ],
    sources: [
      ['MDN: Trusted Types API', 'https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API'],
      ['MDN: CSP require-trusted-types-for', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/require-trusted-types-for'],
      ['MDN: CSP trusted-types', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/trusted-types'],
      ['W3C: Trusted Types', 'https://www.w3.org/TR/trusted-types/'],
      ['MDN: Element.setHTML', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML'],
      ['DOMPurify', 'https://github.com/cure53/DOMPurify'],
      ['React: dangerouslySetInnerHTML', 'https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html']
    ],
    portal: {
      good: ['With `require-trusted-types-for \'script\'` in the CSP, the sinks (`innerHTML`, `script.src`, `eval`) refuse **strings** and accept only objects made by a policy. `trusted-types app-html app-script` names the permitted ones. One file to check instead of 3,000. A policy `text => text` is worth nothing.', 'Way there: **ratchet** (sinks per file only go down), report-only with real visitors, mostly `textContent`, a `default` policy as a crutch with an end date, then switch on in steps. Not covered: wrong HTML from the server (nonce), a malicious package, `javascript:` links.'],
      code: { lang: 'js', tags: ['xss', 'trusted types', 'csp', 'sinks'], src: "// Content-Security-Policy: require-trusted-types-for 'script'; trusted-types app-html app-script\nconst tt = globalThis.trustedTypes ?? { createPolicy: (name, rules) => rules };   // old browsers\n\nconst html = tt.createPolicy('app-html', { createHTML: text => DOMPurify.sanitize(text) });\n\nconst script = tt.createPolicy('app-script', {\n  createScriptURL(text) {\n    const url = new URL(text, location.href).href;           // first resolve, then compare\n    if (url.startsWith('https://cdn.example/js/')) return url;\n    throw new TypeError(`Script not allowed: ${url}`);\n  },\n});\n\nbox.innerHTML = html.createHTML(article);                     // accepted, cleaned\nbox.innerHTML = article;                                      // TypeError\nbox.textContent = title;                                      // no sink: always all right" }
    }
  });
})();
