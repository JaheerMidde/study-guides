(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('history-api-router', {
    schema: 3,
    id: 'history-api-router',
    track: 'vanilla',
    order: 19,
    level: 'Medium',
    title: 'Build a small client-side router with the History API',
    concepts: ['javascript', 'routing', 'browser-apis'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how a single-page app changes the address without reloading, and build a small router with links, back and forward, and route parameters.',
    ask: ['How does a single-page app change the URL without loading a new page?', 'What do `pushState` and the `popstate` event do?', 'How do you match `/product/42` to a route with a parameter?', 'What must the **server** do so that a reload on `/product/42` still works?'],
    plain: 'In React Router or Next.js, I click a link, the address changes and the page updates, but nothing reloads. How does that work underneath?',
    start: {
      know: 'You know DOM events, event delegation and `URL`.',
      need: 'A router does three small jobs: **change the address** without loading, **draw the right view** for the address, and **react** when the user presses back or forward. The browser gives you one tool for each.'
    },
    words: [
      ['Single-page app', 'A site that loads one HTML page once, then swaps views with JavaScript.'],
      ['History stack', 'The list of addresses behind the back and forward buttons of one tab.'],
      ['pushState', '`history.pushState(state, \'\', url)` adds a new entry to the history stack and changes the address bar, without loading anything.'],
      ['popstate', 'An event on `window` that fires when the user moves through the history stack, for example with the back button.'],
      ['Route', 'A rule that connects an address pattern, such as `/product/:id`, with a view.'],
      ['Fallback', 'A server rule that sends `index.html` for every unknown path, so that the app can draw the route itself.']
    ],
    big: [
      { figure: 'jobs' },
      'Libraries such as React Router add nice features, but underneath they do these three jobs with the same browser tools.'
    ],
    lesson: [
      {
        title: 'Change the address without loading',
        body: [
          { word: ['Single-page app', 'A normal link makes the browser fetch a new HTML page. An app that wants to stay loaded must stop that and draw the new view itself.'] },
          { word: ['History stack', 'Every tab keeps a list of the addresses you visited. Back moves one step down, forward one step up.'] },
          { word: ['pushState', 'Adds an entry and shows the new address. It does **not** load the page and does **not** fire any event. Your code must draw the view itself.'] },
          { code: { label: 'navigate.js', lang: 'js', src: "function navigate(path) {\n  history.pushState({}, '', path);\n  render(location.pathname);\n}", notes: ['The address bar now shows `path`, and the back button will return to the old address.', 'The new address must have the same origin. Another domain throws a `SecurityError`.'] } },
          { think: { q: 'You call `pushState` and forget to call `render`. What does the user see?', a: 'A new address in the bar, but the old view on the page. `pushState` only changes the history and the address.' } }
        ]
      },
      {
        title: 'React to back and forward',
        body: [
          { word: ['popstate', 'Fires on `window` when the active history entry changes because the user pressed back or forward, or code called `history.back()`. Calling `pushState` yourself does not fire it.'] },
          { stepper: 'back' },
          { play: { id: 'stack', title: 'Try it: a pretend history stack', task: 'Call `back()` twice more. What happens when there is nothing left?', js: "// A small model of one tab's history.\nconst stack = ['/'];\nlet at = 0;\nconst onPop = path => console.log('popstate, draw', path);\n\nfunction push(path) { stack.length = at + 1; stack.push(path); at++; console.log('push', path, '(no event)'); }\nfunction back() { if (at > 0) { at--; onPop(stack[at]); } else console.log('nothing to go back to'); }\nfunction forward() { if (at < stack.length - 1) { at++; onPop(stack[at]); } }\n\npush('/shop');\npush('/product/42');\nback();\nforward();\nback();\npush('/cart');      // forward history is gone now\nconsole.log(stack, 'at', at);" } },
          { think: { q: 'After going back from `/product/42` to `/shop`, the user clicks a link to `/cart`. Where does forward lead now?', a: 'Nowhere. A new push removes every entry after the current one, exactly like in the model.' } }
        ]
      },
      {
        title: 'Catch link clicks',
        body: [
          'Use one listener on the document. When a click hits a link inside your app, stop the normal load and navigate yourself. Leave every other click alone.',
          { code: { label: 'links.js', lang: 'js', src: "document.addEventListener('click', e => {\n  const a = e.target.closest('a');\n  if (!a || a.target || a.hasAttribute('download')) return;\n  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;\n  const url = new URL(a.href);\n  if (url.origin !== location.origin) return;\n  e.preventDefault();\n  navigate(url.pathname + url.search + url.hash);\n});", notes: ['**`closest(\'a\')`** finds the link even when the click lands on an icon inside it.', 'Clicks with Ctrl or Cmd, or the middle button, open a new tab. Do not break that.', 'Links to other sites, and links with `target` or `download`, keep their normal behaviour.'] } },
          'Keep using real `<a href>` elements. Then right-click "open in new tab", copy link and screen readers all keep working.',
          { think: { q: 'Why not use `<span onclick="navigate(\'/cart\')">` instead of a link?', a: 'A span cannot be reached with Tab, is not announced as a link, and cannot be opened in a new tab. The router must stay invisible to the user.' } }
        ]
      },
      {
        title: 'Match routes with parameters',
        body: [
          { word: ['Route', 'A pattern such as `/product/:id`. The part with a colon is a parameter. For `/product/42`, `id` is "42".'] },
          { play: { id: 'match', title: 'Try it: a route matcher', task: 'Add the route `/user/:name/orders` and match `/user/asha/orders`.', js: "const routes = [\n  { path: '/', view: () => 'Home' },\n  { path: '/product/:id', view: p => 'Product ' + p.id },\n  { path: '/shop/:category/:page', view: p => p.category + ', page ' + p.page }\n];\n\nfunction match(pathname) {\n  const parts = pathname.split('/').filter(Boolean);\n  for (const r of routes) {\n    const want = r.path.split('/').filter(Boolean);\n    if (want.length !== parts.length) continue;\n    const params = {};\n    const ok = want.every((w, i) => w.startsWith(':') ? (params[w.slice(1)] = decodeURIComponent(parts[i]), true) : w === parts[i]);\n    if (ok) return r.view(params);\n  }\n  return 'Not found';\n}\n\nfor (const p of ['/', '/product/42', '/shop/shoes/2', '/nope']) console.log(p, '->', match(p));" } },
          'Order matters when routes overlap. Put fixed routes such as `/product/new` before `/product/:id`, or `new` is read as an id.',
          { think: { q: 'Why does the matcher call `decodeURIComponent`?', a: 'Addresses encode spaces and special letters, so "/user/ravi%20k" should give the name "ravi k".' } }
        ]
      },
      {
        title: 'The server and the first load',
        body: [
          { word: ['Fallback', 'The user reloads `/product/42`. The browser asks the **server** for that path. If the server has no such file, it answers 404 and your app never starts. So the server must answer every app path with `index.html`.'] },
          { table: { title: 'Common places to set the fallback', head: ['Host', 'How'], rows: [['Vite dev server', 'built in for apps'], ['Netlify', 'a `_redirects` rule to `/index.html 200`'], ['Vercel', 'a rewrite to `/index.html`'], ['nginx', '`try_files $uri /index.html;`']] } },
          'On start, the app reads `location.pathname` and draws that route. That is the same `render` function that `navigate` and `popstate` use.',
          { think: { q: 'Images and scripts are also paths, such as `/assets/app.js`. Should they get `index.html` too?', a: 'No. The fallback only applies when no real file exists. Otherwise a missing script would come back as HTML and fail with a confusing error.' } }
        ]
      },
      {
        title: 'Details that users notice',
        body: [
          { list: ['**Scroll:** after `navigate`, scroll to the top yourself. On back, the browser can restore the old position if you keep `history.scrollRestoration` at "auto".', '**Focus and title:** move focus to the new main heading and update `document.title`, so screen reader users hear that the page changed.', '**Replace, not push:** for filters that change with each key press, use `replaceState`, or the back button needs fifty presses.', '**State:** the first argument of `pushState` is saved with the entry and comes back in `event.state` on `popstate`.'] },
          { think: { q: 'A search box updates `?q=` on every key press with `pushState`. What does the back button do?', a: 'It goes back one letter at a time. Use `replaceState` while typing, and `pushState` only when the user submits.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Hash routing', body: [
        'Older apps use addresses like `/#/product/42`. The part after `#` never reaches the server, so no fallback is needed, and `hashchange` tells you when it changes. The addresses look worse and search engines treat them as one page.'
      ] },
      { title: 'The Navigation API', body: [
        'A newer browser API, `navigation`, has one `navigate` event for links, forms and back or forward. It removes much of the click handling above. Check browser support before relying on it.'
      ] }
    ],
    walk: [
      'All three jobs together, as a router of about 30 lines:',
      { code: { label: 'router.js', lang: 'js', src: "const routes = [];\nexport function route(path, view) { routes.push({ parts: path.split('/').filter(Boolean), view }); }\n\nfunction find(pathname) {\n  const parts = pathname.split('/').filter(Boolean);\n  for (const r of routes) {\n    if (r.parts.length !== parts.length) continue;\n    const params = {};\n    if (r.parts.every((w, i) => w[0] === ':' ? (params[w.slice(1)] = decodeURIComponent(parts[i]), true) : w === parts[i])) return () => r.view(params);\n  }\n  return () => heading('Not found');\n}\n\nfunction heading(text) {\n  const h = document.createElement('h1');\n  h.textContent = text;\n  h.tabIndex = -1;\n  return h;\n}\n\nfunction render() {\n  const main = document.querySelector('main');\n  main.replaceChildren(find(location.pathname)());\n  main.querySelector('h1')?.focus();\n}\n\nexport function navigate(path) {\n  history.pushState({}, '', path);\n  render();\n  window.scrollTo(0, 0);\n}\n\nwindow.addEventListener('popstate', render);\nrender();", notes: ['One **`render`** is used for the first load, for `navigate` and for `popstate`. That keeps the three paths in step.', 'Each view returns a DOM node, such as one made by `heading`. In a real app it would render a component. `tabIndex = -1` lets the heading take focus.', 'The link listener from step 3 calls `navigate`.'] } }
    ],
    mistakes: [
      { wrong: 'Expecting `pushState` to fire `popstate`.', right: 'It fires nothing. Call your render function yourself after pushing.' },
      { wrong: 'Using clickable divs instead of links.', right: 'Keep `<a href>` and intercept clicks, so new tabs, copying and screen readers work.' },
      { wrong: 'Forgetting the server fallback.', right: 'A reload on a deep path then gives 404. Serve `index.html` for app paths.' },
      { wrong: 'Pushing a history entry on every key press.', right: 'Use `replaceState` while typing.' },
      { wrong: 'Catching clicks with Ctrl or Cmd held.', right: 'Let them through, so the link opens in a new tab.' }
    ],
    say: [
      'A client-side router does three jobs. It changes the address with history.pushState, which adds a history entry without loading and fires no event. It draws the view that matches location.pathname. And it listens to popstate, which fires on back and forward, to draw again.',
      'I catch clicks on real links with one delegated listener, skip modified clicks and other origins, and call navigate. Routes are patterns with parameters like /product/:id.',
      'The server needs a fallback that sends index.html for app paths, otherwise a reload on a deep link is a 404. I also handle scroll, focus and the page title, and use replaceState for filters.'
    ],
    follow: [
      ['What is the difference between `pushState` and `replaceState`?', '`pushState` adds a new entry. `replaceState` changes the current one, so back skips it.'],
      ['Why does hash routing need no server fallback?', 'The part after `#` is never sent to the server, so the server always sends the same page.'],
      ['How do you pass data to a route without putting it in the URL?', 'The `state` argument of `pushState`, read back from `history.state` or `event.state`.'],
      ['How would you protect a route that needs a login?', 'Check before drawing the view and redirect with `replaceState`. The real check still happens on the server.']
    ],
    quiz: [
      ['Does `pushState` reload the page?', 'No.'],
      ['Which event fires when the user presses back?', '`popstate`.'],
      ['Does `pushState` fire `popstate`?', 'No.'],
      ['What is `id` for `/product/42` and the route `/product/:id`?', '"42".'],
      ['Why must the server send `index.html` for app paths?', 'So that a reload on a deep link still starts the app.'],
      ['Which method fits a search box that updates on every key?', '`replaceState`.']
    ],
    takeaways: [
      'pushState changes the address and history, but loads and fires nothing.',
      'popstate fires on back and forward. Draw again there.',
      'Catch clicks on real links, and let modified clicks and other sites through.',
      'Routes with parameters are patterns, matched segment by segment.',
      'The server must serve index.html for app paths.'
    ],
    figures: [
      {
        id: 'jobs', viewBox: '0 0 360 170', title: 'The three jobs of a router',
        desc: 'A click on a link calls pushState and render. Back or forward fires popstate, which calls render. render reads the address and draws the matching view.',
        caption: 'Both ways end in the same render function.',
        svg: `${B(10, 20, 150, 50, 'f-blue', 'link click', 'pushState')}${B(10, 100, 150, 50, 'f-yellow', 'back / forward', 'popstate')}${A('M164 45 H196')}${A('M164 125 H196')}${B(200, 50, 150, 70, 'f-green', 'render()', 'reads location', 'draws the view')}`
      }
    ],
    steppers: [
      {
        id: 'back', viewBox: '0 0 360 130', title: 'The history stack',
        desc: 'Two pushes add shop and product 42. Back moves to shop and fires popstate. A new push to cart removes the forward entry.',
        svg: frames([
          ['Start: the stack holds /. No event.', `${B(20, 40, 90, 50, 'f-green', '/')}`],
          ['Two pushState calls add /shop and /product/42. Still no event.', `${B(20, 40, 90, 50, 'f-grey', '/')}${B(130, 40, 90, 50, 'f-grey', '/shop')}${B(240, 40, 100, 50, 'f-green', '/product/42')}`],
          ['Back: the active entry moves to /shop, and popstate fires. The app draws /shop.', `${B(20, 40, 90, 50, 'f-grey', '/')}${B(130, 40, 90, 50, 'f-green', '/shop', 'popstate')}${B(240, 40, 100, 50, 'f-grey', '/product/42')}`],
          ['A link to /cart: pushState replaces everything after /shop. Forward now leads nowhere.', `${B(20, 40, 90, 50, 'f-grey', '/')}${B(130, 40, 90, 50, 'f-grey', '/shop')}${B(240, 40, 100, 50, 'f-green', '/cart')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['event-delegation-helper', 'one listener for many links'], ['page-load', 'what the server sends for a path']],
    related: ['react-router-v6', 'routing-and-proxy', 'url-driven-search-filters', 'instant-back-forward'],
    staff: [
      'Test a hard reload on every deep link in the deployed app.',
      'Check focus and page title changes with a screen reader.',
      'Agree which state lives in the URL and which in memory.'
    ],
    sources: [
      ['MDN: History.pushState', 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState'],
      ['MDN: popstate event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event'],
      ['MDN: Working with the History API', 'https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API'],
      ['MDN: Navigation API', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API']
    ],
    portal: {
      good: ['pushState changes the address and history without loading or firing events; popstate fires on back and forward; one render reads location and draws the matching route.', 'Intercept real links with a delegated listener, skip modified clicks and other origins, match /product/:id segment by segment, and serve index.html as the server fallback.'],
      code: { lang: 'js', tags: ['javascript', 'routing', 'history'], src: "function navigate(path) {\n  history.pushState({}, '', path);\n  render();\n}\nwindow.addEventListener('popstate', render);" }
    }
  });
})();
