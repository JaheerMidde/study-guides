(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The phone in the stepper: 0 = blank, 1 = text and an empty frame, 2 = with the photo.
  const phone = n => `<rect class="f-grey" x="24" y="34" width="142" height="206" rx="14"/>` + (n === 0 ? T(95, 142, 'blank', 'd-dim d-mid')
    : `${T(95, 64, 'Island Ferry', 'd-bold d-mid')}${T(95, 82, 'Museum', 'd-bold d-mid')}${n === 2 ? `<rect class="f-cyan" x="36" y="94" width="118" height="76" rx="4"/><path class="f-orange" d="M58 138 H132 L122 154 H68 Z"/><path class="f-grey" d="M80 118 H112 V138 H80 Z"/>` : B(36, 94, 118, 76, 'f-none', ['room for photo', S])}${T(95, 196, 'open today', 'd-small d-text d-mid')}${T(95, 214, 'until 17:00', 'd-small d-text d-mid')}`);
  // One stepper frame: the time, the phone, the train line, the work in the browser, and a note.
  const fr = (time, p, net, nk, work, wk, note, k = 'd-dim') => `${T(95, 22, time, 'd-title d-mid')}${T(315, 22, 'on the line', 'd-dim d-mid')}${T(580, 22, 'in the browser', 'd-dim d-mid')}${phone(p)}${B(200, 34, 230, 150, nk, ...net)}${B(460, 34, 240, 150, wk, ...work)}${T(450, 218, note, k + ' d-mid')}`;

  registerGuide('page-load', {
    schema: 2,
    id: 'page-load', track: 'web', order: 1, level: 'Easy',
    title: 'How does a browser load a page?',
    concepts: ['networking', 'rendering'],
    verified: '2026-12-24',
    goal: 'A passenger on a slow train opens the start page of a small ferry museum. For more than a second the phone shows nothing, then the text appears, and after two and a half seconds the photo. By the end of this guide you will be able to say what happens in each of these moments, from the address to the finished picture. You will also know which files hold the page back, what `defer` and `async` change, and where to look when a page is slow.',
    question: ['How does a browser load a page?'],
    ask: [
      'What happens, step by step, between the tap on a link and the **finished page**?',
      'Which files **block** the page from appearing, and why?',
      'What is the difference between a plain script, `defer`, `async` and `type="module"`?',
      'When do `DOMContentLoaded` and `load` fire, and what is **faster on the second visit**?'
    ],
    plain: 'I tap on a link, and a moment later I see a page. What did my phone do in this moment, in which order, and what was it waiting for?',
    expects: [
      'That you have the **chain in the right order**: address, connection, request, answer, trees, pixels.',
      'That you know that a page is **many files**, and that the HTML names the others.',
      'That you can say what blocks **reading** the HTML and what blocks **showing** the page.',
      'That you think in **round trips**, and not only in kilobytes.',
      'That you know **where to look**: the Network panel, and the timings of real visitors.'
    ],
    words: [
      ['Server', 'A computer that waits for questions from browsers and sends answers.'],
      ['URL', 'A full web address, such as `https://ferrymuseum.example/`.'],
      ['IP address', 'The number of a machine in the network. Data travel to numbers and not to names.'],
      ['DNS', 'The directory of the internet. It turns a name into an IP address.'],
      ['Round trip', 'The way from the phone to the server and back again. On our train it takes 200 ms.'],
      ['TCP', 'The rules with which two machines open a connection and make sure that nothing gets lost.'],
      ['TLS', 'The encryption around the connection. The "s" in `https` stands for it.'],
      ['HTTP request and response', 'The question of the browser ("please send me this") and the answer of the server.'],
      ['Parser', 'The part of the browser that reads a text such as HTML and turns it into a structure.'],
      ['DOM', 'The tree of objects that the browser builds from the HTML. The heading is one object, and the photo is another.'],
      ['CSSOM', 'The same idea for CSS: all style rules, ordered so that the browser can use them.'],
      ['Preload scanner', 'A second, quick reader. It only looks for addresses of files, so that they can be requested early.'],
      ['Render-blocking', 'Said of a file for which the browser waits before it shows anything.'],
      ['First paint', 'The moment in which the first pixels of the page appear.']
    ],
    prereqs: [['devtools', 'where the Network panel is, in which you can watch all of this'], ['js-basics', 'what a script is and what it can do on a page']],
    analogy: {
      title: 'a kit from a workshop far away',
      paras: [
        'You want to build a model ferry, and you know only the name of the workshop. First you look up the **address** in a directory. Then you make sure that somebody is there, and agree on a secret way of writing. Only then do you order: "Please send me the plan of the ferry." Each question goes there and back by post, and the post is slow.',
        'The **plan** arrives. It says what belongs where, but it is not the ferry yet. It also names other parcels: the paint, the motor, and a big picture for the wall. A clever helper skims the plan and orders all three, while you are still reading from the top. You do not show the model to anybody before the paint is there. The motor can come later, and nobody waits for the picture. In a browser, the HTML is the plan, the CSS the paint, the script the motor, and the photo the picture.'
      ]
    },
    figures: [
      {
        id: 'conn', viewBox: '0 0 720 338', title: 'Four times there and back',
        desc: 'A sequence with three lines from top to bottom: the phone, the DNS directory and the museum server. From 0 to 200 milliseconds the phone asks DNS for the address and gets a number. From 200 to 400 it opens the connection to the server. From 400 to 600 both agree on the encryption. At 600 the phone sends the request, and at 900 the first bytes of the HTML arrive.',
        caption: 'Three round trips pass **before the browser may even ask** for the page. The fourth brings the first bytes.',
        svg: `${B(80, 10, 100, 34, 'f-blue', ['phone', 'd-bold'])}${B(310, 10, 100, 34, 'f-purple', ['DNS', 'd-bold'])}${B(550, 10, 120, 34, 'f-green', ['server', 'd-bold'])}${L('M130 44 V328')}${L('M360 44 V106')}${L('M610 44 V328')}
          ${[['0', 'What is the number?', 360, 1], ['200', '192.0.2.24', 360, 0], ['200', 'TCP: can you hear me?', 610, 1], ['400', 'yes, I can', 610, 0], ['400', 'TLS: let us agree on keys', 610, 1], ['600', 'here is my certificate', 610, 0], ['600', 'GET /?lang=en', 610, 1], ['900 ms', '200 OK, and the HTML begins', 610, 0]].map(([t, s, x, go], i) => { const y = 78 + i * 34; return `${T(112, y + 4, t, 'd-dim d-small d-end')}${T((130 + x) / 2, y - 6, s, 'd-small d-text d-mid')}${go ? A(`M130 ${y} H${x - 4}`) : A(`M${x} ${y} H134`, i === 7 ? '-good' : '')}`; }).join('')}`
      },
      {
        id: 'scan', viewBox: '0 0 720 262', title: 'Two readers for one text',
        desc: 'On the left the HTML with five lines: a link to museum.css, a script menu.js with defer, a heading, the opening hours, and the image ferry.jpg. On the right the three files that are requested at once at 900 milliseconds: museum.css, menu.js and ferry.jpg. Arrows lead from the three lines to the three files. Below, two boxes: the parser reads every line in order and builds the DOM, the scanner only looks for addresses and runs ahead.',
        caption: 'The scanner sees only what is **written in the HTML**. A file that a script asks for later stays hidden from it.',
        svg: `${T(180, 22, 'the HTML, as it arrives', 'd-dim d-mid')}${T(580, 22, 'requested at 900 ms', 'd-dim d-mid')}${B(12, 34, 336, 142, 'f-grey')}
          ${[['&lt;link href="museum.css"&gt;', 1], ['&lt;script src="menu.js" defer&gt;', 1], ['&lt;h1&gt;Island Ferry Museum&lt;/h1&gt;', 0], ['&lt;p&gt;Open today until 17:00&lt;/p&gt;', 0], ['&lt;img src="ferry.jpg"&gt;', 1]].map(([s, k], i) => T(30, 60 + i * 26, s, k ? 'd-mono d-accent' : M)).join('')}
          ${B(460, 34, 240, 38, 'f-yellow', ['museum.css', M])}${B(460, 86, 240, 38, 'f-orange', ['menu.js', M])}${B(460, 138, 240, 38, 'f-cyan', ['ferry.jpg', M])}${A('M348 55 L454 53')}${A('M348 82 L454 104')}${A('M348 160 L454 157')}
          ${B(12, 196, 336, 54, 'f-blue', ['parser', 'd-bold'], ['reads every line in order, builds the DOM', S])}${B(372, 196, 336, 54, 'f-purple', ['preload scanner', 'd-bold'], ['looks only for addresses, runs ahead', S])}`
      },
      {
        id: 'water', viewBox: '0 0 720 278', title: 'The whole load as a waterfall',
        desc: 'Four rows on a time axis from 0 to 2,600 milliseconds. The HTML needs DNS, TCP, TLS and waiting until 900 and arrives until 1,000. The files museum.css, menu.js and ferry.jpg are all requested at 900. The CSS arrives from 1,100 to 1,200, the script from 1,200 to 1,400, and the photo from 1,400 to 2,600. Three dashed lines mark the first paint at 1,250, DOM ready at 1,450 and load at 2,600.',
        caption: 'The first paint needs the HTML and the **CSS**. It does not wait for the photo, although the photo is by far the largest file.',
        svg: (() => {
          const X = t => 110 + t * 0.225, bar = (y, a, b, c, s = '') => B(X(a), y, X(b) - X(a), 30, c, [s, 'd-small d-text']);
          return `${T(12, 40, 'HTML', M)}${bar(20, 0, 200, 'f-purple', 'DNS')}${bar(20, 200, 400, 'f-grey', 'TCP')}${bar(20, 400, 600, 'f-grey', 'TLS')}${bar(20, 600, 900, 'f-none', 'wait')}${bar(20, 900, 1000, 'f-blue')}
          ${T(12, 82, 'museum.css', 'd-mono d-small')}${bar(62, 900, 1100, 'f-none', 'wait')}${bar(62, 1100, 1200, 'f-yellow')}
          ${T(12, 124, 'menu.js', 'd-mono d-small')}${bar(104, 900, 1200, 'f-none', 'wait')}${bar(104, 1200, 1400, 'f-orange')}
          ${T(12, 166, 'ferry.jpg', 'd-mono d-small')}${bar(146, 900, 1400, 'f-none')}${T(340, 166, 'wait', 'd-small d-text d-mid')}${bar(146, 1400, 2600, 'f-cyan', '120 KB, 1,200 ms')}
          ${L(`M${X(1250)} 52 V206`, ' d-dash')}${L(`M${X(1450)} 94 V206`, ' d-dash')}${L(`M${X(2600)} 180 V206`, ' d-dash')}
          ${T(X(1250) - 4, 222, 'first paint 1,250', 'd-good d-small d-end')}${T(X(1450) - 4, 222, 'DOM ready 1,450', 'd-small d-text')}${T(X(2600), 222, 'load 2,600', 'd-small d-text d-end')}
          ${L('M110 236 H695')}${[0, 500, 1000, 1500, 2000, 2500].map(t => `${L(`M${X(t)} 236 V242`)}${T(X(t), 260, t ? t.toLocaleString('en') : '0', S + ' d-mid')}`).join('')}`;
        })()
      },
      {
        id: 'scripts', viewBox: '0 0 720 300', title: 'The same script, three ways',
        desc: 'Three lanes from 900 to 1,600 milliseconds. In each, the script loads from 900 to 1,400 and runs until 1,450. Plain: the parser waits the whole time, and the first paint comes only at 1,500. Async: the HTML is read by 1,000, the first paint comes at 1,250, and DOM ready is at 1,000. Defer and module: the HTML is read by 1,000, the first paint comes at 1,250, and DOM ready is at 1,450, after the script.',
        caption: 'All three load the file **at the same time**. They differ in who has to wait for it.',
        svg: (() => {
          const X = t => 130 + (t - 900) * 0.8;
          return [['plain', 'parser waits', 1450], ['async', 'runs on arrival', 1000], ['defer', 'and module', 1450]].map(([n, s, d], i) => { const y = 12 + i * 92; return `${T(12, y + 22, n, 'd-mono d-bold')}${T(12, y + 42, s, S)}
            ${i === 0 ? B(130, y, X(1450) - 130, 28, 'f-red', ['reading the HTML stands still', 'd-small d-text']) + B(X(1500), y, 88, 28, 'f-green', ['first paint', 'd-small d-text']) : B(130, y, 80, 28, 'f-blue', ['HTML', 'd-small d-text']) + B(X(1250), y, 88, 28, 'f-green', ['first paint', 'd-small d-text'])}
            ${B(130, y + 36, 400, 28, 'f-yellow', ['menu.js loads', 'd-small d-text'])}${B(530, y + 36, 40, 28, 'f-orange', ['runs', 'd-small d-text'])}${T(582, y + 55, 'DOM ready ' + d.toLocaleString('en'), 'd-small d-text')}${i < 2 ? L(`M12 ${y + 78} H708`) : ''}`; }).join('') + [900, 1000, 1250, 1400, 1500].map(t => T(X(t), 292, t.toLocaleString('en'), S + ' d-mid')).join('');
        })()
      },
      {
        id: 'pixels', viewBox: '0 0 720 272', title: 'From two trees to pixels',
        desc: 'Four stages in a row. Style: which rules apply to which element. Layout: how large is each box and where is it. Paint: fill in letters, colours and pictures. Composite: put the layers on top of each other. Below are three changes. A new width runs all four stages. A new text colour skips layout. A new transform skips layout and paint.',
        caption: 'The order is fixed. How **far back** the browser has to start depends on what you change.',
        svg: `${[['style', 'which rules apply?', 'f-yellow'], ['layout', 'what size, where?', 'f-blue'], ['paint', 'fill in the pixels', 'f-orange'], ['composite', 'stack the layers', 'f-purple']].map(([a, b, k], i) => `${B(120 + i * 150, 12, 134, 62, k, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${254 + i * 150} 43 H${268 + i * 150}`) : ''}`).join('')}${T(12, 48, 'first time', 'd-dim')}${L('M12 92 H708')}
          ${[['width', [1, 1, 1, 1]], ['color', [1, 0, 1, 1]], ['transform', [1, 0, 0, 1]]].map(([n, on], r) => `${T(12, 131 + r * 54, n, M)}${on.map((o, i) => B(120 + i * 150, 108 + r * 54, 134, 36, o ? 'f-green' : 'f-none', [o ? 'runs' : 'skipped', o ? 'd-small d-text' : S])).join('')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'phone', viewBox: '0 0 720 250', title: 'What the passenger sees, and why',
      desc: 'Seven frames with the phone on the left, the work on the line in the middle and the work in the browser on the right. The phone stays blank at 0, 600, 900 and 1,000 milliseconds. At 1,250 the text appears with an empty frame for the photo. At 1,450 the menu works. At 2,600 the photo is there.',
      svg: `<g class="step-frame" data-caption="Step 1: the passenger taps the link. The browser takes the address apart and finds the name ferrymuseum.example. It has never been there, so it needs the number of this machine first.">${fr('0 ms', 0, [['DNS question', 'd-bold'], ['where is the museum?', S]], 'f-purple', [['reads the address', 'd-text']], 'f-grey', 'nothing to show yet')}</g>
        <g class="step-frame" data-caption="Step 2: three round trips are over. The browser knows the number, the connection is open, and it is encrypted. Only now does it send the real question: please give me the page.">${fr('600 ms', 0, [['GET /?lang=en', M], ['the first real request', S]], 'f-blue', [['waits', 'd-text']], 'f-grey', 'more than half a second, and only preparation', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the first bytes of the HTML arrive. The browser starts reading at once and does not wait for the end. The scanner finds three addresses and asks for all three files.">${fr('900 ms', 0, [['the HTML arrives', 'd-bold'], ['and 3 requests leave:', S], ['CSS, script, photo', S]], 'f-blue', [['parser: builds the DOM', 'd-text'], ['scanner: finds 3 files', 'd-text']], 'f-yellow', 'reading and requesting at the same time')}</g>
        <g class="step-frame" data-caption="Step 4: the HTML is complete, and the DOM is ready. The browser now knows every word of the page. Still it shows nothing, because the CSS is missing and the page would look wrong.">${fr('1,000 ms', 0, [['the CSS is on its way', 'd-text'], ['arrives by 1,200', S]], 'f-yellow', [['DOM: complete', 'd-good'], ['CSSOM: missing', 'd-bad']], 'f-red', 'the text is known, but not shown', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the CSS arrived at 1,200. The browser needed 50 milliseconds for style, layout and paint. Now the passenger can read the opening hours. For the photo there is an empty frame of the right size.">${fr('1,250 ms', 1, [['the script arrives', 'd-text'], ['until 1,400', S]], 'f-orange', [['style, layout, paint', 'd-bold'], ['1,200 to 1,250', S]], 'f-green', 'first paint', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the script arrived at 1,400 and has run for 50 milliseconds. From now on the menu button works. The browser announces it with the event DOMContentLoaded.">${fr('1,450 ms', 1, [['the photo arrives', 'd-text'], ['120 KB', S]], 'f-cyan', [['menu.js has run', 'd-bold'], ['DOMContentLoaded', M]], 'f-green', 'the menu works', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the last byte of the photo has arrived. The browser paints it into the empty frame, and nothing moves. The event load fires, because no file is missing any more.">${fr('2,600 ms', 2, [['quiet', 'd-dim']], 'f-grey', [['paints the photo', 'd-text'], ['load', M]], 'f-green', 'everything is there', 'd-good')}</g>`
    }],
    bigPicture: [
      'A page is not one file that arrives as a whole. It is a **chain of questions**, and each answer tells the browser what to ask next. Go through these seven moments first.',
      { stepper: 'phone' },
      'Notice how long the screen stays blank. The passenger waits for 1,250 milliseconds, and only 20 kilobytes were needed for it. The wait consists mostly of **distance**.'
    ],
    stepsIntro: ['The page is `https://ferrymuseum.example/?lang=en`. A round trip takes 200 ms. The line brings 100 KB per second. The server needs 100 ms to build the HTML and no noticeable time for finished files. The HTML has 10 KB, `museum.css` 10 KB, `menu.js` 20 KB and `ferry.jpg` 120 KB. The files arrive one after the other, which is a simplification. The timeline was checked with a test server that behaves like this line: in Chrome 159, the measured times were within about 60 ms of these.'],
    steps: [
      {
        title: 'take the address apart and find the machine',
        body: [
          { table: { title: 'The parts of an address', head: ['Part', 'In our example', 'What it is for'], rows: [['Scheme', '`https`', 'How to talk: HTTP inside an encrypted connection'], ['Host', '`ferrymuseum.example`', 'Whom to ask'], ['Port', 'not written, so 443', 'Which door of the machine. 443 is usual for `https`'], ['Path', '`/`', 'Which page'], ['Query', '`?lang=en`', 'Extra wishes, here the language'], ['Fragment', 'none, but it could be `#tickets`', 'A place **inside** the page. It is never sent to the server']] } },
          'People remember names, but networks deliver to numbers. So the browser asks **DNS** for the number that belongs to the host. The question goes to a helper called a resolver, often at the internet provider. On the train this takes one round trip, from 0 to 200 ms.',
          'The answer may be kept for a while, so this step is usually free on the next page of the same site.'
        ]
      },
      {
        title: 'open a connection that nobody can read',
        body: [
          'Before the phone can ask for the page, two short conversations are needed.',
          { figure: 'conn' },
          'The first is **TCP**. Both sides make sure that the other one is there, and lost pieces are sent again later. This takes one round trip, until 400 ms.',
          'The second is **TLS**. The server shows a certificate, which proves that it may speak for this name. The browser checks it, and both agree on secret keys. With the current version, TLS 1.3, this takes one round trip, until 600 ms. The older TLS 1.2 needs two.',
          'So nobody on the way can read or change the page, and you are really talking to the owner of the name. It does **not** promise that the owner is honest.'
        ]
      },
      {
        title: 'ask for the page and read the answer',
        body: [
          'At 600 ms the browser sends an HTTP request. It is a short text: what it wants, and some headers with details, such as the preferred languages.',
          'The request travels for 100 ms, the server works for 100 ms, and the answer travels back for 100 ms. At 900 ms the first byte arrives. This is the **time to first byte**.',
          'The answer begins with a status. Its first digit tells you who has to act.',
          { table: { title: 'The first digit of the status', head: ['Status', 'Meaning', 'Example in the museum'], rows: [['2xx', 'It worked', '`200`: here is the start page'], ['3xx', 'Look somewhere else, or use your copy', '`301`: the page has moved. `304`: your saved copy is still right'], ['4xx', 'Something is wrong with the question', '`404`: there is no exhibition at this address'], ['5xx', 'Something is wrong on the server', '`500`: the program that builds the page has crashed']] } },
          'After the headers comes the **body**, here the HTML. Its 10 KB take another 100 ms on this line. The browser begins to read with the first piece.'
        ]
      },
      {
        title: 'read the HTML and order the other files early',
        body: [
          'The parser reads the HTML from top to bottom and builds the **DOM**, a tree of objects. `<h1>` becomes an object, and the text in it becomes its child.',
          'On the way it meets names of other files. If it requested each one only on reaching it, all requests would wait whenever the parser has to stop.',
          { figure: 'scan' },
          'So the browser has a second reader, the **preload scanner**. It runs ahead through the text that has already arrived and looks for addresses in `<link>`, `<script>` and `<img>`. That is why all three requests leave at about 900 ms.',
          'All three use the connection that is already open. A file from **another** host would have to pay for DNS, TCP and TLS again, and on this train that is 600 ms.',
          'A background image in the CSS, or a photo that a script inserts, is found much later.'
        ]
      },
      {
        title: 'wait for the CSS before showing anything',
        body: [
          'At 1,000 ms the DOM is complete, and still the screen is blank. This is intentional.',
          'If the text were shown now, it would appear without any design, and 200 ms later the CSS would move everything. So a stylesheet in the `<head>` is **render-blocking**: the browser continues to read the HTML, but it shows nothing until the stylesheet has arrived and been processed.',
          { figure: 'water' },
          'Why must it be the whole file? Because a later rule can change an earlier one. ',
          'Without the photo, everything else can still be shown correctly, so nobody waits for it. But give it `width` and `height`. Then the browser leaves the right space free, and the text does not jump at 2,600 ms.',
          { callout: { kind: 'warn', paras: ['Every stylesheet in the `<head>` delays the first paint for everybody. Keep it small, and load styles that are only for printing with `media="print"`. The browser still loads them, but it does not wait for them.'] } }
        ]
      },
      {
        title: 'decide who has to wait for a script',
        body: [
          'A script can change the page while it is being built. So when the parser meets a plain `<script src>`, it stops, waits until the file has arrived, runs it, and only then reads on. In our page this would move the first paint from 1,250 to 1,500 ms, only for a menu button.',
          { figure: 'scripts' },
          'With `defer` you promise: "This script does not need to interfere. Run it when the HTML has been read." Several scripts with `defer` keep their order. For your own files this is almost always the right choice.',
          'With `async` you say: "This script belongs to nobody. Run it as soon as it is there." It may run before or after any other, so it suits things that stand alone, such as counting visitors.',
          { table: { title: 'Four ways to load a script', head: ['Written as', 'Parser waits?', 'Runs when', 'Order kept?'], rows: [['`<script src>`', 'Yes', 'at once, in its place', 'Yes'], ['`<script defer src>`', 'No', 'after the HTML has been read', 'Yes'], ['`<script async src>`', 'Only while it runs', 'as soon as it has arrived', 'No'], ['`<script type="module" src>`', 'No', 'like `defer`', 'Yes']], note: '`defer` and `async` need a `src`. On a classic script written directly into the HTML they have no effect.' } },
          'There is one hidden link. A script may ask how large a heading is, and for that it needs the styles. So a plain script **after** a stylesheet waits for this stylesheet too, and the parser waits with it.'
        ]
      },
      {
        title: 'turn the trees into pixels, and announce it',
        body: [
          'At 1,200 ms both trees are there. Four stages follow, always in this order.',
          { figure: 'pixels' },
          '**Style**: for each element, find the rules that apply. **Layout**: calculate how large each box is and where it is. This depends on the width of the screen. **Paint**: fill in letters, colours and pictures. **Composite**: put the painted layers on top of each other in the right order.',
          'After 50 ms the page is visible. When the photo arrives, or when you open the menu, the browser goes through some of the stages again. A change of `width` begins at layout and is expensive. A change of `transform` can go straight to compositing, and that is why it suits animations.',
          'The browser announces two moments with events. `DOMContentLoaded` fires when the HTML has been read and all scripts with `defer` or `type="module"` have run, here at 1,450 ms. It does not wait for photos or for `async` scripts. `load` fires when every file has arrived, here at 2,600 ms.',
          'For your own code, `load` is almost always too late. A menu should not wait for a photo.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a page is slow: the order in which to look' },
      { ordered: ['Open the Network panel, switch on "Disable cache", choose a slow connection and reload.', 'Look at the first row. Is the time before the first byte long? Then it is distance, redirects or the server.', 'Which files stand between the first byte and the first paint? They are stylesheets and plain scripts.', 'Does an important file start late? Then the scanner could not see it.', 'Is one file far larger than the others? It is usually a photo.', 'Change one thing, and measure again.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: count round trips before kilobytes, plan the second visit, keep important files visible, and trust the numbers of real visitors.',
    staffPoints: [
      { title: 'Count round trips before kilobytes', body: [
        'Before the first paint there are five round trips: DNS, TCP, TLS, the HTML and the CSS. That is 1,000 of the 1,250 ms. Halving the CSS file would save 50 ms. A server nearby, with round trips of 50 ms, would bring the first paint to 550.',
        'So the strongest tools shorten or remove trips. A **CDN** keeps copies of the files in many cities. HTTP/3 combines the connection and the encryption, so that one round trip disappears. And a redirect from `www.` to the name without it costs at least one more, often with a new connection.',
        { callout: { kind: 'staff', paras: ['I would ask for the list of redirects first. They collect over the years, and nobody feels responsible for them. Removing one helps every new visitor.'] } }
      ] },
      { title: 'Plan the second visit', body: [
        'The passenger now taps "Tickets". The connection is still open, and `museum.css` and `menu.js` lie in the cache. One round trip and 100 ms of server work are left: the first byte comes after 300 ms, and the first paint after about 350. That is more than three times as fast, on the same train.',
        'It works only if the server allows it. Files whose name contains a fingerprint, such as `museum.4c1d9e.css`, may be kept for a year, because a new version gets a new name. The HTML should be checked each time (`no-cache`), since it contains these names.'
      ] },
      { title: 'Do not hide important files from the scanner', body: [
        'Suppose the ferry photo were not in the HTML, but were inserted by `menu.js`. The browser would learn of it only at 1,450 ms, and the photo would be complete at 2,850 instead of 2,600.',
        'For a file that is named only in the CSS, such as a font, `<link rel="preload">` tells the browser about it early. Use it for one or two files. If everything is urgent, nothing is.',
        { callout: { kind: 'version', paras: ['The attribute `blocking="render"` lets you say that a file should hold back the first paint although it normally would not. It has worked in all major browsers only since December 2026. You will rarely need it, because the usual aim is to have fewer blocking files.'] } }
      ] },
      { title: 'Trust the numbers of real visitors', body: [
        'On the laptop in the office, nobody sees the blank second. So collect the times of real visitors, and look at the 75th percentile: the value that three out of four visits reach or beat.',
        'Google\'s guidelines call a first byte good up to 0.8 s, a first contentful paint up to 1.8 s, and a largest contentful paint up to 2.5 s. Our visit has 0.9, 1.25 and 2.6. So the text is quick enough, while the first byte and the photo just miss. A photo with half as many kilobytes would arrive at 2,000 ms.'
      ] }
    ],
    walks: [
      { label: 'index.html: the order in the head decides', lang: 'html',
        code: `<!-- index.html: the start page of the museum -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Island Ferry Museum</title>
  <link rel="stylesheet" href="/museum.css">
  <link rel="stylesheet" href="/print.css" media="print">
  <script src="/menu.js" defer></script>
</head>
<body>
  <button id="menu-button" aria-expanded="false">Menu</button>
  <nav id="menu" hidden><a href="/tickets">Tickets</a></nav>
  <h1>Island Ferry Museum</h1>
  <img src="/ferry.jpg" alt="The old ferry in the harbour" width="390" height="260">
  <p>Open today until 17:00</p>
</body>
</html>`,
        notes: [
          '`museum.css` is the only file that holds back the first paint.',
          '`print.css` is loaded as well, but the browser does not wait for it, because it does not apply to a screen. Our timeline leaves it out.',
          '`defer` lets the script load at once and run later. So it may stand in the head, where the scanner finds it early.',
          'The photo has `width` and `height`, so the opening hours stay where they are when it arrives.'
        ] },
      { label: 'the conversation: request and response as text', lang: 'http',
        code: `GET /?lang=en HTTP/1.1
Host: ferrymuseum.example
Accept: text/html
Accept-Language: en-GB

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: no-cache

<!doctype html>
<html lang="en">
...`,
        notes: [
          'The first block is what the phone sends at 600 ms. The method `GET` means "I only want to read". The path and the query follow.',
          '`Host` names the site, because one machine often serves many sites. An empty line ends the headers.',
          '`Content-Type` tells the browser how to read the body. `no-cache` does not mean "never keep it". It means "ask me before you use your copy".',
          'This is the readable form of HTTP/1.1. HTTP/2 and HTTP/3 send the same information in a compact form.'
        ] },
      { label: 'menu.js: what runs when', lang: 'js',
        code: `// menu.js: loaded with defer, so the whole DOM is there
const button = document.querySelector('#menu-button');
const menu = document.querySelector('#menu');

button.addEventListener('click', () => {
  menu.hidden = !menu.hidden;
  button.setAttribute('aria-expanded', String(!menu.hidden));
});

const note = what => console.log(what, document.readyState, Math.round(performance.now()));

note('menu.js runs');
document.addEventListener('DOMContentLoaded', () => note('DOM ready'));
window.addEventListener('load', () => note('everything loaded'));

// On the train, about:
// menu.js runs       interactive  1400
// DOM ready          interactive  1450
// everything loaded  complete     2600`,
        notes: [
          'Thanks to `defer`, `querySelector` finds the button. A plain script in the head would get `null`.',
          '`document.readyState` tells you how far the page is. `interactive` means that the HTML has been read, and `complete` that all files have arrived.',
          'The click handler is not attached inside `load`. Otherwise the menu would do nothing for more than a second, while the photo is loading.'
        ] },
      { label: 'timings.js: measure a real visit', lang: 'js',
        code: `// timings.js: paste it into the console of any page that has finished loading
const [visit] = performance.getEntriesByType('navigation');
const paint = performance.getEntriesByName('first-contentful-paint')[0];

console.table({
  'DNS': visit.domainLookupEnd - visit.domainLookupStart,
  'connection and TLS': visit.connectEnd - visit.connectStart,
  'request to first byte': visit.responseStart - visit.requestStart,
  'first byte at': visit.responseStart,
  'first content at': paint?.startTime,
  'DOM ready at': visit.domContentLoadedEventStart,
  'load at': visit.loadEventStart
});

// The museum on the train: 200, 400, 300, 900, 1250, 1450, 2600`,
        notes: [
          'The first three lines are **durations**, and the last four are **moments** since the start.',
          'If DNS and connection are 0, the browser had an open connection or a saved answer.',
          '`paint?.` is careful, because a page in a background tab may not have painted anything.'
        ] }
    ],
    demos: [
      {
        title: 'Build the journey yourself',
        intro: 'This is the museum page as a calculation with the numbers of this guide. Change one thing at a time, and watch the three moments below.',
        markup: `<div class="demo-controls"><label>Round trip <select class="pl-rtt"><option value="20">20 ms, fibre at home</option><option value="80">80 ms, good mobile network</option><option value="200" selected>200 ms, our train</option><option value="400">400 ms, bad signal</option></select></label><label>Script in the head <select class="pl-script"><option value="defer">defer (or module)</option><option value="async">async</option><option value="plain">plain</option></select></label><label>The photo is named <select class="pl-photo"><option value="html">in the HTML</option><option value="js">by the script</option></select></label><label>Visit <select class="pl-visit"><option value="first">the first one</option><option value="next">connection open, files in the cache</option></select></label></div>
          <div class="demo-stage"><div class="pl-rows"></div></div><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-row{display:grid;grid-template-columns:104px 1fr;gap:10px;align-items:center;margin:6px 0;min-width:460px}.pl-track{position:relative;height:26px;background:rgba(148,163,184,.14);border-radius:6px}.pl-track span{position:absolute;top:3px;height:20px;border-radius:4px;box-sizing:border-box;min-width:2px}.pl-wait{border:1px dashed #94a3b8}.pl-load{background:#60a5fa}.pl-run{background:#fb923c}.pl-paint{background:#4ade80}:root[data-theme="light"] .pl-load{background:#2563eb}:root[data-theme="light"] .pl-run{background:#c2410c}:root[data-theme="light"] .pl-paint{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), n = x => x.toLocaleString('en');
          function draw() {
            const rtt = Number($('.pl-rtt').value), how = $('.pl-script').value, next = $('.pl-visit').value === 'next', inHtml = $('.pl-photo').value === 'html';
            const ask = next ? 0 : 3 * rtt, first = ask + rtt + 100, html = first + 100;
            const cssFrom = next ? first : Math.max(first + rtt, html), css = next ? first : cssFrom + 100, js = next ? first : css + 200;
            const from = how === 'defer' ? Math.max(js, html) : js, ran = from + 50;
            const paint = (from <= css || how === 'plain' ? ran : css) + 50, dom = how === 'async' ? html : Math.max(html, ran);
            const asked = inHtml ? first : ran, photoFrom = next ? asked : Math.max(asked + rtt, js), photo = next ? asked : photoFrom + 1200, load = Math.max(photo, ran, dom), all = Math.max(load, paint);
            const bar = (k, a, b) => b > a ? G.el('span', { class: k, style: 'left:' + a / all * 100 + '%;width:' + (b - a) / all * 100 + '%' }) : null;
            const row = (name, ...bars) => G.el('div', { class: 'pl-row' }, G.el('span', {}, name), G.el('div', { class: 'pl-track' }, ...bars));
            G.put($('.pl-rows'),
              row('connect', bar('pl-wait', 0, ask)), row('HTML', bar('pl-wait', ask, first), bar('pl-load', first, html)),
              row('CSS', bar('pl-wait', first, cssFrom), bar('pl-load', cssFrom, css)), row('script', bar('pl-wait', first, css), bar('pl-load', css, js), bar('pl-run', from, ran)),
              row('photo', bar('pl-wait', asked, photoFrom), bar('pl-load', photoFrom, photo)), row('style to paint', bar('pl-paint', paint - 50, paint)));
            G.put($('.pl-read'), 'First paint: ' + n(paint) + ' ms. DOM ready: ' + n(dom) + ' ms. Load: ' + n(load) + ' ms.');
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'Dashed means waiting, blue is loading, orange is a running script, and green is the first drawing. Choose the plain script, and the first paint moves back by 250 ms. Then choose the fibre line: the kilobytes are the same, but the journeys almost disappear.'
      },
      {
        title: 'Which stages run again?',
        intro: 'The page is finished, and now something changes. Which of the four stages does the browser need for it?',
        markup: `<div class="demo-controls"><button type="button" class="px-width">Make the sign wider</button><button type="button" class="px-colour">Change its colour</button><button type="button" class="px-move">Move it with transform</button><button type="button" class="px-back">Put it back</button></div>
          <div class="demo-stage"><div class="px-box">Ferry at 14:30</div><p class="px-below">This line stands directly after the sign.</p><ol class="px-stages"></ol></div><p class="demo-readout px-read" aria-live="polite"></p>`,
        css: '.px-box{display:inline-block;width:150px;padding:10px;border-radius:8px;background:#1d4ed8;color:#fff;box-sizing:border-box}.px-box.is-wide{width:190px;padding-bottom:34px}.px-box.is-red{background:#b91c1c}.px-box.is-moved{transform:translateX(60px)}.px-below{margin:10px 0}.px-stages{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:12px 0 0;padding:0}.px-stages li{margin:0;padding:6px 12px;border-radius:8px;border:1px solid #4ade80}.px-stages .is-off{border:1px dashed #94a3b8;opacity:.75}:root[data-theme="light"] .px-stages li{border-color:#15803d}:root[data-theme="light"] .px-stages .is-off{border-color:#64748b}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['style', 'layout', 'paint', 'composite'], box = $('.px-box');
          function show(on, text) { G.put($('.px-stages'), names.map((s, i) => G.el('li', { class: on[i] ? null : 'is-off' }, s + (on[i] ? ': runs' : ': skipped')))); G.put($('.px-read'), text); }
          const flip = (cls, on, text) => () => { box.classList.toggle(cls); show(on, text); };
          $('.px-width').addEventListener('click', flip('is-wide', [1, 1, 1, 1], 'The size has changed, so the line below has to move as well. All four stages run.'));
          $('.px-colour').addEventListener('click', flip('is-red', [1, 0, 1, 1], 'Nothing has moved. The browser skips layout and paints the sign again.'));
          $('.px-move').addEventListener('click', flip('is-moved', [1, 0, 0, 1], 'The sign has moved, and the line below has not noticed. Layout and paint can be skipped.'));
          $('.px-back').addEventListener('click', () => { box.className = 'px-box'; show([1, 1, 1, 1], 'Everything at once, so all four stages run.'); });
          show([1, 1, 1, 1], 'At the first view, all four stages run.');
        },
        read: 'The sign really changes. The list of stages is not measured, but follows the description on web.dev. To see it for real, record a click in the Performance panel.'
      }
    ],
    mistakes: [
      { wrong: 'The browser downloads the page, and then it shows it.', right: 'A page is many files, and the HTML names the others. The browser reads, requests and draws at the same time.' },
      { wrong: 'The photo is the largest file, so it holds back the first paint.', right: 'Photos do not block anything. Stylesheets in the head and plain scripts do, even if they are small.' },
      { wrong: 'With `async` and `defer` the script loads faster.', right: 'The file loads about equally fast. Only the moment in which it runs, and who waits for it, is different.' },
      { wrong: 'My script must wait for `load`, so that the page is ready.', right: '`load` waits for every photo. With `defer`, the DOM is already complete when the script runs.' },
      { wrong: 'The padlock means that the site can be trusted.', right: 'It means that the connection is encrypted and that you have reached the owner of this name. The owner may still be a fraudster.' },
      { wrong: 'A status of 404 means that the server is down.', right: 'The server has answered: it does not have this page. If it is down, there is no status at all, or one that begins with 5.' },
      { wrong: 'It loads in 200 ms on my laptop, so we are done.', right: 'You have a short distance and a full cache. Test with a slow line and an empty cache, and look at real visitors.' }
    ],
    say: [
      'The browser takes the address apart and asks DNS for the IP address of the host. It opens a TCP connection and sets up TLS. Then it sends an HTTP request. On a slow line, these round trips are often the longest part of all.',
      'The server answers with a status, headers and the HTML. The parser reads it while it arrives and builds the DOM. The preload scanner runs ahead and requests stylesheets, scripts and images.',
      'CSS in the head blocks rendering, so the page stays blank until it has arrived. A plain script blocks the parser. I use defer for my own scripts, because it runs after parsing and keeps the order, and async only for independent scripts.',
      'When DOM and CSSOM are there, the browser calculates styles, then layout, then it paints and puts the layers together. DOMContentLoaded fires after parsing and the deferred scripts, and load fires when images and everything else have arrived. On the next page, the open connection and the cache save most of this.'
    ],
    follow: [
      ['Why do people still put scripts at the end of the body?', 'It is an older way to reach something similar: the text is read before the parser meets the script. But the scanner finds the file only when the end of the HTML has arrived. `defer` in the head gives an early start and a late run, so I prefer it.'],
      ['Does CSS block the parser?', 'Not by itself. The browser goes on reading the HTML while the stylesheet in the head is loading, and it only holds back the drawing. But a plain or inline script after the stylesheet has to wait for it, and the parser waits for the script.'],
      ['When would you use `preconnect`?', 'If an important file comes from another host **and** the browser finds out about it late, for example a font host that is named only in the CSS. Then the connection can be opened in advance, which saves up to three round trips. If the file is already in the HTML, the scanner finds it just as early, and there is little to gain.'],
      ['What does HTTP/2 or HTTP/3 change in this story?', 'With HTTP/1.1, one connection handles one answer at a time, so browsers open several. HTTP/2 sends many files side by side through one connection. HTTP/3 also combines opening and encrypting, and a lost packet disturbs only the file it belongs to. That helps on a train with a bad signal.'],
      ['How can the text appear even before the HTML is complete?', 'The browser may draw as soon as it has some content and all blocking stylesheets that it knows of. With a long page and CSS from the cache, the top is visible while the bottom is still arriving. A plain script near the top prevents this.']
    ],
    quiz: [
      ['The address is `https://ferrymuseum.example/?lang=en#tickets`. What does the server learn about `#tickets`?', 'Nothing. The fragment stays in the browser, which uses it to jump to this place on the page. Path and query are sent.'],
      ['A new visitor has a round trip of 100 ms, and the server needs 100 ms. When does the first byte arrive?', 'After 500 ms: DNS, TCP and TLS 1.3 take 300, the request takes 100, and the server takes 100.'],
      ['The HTML is complete at 1,000 ms, and the CSS in the head arrives at 3,000 ms. What does the visitor see at 2,000 ms?', 'Nothing. The DOM is ready, but a stylesheet in the head holds back the first paint.'],
      ['`charts.js` needs functions from `library.js`. Both are loaded with `async`. Is this safe?', 'No. With `async`, the file that arrives first runs first. Use `defer` for both, and they keep the order in the HTML.'],
      ['The photo gets stuck and never arrives. Does the menu work, if its code is in a script with `defer`?', 'Yes. The script does not wait for photos. Only code that waits for `load` would be stuck.'],
      ['The Network panel shows that `ferry.jpg` starts only after `menu.js` has run. What does this tell you?', 'The photo is not in the HTML. A script inserts it, so the preload scanner could not find it. Write the `<img>` into the HTML.'],
      ['You move a box with `transform` and not by changing `left`. What does the browser save?', 'Layout, and usually paint as well. The finished layer is only moved.']
    ],
    takeaways: [
      'The order is: DNS, connection, encryption, request, answer, trees, pixels.',
      'For a new visitor, three round trips pass before the page can even be requested.',
      'The HTML names all other files, and the preload scanner requests them early.',
      'A stylesheet in the head blocks showing the page. A plain script blocks reading it.',
      'Use `defer` for your own scripts, and `async` only for scripts that depend on nothing.',
      'Style, layout, paint and composite always run in this order, but not all are needed for every change.',
      '`DOMContentLoaded` waits for the HTML and deferred scripts, and `load` waits for everything.',
      'An open connection and a good cache make the second page much faster than the first.'
    ],
    related: ['performance-basics', 'dom-events', 'html-basics', 'css-basics', 'lcp-38s-nextjs-pdp'],
    staff: [
      'Count the round trips and redirects before you save kilobytes.',
      'Keep files with a fingerprint in their name for a year, and check the HTML each time.',
      'Write important files into the HTML, where the preload scanner can find them.',
      'Judge by the 75th percentile of real visitors, and not by the laptop in the office.'
    ],
    sources: [
      ['MDN: How browsers work', 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work'],
      ['web.dev: Don\'t fight the browser preload scanner', 'https://web.dev/articles/preload-scanner'],
      ['MDN: The script element, with async, defer and module', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
      ['web.dev: Rendering performance', 'https://web.dev/articles/rendering-performance'],
      ['MDN: DOMContentLoaded', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event']
    ],
    portal: {
      good: [
        'Address, DNS, TCP and TLS, request, HTML: the parser builds the DOM while the preload scanner requests the other files. CSS in the head blocks the first paint, and a plain script blocks the parser.',
        'Use `defer` for your own scripts. `DOMContentLoaded` waits for the HTML and deferred scripts, and `load` waits for photos and everything else.'
      ],
      code: { lang: 'html', tags: ['html', 'rendering', 'network'], src: '<head>\n  <link rel="stylesheet" href="/museum.css">  <!-- blocks the first paint -->\n  <script src="/menu.js" defer></script>      <!-- runs after the HTML has been read -->\n</head>\n<body>\n  <img src="/ferry.jpg" alt="The old ferry in the harbour" width="390" height="260">  <!-- blocks nothing -->\n</body>' }
    }
  });
})();
