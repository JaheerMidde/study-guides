(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('micro-frontends-from-zero', {
    schema: 3,
    id: 'micro-frontends-from-zero',
    track: 'design',
    order: 37,
    level: 'Easy',
    title: 'Micro-frontends from zero: what they are, how the parts join, and when not to use them',
    concepts: ['architecture', 'microfrontends'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what a micro-frontend is, how a host page loads parts from other teams with Module Federation, and when one app is the better choice.',
    ask: ['What is a **micro-frontend**, and which problem does it solve?', 'What are the **host** and the **remotes**, and what is in `remoteEntry.js`?', 'Why must **React be shared** as a single copy?', 'How do the parts talk to each other without knowing each other?', 'When should you **not** split a frontend?'],
    plain: 'A big shop website is built by five teams. Each team wants to release its part on its own day. How can one website be made of parts that are built and released separately?',
    start: {
      know: 'You know React components and props, what a bundler does, and that code can be split into chunks that load later.',
      need: 'Keep one sentence in mind: micro-frontends are about **teams**, not about code. They let a team release alone. Everything else in this guide is the price you pay for that.'
    },
    words: [
      ['Monolith', 'One frontend app with one build and one release.'],
      ['Micro-frontend', 'A part of the page with its own code, its own build and its own release.'],
      ['Vertical slice', 'A part cut by what a user does, such as search or checkout, from the button down to the data.'],
      ['Host', 'The app that the browser opens first. It draws the frame of the page and loads the parts. Also called the shell.'],
      ['Remote', 'A separately built app that offers parts to the host.'],
      ['Composition', 'Putting the parts together into one page.'],
      ['Module Federation', 'A bundler feature that lets one build load code from another build while the page runs.'],
      ['remoteEntry.js', 'The small file a remote publishes. It lists what the remote offers and how to load it.'],
      ['Exposes', 'The list of modules a remote offers to others.'],
      ['Shared dependency', 'A library, such as React, that the host and the remotes agree to load once.'],
      ['Singleton', 'A shared library of which only one copy may exist on the page.'],
      ['Custom event', 'A browser event with your own name and data, which any part can send or hear.']
    ],
    big: [
      { figure: 'shell' },
      'The visitor sees **one** website. Behind it, the frame and each part come from different teams, with different builds, released on different days.',
      { table: { title: 'One app or many parts?', head: ['', 'Monolith', 'Micro-frontends'], rows: [['Builds', 'one', 'one per part'], ['Releases', 'all together', 'each team alone'], ['Page size', 'smaller', 'usually bigger'], ['Effort to run', 'low', 'high']] } }
    ],
    lesson: [
      {
        title: 'The problem: many teams, one release',
        body: [
          { word: ['Monolith', 'Most frontends start like this, and that is good. One repository, one build, one release.'] },
          'Now imagine seven teams in one app. The search team has a fix ready on Monday. The release is on Thursday, together with everybody else. If one team breaks the build, nobody can ship.',
          { word: ['Micro-frontend', 'Split the page into parts. Each part has its own build and its own release. Then the search team ships on Monday, alone.'] },
          'This is the one real gain. Micro-frontends do not make code tidier, and they do not make the page faster.',
          { think: { q: 'A team of four people has a slow build of 20 minutes. Do micro-frontends help?', a: 'No. Four people do not wait for each other much. A faster build tool or caching fixes the slow build. Micro-frontends would add work and fix nothing.' } }
        ]
      },
      {
        title: 'Where to cut',
        body: [
          { figure: 'cut' },
          'The bad cut is by **technology**: one team for the look, one for the state, one for the API calls. Then every new wish needs three teams.',
          { word: ['Vertical slice', 'The good cut is by what a user **wants to do**: find a product, look at it, pay. One team owns its slice from the button to the data.'] },
          'A quick test: take the last 20 wishes from the product owner. How many touch only one part? If most of them touch two or three parts, the cut is in the wrong place.',
          { think: { q: 'The header shows the number of items in the cart. Which team owns it?', a: 'The header belongs to the host. The number belongs to the cart team. The cart team can offer a small part that the host places in the header.' } }
        ]
      },
      {
        title: 'Host and remotes',
        body: [
          { word: ['Host', 'The app the browser opens first. It draws the header and the menu, reads the address, and decides which part to show.'] },
          { word: ['Remote', 'A separate app, built and released by another team. It offers parts, for example a product page or a cart.'] },
          'The host does not contain the code of the remotes. It knows only **where** to find them. When a visitor needs the cart, the host downloads the cart code at that moment.',
          'A remote can usually also run alone. The cart team then works on the cart without starting the whole shop.',
          { think: { q: 'The cart team releases a new version. Does the host have to be built again?', a: 'No. The host loads the cart from the same address, and that address now has the new code. This is what independent release means.' } }
        ]
      },
      {
        title: 'Five ways to put the parts together',
        body: [
          { word: ['Composition', 'Putting the parts into one page. It can happen on the server, during the build, or in the browser.'] },
          { table: { title: 'Ways of composition', head: ['Way', 'Where', 'Good', 'Bad'], rows: [
            ['npm packages', 'during the build', 'simple', 'the host must be built again for each change'],
            ['Server composition', 'on the server', 'fast first page', 'the server must know all parts'],
            ['iframes', 'in the browser', 'strong walls between parts', 'hard to size, route and style'],
            ['Web Components', 'in the browser', 'any framework inside', 'more work for shared styles'],
            ['Module Federation', 'in the browser', 'shares React, feels like one app', 'versions must be managed']
          ] } },
          'Look at the first row. If each part is an npm package, every change still needs a new build of the host. The teams are back to one release. So this is not really micro-frontends.',
          'Many React teams today choose **Module Federation**. The rest of this guide uses it.',
          { think: { q: 'A bank wants to place a partner\'s insurance form in its checkout, and does not trust the partner\'s code. Which way fits?', a: 'An iframe from the partner\'s own domain. Its code cannot read the bank\'s page. Here the strong wall is worth the extra trouble.' } }
        ]
      },
      {
        title: 'Module Federation in one picture',
        body: [
          { word: ['Module Federation', 'It started in webpack 5. It is now also available for Rspack, Vite and others. One build can load modules from another build while the page runs.'] },
          { word: ['Exposes', 'The remote writes down which files it offers, each with a public name such as `./Cart`.'] },
          { word: ['remoteEntry.js', 'At the build, the remote also produces this small file. It is like a menu card: what is on offer, and where each piece lies.'] },
          { stepper: 'load' },
          'In the host, the remote code then looks like a normal import: `import(\'checkout/Cart\')`. The bundler turns it into a download at run time.',
          { play: { id: 'container', title: 'Try it: a pretend remoteEntry.js', task: 'Ask for `./Payment` instead of `./Cart`. What does the host get?', js: "// A pretend remote. The bundler builds the real one for you.\nconst checkout = {\n  shared: null,\n  init(scope) { this.shared = scope; },          // the host hands over what it already has\n  async get(name) {                               // the host asks for one part\n    const parts = {\n      './Cart': () => items => 'Cart with ' + items + ' items, drawn with React ' + this.shared.react\n    };\n    if (!parts[name]) throw new Error('checkout does not expose ' + name);\n    return parts[name];\n  }\n};\n\nasync function host() {\n  checkout.init({ react: '19.2' });               // 1. share React\n  const factory = await checkout.get('./Cart');   // 2. find the part\n  const Cart = factory();                         // 3. make it\n  console.log(Cart(3));\n}\nhost().catch(e => console.log('The host must handle this:', e.message));" } },
          { think: { q: 'The cart team renames `./Cart` to `./Basket` and releases. What happens in the host?', a: 'The host still asks for `./Cart` and gets an error. The public names in `exposes` are a promise to other teams. Change them only together with the host, or keep the old name for a while.' } }
        ]
      },
      {
        title: 'Load React only once',
        body: [
          'Each part is a React app. Without care, the host brings React, the cart brings React, and the product page brings React too. The visitor downloads it three times.',
          { word: ['Shared dependency', 'You list React under `shared`. Then the host and the remotes agree: whoever loads React first, the others use that copy.'] },
          { word: ['Singleton', 'For React this is not only about size. The cart is drawn inside the host\'s React tree. If its hooks come from a second copy of React, they throw an error. So React must be a singleton: exactly one copy.'] },
          'If the copies have different versions, the highest one is used. The bundler warns when it does not fit what a part asked for.',
          { play: { id: 'versions', title: 'Try it: which React does everybody get?', task: 'Change the product page to `^18.2.0`. Who is now in trouble?', js: "// The version each part was built with, and the range it accepts.\nconst parts = [\n  { name: 'host',    has: '19.2.0', needs: '^19.0.0' },\n  { name: 'cart',    has: '19.1.0', needs: '^19.0.0' },\n  { name: 'product', has: '19.0.0', needs: '^19.0.0' }\n];\nconst num = v => v.split('.').map(Number);\nconst newer = (a, b) => { const x = num(a), y = num(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };\nconst fits = (v, range) => num(v)[0] === num(range.slice(1))[0] && newer(v, range.slice(1)) >= 0;\n\nconst chosen = parts.map(p => p.has).sort(newer).pop();   // singleton: the highest wins\nconsole.log('Everybody uses React', chosen);\nfor (const p of parts) console.log(p.name, fits(chosen, p.needs) ? 'is fine' : 'gets a version it did not ask for');" } },
          { think: { q: 'Why not let every part bring its own React, to be safe?', a: 'The page gets bigger. And a cart drawn inside the host\'s tree would call hooks from the wrong copy, which throws "Invalid hook call". Two copies only work when each one runs its own separate app.' } }
        ]
      },
      {
        title: 'How the parts talk',
        body: [
          'The product page has an "Add to cart" button. The cart must update. But the two teams should not import each other\'s code, or they are tied together again.',
          { ordered: ['**The address**: the URL is the safest shared language. `/product/42` means the same to everybody.', '**Props from the host**: the host passes small data, such as the user id, into each part.', '**Events**: a part announces that something happened. Whoever cares, listens.'] },
          { word: ['Custom event', 'A browser event with your own name, such as `cart:add`, and your own data. The sender does not know who listens.'] },
          { play: { id: 'events', title: 'Try it: two parts that never import each other', task: 'Delete the listener. Does the product part break?', js: "// Product team: announce, do not call the cart directly.\nfunction addToCart(id) {\n  window.dispatchEvent(new CustomEvent('cart:add', { detail: { id, qty: 1 } }));\n}\n\n// Cart team: listen, do not know who sent it.\nlet count = 0;\nwindow.addEventListener('cart:add', e => {\n  count += e.detail.qty;\n  console.log('cart got', e.detail.id, '| items in the cart:', count);\n});\n\naddToCart('phone-15');\naddToCart('blue-case');\nconsole.log('product part is done');" } },
          'Avoid one big store that all parts read and write. Then every change to the store needs every team. Each part keeps its own state.',
          { think: { q: 'Two teams want to change the shape of `detail` in `cart:add`. What must they agree on first?', a: 'The event is a contract between teams, like the public names in `exposes`. Write it down, give it a version, and add new fields without removing old ones.' } }
        ]
      },
      {
        title: 'The price, and when not to split',
        body: [
          'Micro-frontends move work from the code to the organisation. Somebody must own the host, the shared versions, the design system and the rules for events.',
          { table: { title: 'What you pay', head: ['Cost', 'Why'], rows: [['More JavaScript', 'each part brings its own code and some copies'], ['More to run', 'many builds, many pipelines, many addresses'], ['Harder testing', 'the full page exists only when all parts are live'], ['Mixed look', 'each team may drift from the shared design']] } },
          'So the usual advice is: start with one app, and give each team its own folder with firm borders. Split only when teams really wait for each other.',
          { demo: 0 },
          { think: { q: 'A remote is down. What should the visitor see?', a: 'The rest of the page. The host wraps each part, so a missing part shows a small message or a simple fallback, not a white page.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Not only webpack', body: [
        'Module Federation began in webpack 5. The Module Federation project now supports Rspack and webpack, with plugins for Vite and for frameworks such as Next.js. The ideas in this guide stay the same.'
      ] },
      { title: 'Without a bundler feature', body: [
        'Some teams load each part with a normal script tag, or with an import map that tells the browser where each module lives. Tools such as single-spa then mount and unmount the parts when the route changes.'
      ] },
      { title: 'On the server', body: [
        'The parts can also be joined into HTML on the server, before the browser sees anything. The first page is fast, and each fragment can still be released alone.'
      ] },
      { title: 'Where to go next', body: [
        'The Hard guides in this track take each topic further: moving a monolith piece by piece, contracts between remotes, React versions, failures, sign-in and speed.'
      ] }
    ],
    walk: [
      'Here is a small shop in webpack. The checkout team offers a cart, and the host loads it.',
      { code: { label: 'checkout/webpack.config.js (the remote)', lang: 'js', src: "const { ModuleFederationPlugin } = require('webpack').container;\nconst deps = require('./package.json').dependencies;\n\nmodule.exports = {\n  output: { publicPath: 'auto' },\n  plugins: [\n    new ModuleFederationPlugin({\n      name: 'checkout',\n      filename: 'remoteEntry.js',\n      exposes: { './Cart': './src/Cart' },\n      shared: {\n        react: { singleton: true, requiredVersion: deps.react },\n        'react-dom': { singleton: true, requiredVersion: deps['react-dom'] }\n      }\n    })\n  ]\n};", notes: ['**`name`** must be unique on the page. **`filename`** is the menu card that the host will download.', '**`exposes`** is the public list. `./Cart` is the name other teams use.', '**`shared`** with **`singleton: true`** means one copy of React on the whole page.'] } },
      { lines: { title: 'host/webpack.config.js, line by line', lang: 'js', rows: [
        ['new ModuleFederationPlugin({', 'The same plugin. Every build can offer parts and use parts.'],
        ["  name: 'shell',", 'The host has a name too.'],
        ['  remotes: {', 'The remotes this host uses.'],
        ["    checkout: 'checkout@https://checkout.shop.example/remoteEntry.js'", 'Before the `@`: the name the remote gave itself. After it: where its `remoteEntry.js` lives.'],
        ['  },', 'More remotes would follow here.'],
        ['  shared: { react: { singleton: true }, \'react-dom\': { singleton: true } }', 'The host shares React on the same terms.'],
        ['})', 'The end of the plugin options.']
      ] } },
      { code: { label: 'host/src/index.js and bootstrap.js', lang: 'js', src: "// index.js: only this line\nimport('./bootstrap');\n\n// bootstrap.js: the real start of the app\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\ncreateRoot(document.getElementById('root')).render(<App />);", notes: ['The extra **`import()`** gives the bundler a moment to agree on shared React before any React code runs.', 'Without it, a common error is "Shared module is not available for eager consumption".'] } },
      { code: { label: 'host/src/App.jsx', lang: 'jsx', src: "import { lazy, Suspense } from 'react';\nimport { ErrorBoundary } from './ErrorBoundary';\n\nconst Cart = lazy(() => import('checkout/Cart'));\n\nexport default function App() {\n  return (\n    <ErrorBoundary fallback={<p>The cart is not available right now.</p>}>\n      <Suspense fallback={<p>Loading the cart…</p>}>\n        <Cart userId=\"u-17\" />\n      </Suspense>\n    </ErrorBoundary>\n  );\n}", notes: ['**`lazy`** downloads the cart only when it is needed.', '**`Suspense`** shows a placeholder while it loads. The **error boundary** catches a remote that is down.', 'The host passes only a small prop. It does not reach into the cart\'s code.'] } }
    ],
    mistakes: [
      { wrong: 'Micro-frontends make the page faster.', right: 'They usually make it a little slower. They help teams release alone.' },
      { wrong: 'Split by technology: a UI team, a state team, an API team.', right: 'Split by what the user does, so one team owns a slice from button to data.' },
      { wrong: 'Publish each part as an npm package and call it micro-frontends.', right: 'Then the host must be rebuilt for every change. The parts are not released alone.' },
      { wrong: 'Let every remote bring its own React.', right: 'Share React and React DOM as singletons. A part drawn by one copy cannot use hooks from another copy.' },
      { wrong: 'Share one global store between all parts.', right: 'Each part keeps its own state. Talk through the URL, props from the host, and events.' },
      { wrong: 'Split a small app with one or two teams.', right: 'Keep one app with firm folder borders. Split only when teams wait for each other.' }
    ],
    say: [
      'Micro-frontends split one frontend into parts that are built and released by different teams. The main gain is that a team can release alone. The page is usually a little slower, so I only choose them when teams really block each other.',
      'I cut by what the user does, like search, product and checkout, not by technology. A host draws the frame and loads the parts. With Module Federation each remote publishes a remoteEntry.js, the host loads parts at run time, and React is shared as a singleton.',
      'The parts talk through the URL, small props from the host and custom events, never through each other\'s code. Each part is wrapped in an error boundary, so one broken part does not blank the page.'
    ],
    follow: [
      ['How is this different from microservices?', 'It is the same idea on the frontend: small parts owned by teams. But all parts end up on one page in one browser, so they share the screen, the URL and the styles.'],
      ['What happens if a remote is down?', 'The host catches the error with an error boundary and shows a fallback. The rest of the page keeps working.'],
      ['How do you stop styles from clashing?', 'Use one design system with tokens, prefix or scope the CSS of each part, or use CSS Modules or cascade layers.'],
      ['How does a remote get its data?', 'It calls its own API. The host passes only small things such as the user id or the language.'],
      ['When would you choose iframes instead?', 'When the code comes from someone you do not trust, such as a partner. The iframe is a strong wall.']
    ],
    quiz: [
      ['What is the main gain of micro-frontends?', 'Teams can build and release their part alone.'],
      ['What is the host?', 'The app the browser opens first. It draws the frame and loads the parts.'],
      ['What is in remoteEntry.js?', 'The list of what a remote offers and how to load it.'],
      ['Why must React be a singleton?', 'The remote is drawn inside the host\'s React tree. Hooks from a second copy of React throw an error.'],
      ['Why are npm packages not real micro-frontends?', 'Every change still needs a new build of the host.'],
      ['How should the cart hear about "Add to cart" from the product page?', 'Through an event such as `cart:add`, not by importing the product code.'],
      ['Two teams, one app. Split it?', 'Usually not. Keep one app with firm borders inside.']
    ],
    takeaways: [
      'Micro-frontends are about teams releasing alone, not about speed.',
      'Cut by what the user does, not by technology.',
      'The host draws the frame and loads remotes at run time.',
      'With Module Federation, a remote publishes remoteEntry.js and lists what it exposes.',
      'Share React once, as a singleton.',
      'Talk through the URL, props and events. Start with one app, and split only when teams wait.'
    ],
    figures: [
      {
        id: 'shell', viewBox: '0 0 360 220', title: 'A host and three remotes',
        desc: 'A host box at the top draws the header and routes. Arrows go down to three parts: product, cart and account, each built by a different team.',
        caption: 'The visitor sees one site. Each box below the host is released by its own team.',
        svg: `${B(10, 10, 340, 44, 'f-blue', 'Host (shell)', 'header, menu, routes')}${A('M62 56 V86')}${A('M180 56 V86')}${A('M298 56 V86')}${B(10, 90, 104, 70, 'f-green', 'Product', 'team A')}${B(128, 90, 104, 70, 'f-yellow', 'Cart', 'team B')}${B(246, 90, 104, 70, 'f-purple', 'Account', 'team C')}${T(180, 192, 'Each part: own build, own release', 'd-dim d-small d-mid')}`
      },
      {
        id: 'cut', viewBox: '0 0 360 200', title: 'Two ways to cut a frontend',
        desc: 'Left: three horizontal layers, UI, state and API, each a team. One wish crosses all three. Right: three vertical slices, find, item and buy. One wish stays in one slice.',
        caption: 'Red: every wish needs three teams. Green: one wish needs one team.',
        svg: `${T(90, 18, 'By technology', 'd-bold d-mid')}${B(10, 30, 160, 40, 'f-red', 'UI team')}${B(10, 78, 160, 40, 'f-red', 'State team')}${B(10, 126, 160, 40, 'f-red', 'API team')}${T(90, 188, 'one wish: 3 teams', 'd-dim d-small d-mid')}${T(270, 18, 'By subject', 'd-bold d-mid')}${B(190, 30, 50, 136, 'f-green', 'Find')}${B(245, 30, 50, 136, 'f-green', 'Item')}${B(300, 30, 50, 136, 'f-green', 'Buy')}${T(270, 188, 'one wish: 1 team', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'load', viewBox: '0 0 360 130', title: 'How the host loads the cart',
        desc: 'The browser loads the host. The host downloads remoteEntry.js of the checkout team, shares React, asks for the cart, and shows it.',
        svg: frames([
          ['The browser opens the shop. Only the host loads: header, menu and React.', `${B(20, 30, 140, 64, 'f-blue', 'host', 'React 19')}`],
          ['The visitor opens the cart. The host downloads remoteEntry.js from the checkout team.', `${B(20, 30, 140, 64, 'f-blue', 'host', 'React 19')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'remoteEntry.js', 'menu card')}`],
          ['The host shares what it has. The checkout team sees that React is already here and will not load its own.', `${B(20, 30, 140, 64, 'f-blue', 'host', 'shares React')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'checkout', 'uses that React')}`],
          ['The host asks for ./Cart. Only that chunk is downloaded.', `${B(20, 30, 140, 64, 'f-blue', 'host', 'get ./Cart')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-green', 'Cart chunk', 'small file')}`],
          ['The cart appears inside the host page, like any other component.', `${B(20, 30, 320, 64, 'f-green', 'one page', 'host frame with the cart inside')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Split it or not?',
        intro: 'Read each team situation, then choose.',
        markup: `<div class="demo-stage"><b class="sp-q"></b></div><div class="demo-controls"><button type="button" data-a="split">Split</button><button type="button" data-a="one">Keep one app</button><button type="button" class="sp-n">Next</button></div><p class="demo-readout sp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [
            ['A start-up with 6 developers and one product.', 'one', 'Nobody waits for anybody. One app is cheaper and faster.'],
            ['8 teams, one release each Thursday, often stopped by one broken test.', 'split', 'Teams block each other every week. This is the problem micro-frontends solve.'],
            ['The build takes 25 minutes, with 2 teams.', 'one', 'Make the build faster with caching. Splitting would not fix it.'],
            ['A shop where checkout must ship security fixes on the same day, but search releases weekly.', 'split', 'Different speeds for different parts are a good reason.'],
            ['Each team wants to pick its own framework, just because.', 'one', 'This alone is a weak reason. It makes the page heavier and the look mixed.']
          ];
          let at = 0;
          function draw() { G.put($('.sp-q'), Q[at][0]); G.put($('.sp-r'), 'Situation ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, why] = Q[at]; G.put($('.sp-r'), (b.dataset.a === a ? 'Right. ' : 'Not quite. ') + why); });
          $('.sp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); });
          draw();
        },
        read: 'In the interview, say who waits for whom. That is the reason that counts.'
      }
    ],
    prereqs: [['npm-bundlers', 'what a bundler and package.json do'], ['react-basics', 'components and props'], ['lazy-loading-code-splitting', 'loading code later with import()']],
    related: ['migrate-monolith-to-mfe', 'mfe-remote-entry-contracts', 'mfe-react-version-skew', 'mfe-cross-communication', 'mfe-fault-isolation-degradation'],
    staff: [
      'Name one owner for the host and for the shared versions.',
      'Treat exposed names and event shapes as contracts with versions.',
      'Measure page weight before and after the split.'
    ],
    sources: [
      ['Cam Jackson: Micro Frontends', 'https://martinfowler.com/articles/micro-frontends.html'],
      ['webpack: Module Federation concepts', 'https://webpack.js.org/concepts/module-federation/'],
      ['webpack: ModuleFederationPlugin', 'https://webpack.js.org/plugins/module-federation-plugin/'],
      ['Module Federation', 'https://module-federation.io/'],
      ['React: invalid hook call, duplicate React', 'https://react.dev/warnings/invalid-hook-call-warning'],
      ['MDN: CustomEvent', 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent']
    ],
    portal: {
      good: ['Micro-frontends let teams build and release parts of one page alone. A host loads remotes at run time; with Module Federation each remote publishes remoteEntry.js and React is shared as a singleton.', 'Cut by user journey, talk through URL, props and events, wrap each part in an error boundary, and keep one app until teams really wait for each other.'],
      code: { lang: 'text', tags: ['architecture', 'microfrontends', 'module-federation'], src: 'host (shell)      header, routes, shares react as singleton\n  checkout        exposes ./Cart      via remoteEntry.js\n  product         exposes ./Product   via remoteEntry.js\ntalk: URL, props from host, custom events (cart:add)' }
    }
  });
})();
