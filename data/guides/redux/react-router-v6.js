(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-router-v6', {
    schema: 3,
    id: 'react-router-v6',
    track: 'redux',
    order: 5,
    level: 'Medium',
    title: 'React Router v6: nested routes, loaders and actions, protected routes and lazy routes',
    concepts: ['routing', 'react router', 'data loading', 'code splitting', 'authentication'],
    verified: '2026-12-29',
    goal: 'After this guide you can build an app with several pages: nested routes, data that loads at the click, forms that save, protected pages, and code that is fetched only when needed.',
    ask: ['What does **Outlet** do, and why does the list keep its place?', 'Why load in a **loader** and not in `useEffect`?', 'What happens after an **action**?', 'How do you **protect** a route, and against whom does it help?', 'How do you load the code of a page only **when it is needed**?'],
    plain: 'React itself knows no pages. Someone has to decide: at `/products` show this, at `/products/7` show that. This is done by a router. The current one can do more: it also loads the data and takes care of forms.',
    start: {
      know: 'You know components, props and `fetch`, and you have seen that a link leads to another address.',
      need: 'With a normal link the browser loads a whole new page. A router catches the click, changes only the address, and shows other components. The app stays as it is.'
    },
    words: [
      ['Route', 'A rule: at this address, show this component.'], ['Parameter', 'A variable part of the address, like `:id`.'], ['Nested route', 'A route inside another one.'], ['Outlet', 'The place in the parent where the child appears.'], ['Index route', 'What is shown when no child is chosen.'], ['Loader', 'A function that loads the data for a route.'], ['Action', 'A function that receives a form.'], ['Error element', 'What is shown if something goes wrong in this route.'], ['Protected route', 'A route that only signed-in people see.'], ['Lazy route', 'A route whose code is fetched at the first visit.'], ['Open redirect', 'A mistake through which your site sends people to a foreign one.'],
      ['useSearchParams', 'Reads and changes the part of the address after the question mark.'],
      ['Data mode', 'React Router with loaders and actions, but without a server of its own.'],
      ['Framework mode', 'React Router as a complete framework with a server and files for routes.']
    ],
    big: [
      { figure: 'boxes' },
      { ordered: ['Someone clicks on a link.', 'The router finds the matching routes, from the outside to the inside.', 'It starts all their **loaders** at the same time.', 'When the data is there, it changes the address and draws the new part. The rest stays.'] }
    ],
    lesson: [
      {
        title: 'Routes are a tree',
        body: [
          { word: ['Route', 'First draw your page as boxes. The frame with the menu is always there, and inside it something changes. Then write exactly this:'] },
          { lines: { title: 'The routes', lang: 'jsx', rows: [
            ['const router = createBrowserRouter([', 'A list of routes. Each can have `children`.'],
            ["  { path: '/', element: <Layout />, children: [", 'The frame.'],
            ['    { index: true, element: <Home /> },', 'At exactly `/`.'],
            ["    { path: 'products', element: <Products />, children: [", 'At `/products`.'],
            ["      { path: ':id', element: <Product /> },", 'At `/products/7`. The 7 is called `id`.'],
            ['    ] },', "The end of `{ path: 'products', element: <Products />, …`."],
            ['  ] },', "The end of `{ path: '/', element: <Layout />, children:`."],
            [']);', 'The end of `const router = createBrowserRouter`.'],
            ['<RouterProvider router={router} />', 'This is your whole app.']
          ] } },
          { word: ['Nested route', '`products` is inside `/`, and `:id` is inside `products`. At `/products/7` all three are shown, one in the other.'] },
          { word: ['Outlet', 'The parent says **where** the child belongs:'] },
          { lines: { title: 'Layout.jsx', lang: 'jsx', rows: [
            ['function Layout() {', 'The frame around all pages.'],
            ['  return (', ''],
            ['    <>', ''],
            ['      <nav>', ''],
            ['        <NavLink to="/">Home</NavLink> <NavLink to="/products">Products</NavLink>', '`NavLink` is a link that knows whether its page is open. So the current one can look different.'],
            ['      </nav>', ''],
            ['      <main><Outlet /></main>', '`Outlet` is the gap. The page that belongs to the address appears here.'],
            ['    </>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { word: ['Index route', 'It fills the outlet when no child has been chosen, for example "Please choose a product".'] },
          { demo: 0 },
          { think: { q: 'You switch from `/products/7` to `/products/8`. Why does the list not lose its scroll position?', a: 'Only the innermost part changes. `Products` and `Layout` stay on the page with all their state.' } }
        ]
      },
      {
        title: 'Links and parameters',
        body: [
          'Inside the app always use `<Link to="…">` and not `<a href="…">`. Otherwise the browser loads everything again, and all state is gone.',
          '`<NavLink>` is a link that knows whether it is active. It then gets the class `active` and `aria-current="page"`.',
          { word: ['Parameter', '`useParams()` gives you the variable part: at `/products/7` it is `{ id: \'7\' }`. It is always **text**, never a number.'] },
          { play: { id: 'match', title: 'Try it: how a router compares', js: "function match(pattern, address) {\n  const a = pattern.split('/').filter(Boolean);\n  const b = address.split('/').filter(Boolean);\n  if (a.length !== b.length) return null;\n  const params = {};\n  for (let i = 0; i < a.length; i++) {\n    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);\n    else if (a[i] !== b[i]) return null;\n  }\n  return params;\n}\n\nconsole.log(match('/products/:id', '/products/7'));\nconsole.log(match('/products/:id', '/products'));\nconsole.log(match('/products/:id/reviews/:nr', '/products/7/reviews/2'));", task: 'Try `/products/new` with the first pattern. Which id comes out? (The real router prefers a fixed route `products/new` if there is one.)' } },
          { think: { q: 'What do you use when you want to change the page after something, and not through a click on a link?', a: '`const navigate = useNavigate()` and then `navigate(\'/products\')`. For everything you can click on, take a link: it can be opened in a new tab.' } }
        ]
      },
      {
        title: 'After the question mark: useSearchParams',
        body: [
          '`/products?q=pen&page=2`: search text and page belong in the address. The path (`/products`) decides **which** page it is. What stands after the question mark says **how** it is shown.',
          { word: ['useSearchParams', 'Works like `useState`, but the value stands in the address. It gives a `URLSearchParams` object and a function for changing.'] },
          { lines: { title: 'a filter in the address', lang: 'jsx', rows: [
            ['const [params, setParams] = useSearchParams();', 'Read and change.'],
            ["const q = params.get('q') ?? '';", 'A text, or `null` if it is missing. Therefore a default value.'],
            ["const page = Math.max(1, Number(params.get('page')) || 1);", '**Everything is text.** Someone can type `page=abc`. Then 1 comes out here.'],
            ['function changeSearch(text) {', 'At a change of the search field.'],
            ['  setParams(old => {', 'Gets the present ones, like `setState` with a function.'],
            ["    old.set('q', text);", 'Change only this one. All others stay.'],
            ["    old.delete('page');", 'Other results: back to page 1.'],
            ['    return old;', 'Give it back.'],
            ['  }, { replace: true });', 'While typing, do not make an entry in the history for each letter.'],
            ['}', 'The end.']
          ] } },
          'The trap: `setParams({ q: text })` throws away **all other** values, for example the sorting. Take the form with the function.',
          "In a loader there is no hook. There you read the address yourself: `new URL(request.url).searchParams.get('q')`. And because the address changes, the router runs the loader again. So for a search with a loader you need no effect at all.",
          { play: { id: 'params', title: 'Try it: text and nothing but text', task: "What does `Number('')` give? Is this what you want for `page`?", js: "let address = '?q=blue+pen&sort=price&page=3';\nfunction change(address, changes) {\n  const p = new URLSearchParams(address);\n  for (const [k, v] of Object.entries(changes)) v === null || v === '' ? p.delete(k) : p.set(k, v);\n  return '?' + p;\n}\nconsole.log(new URLSearchParams(address).get('q'));\nconsole.log(change(address, { q: 'bag', page: null }));                 // the sorting stays\nconst page = text => Math.max(1, Number(text) || 1);\nconsole.log(['3', 'abc', null, '-5'].map(page));" } },
          { think: { q: 'When push and when replace?', a: 'A click on a filter or a page: push, so that "Back" undoes it. Typing in a field: replace, otherwise "Back" goes letter by letter.' } }
        ]
      },
      {
        title: 'Loading at the click',
        body: [
          { word: ['Loader', 'With `useEffect` this happens: first the component is drawn, **then** it asks the server. If there is another component inside with its own effect, that one asks only afterwards. They wait for each other.'] },
          'A loader belongs to the **route**. The router knows at the click which ones it needs, and starts them all together.',
          { lines: { title: 'A loader', lang: 'jsx', rows: [
            ["{ path: ':id', element: <Product />,", 'The route of a single product.'],
            ['  loader: async ({ params, request }) => {', 'Gets the parameters.'],
            ["    const res = await fetch('/api/products/' + params.id,", '`params.id` is the number from the address.'],
            ['      { signal: request.signal });', 'Stops if one clicks away.'],
            ["    if (!res.ok) throw new Response('', { status: res.status });", 'Goes to the error element.'],
            ['    return res.json();', 'What is returned here is given by `useLoaderData()` in the component.'],
            ['  } }', 'The end of `loader: async ({ params, request }) =>`.'],
            ['const product = useLoaderData();', 'In the component: simply there.']
          ] } },
          { stepper: 'time' },
          'In the component there is no "is it loaded yet?" any more. When it is drawn, the data is there. While waiting, the old page stays visible. You can show this with `useNavigation().state === \'loading\'`.',
          { think: { q: 'What do users see during loading if you do nothing?', a: 'The old page, without any sign. After about half a second they click again. So show a small bar in the layout.' } }
        ]
      },
      {
        title: 'Small errors stay small',
        body: [
          { word: ['Error element', 'If a loader or a component throws, the router looks for the nearest `errorElement`, from the inside to the outside.'] },
          { code: { label: 'close to where it happens', lang: 'jsx', src: "{ path: ':id', element: <Product />, loader: loadProduct, errorElement: <Problem /> }\n\nfunction Problem() {\n  const error = useRouteError();\n  return <p role=\"alert\">{error.status === 404 ? 'This product does not exist.' : 'Something went wrong.'}</p>;\n}" } },
          'Then only the product is replaced by the message. The menu and the list stay usable.',
          { think: { q: 'You have only one error element, right at the outside. What does someone see at a wrong product number?', a: 'Only the error message. Menu and list are gone, although nothing is wrong with them.' } }
        ]
      },
      {
        title: 'Saving with an action',
        body: [
          { word: ['Action', 'The counterpart to the loader. A `<Form method="post">` sends its fields not to the server but to the action of the route.'] },
          { lines: { title: 'Adding a review', lang: 'jsx', rows: [
            ['action: async ({ request, params }) => {', 'Runs when a `<Form method="post">` on this route is sent.'],
            ['  const form = await request.formData();', 'The fields.'],
            ["  const text = form.get('text').trim();", 'The field with `name="text"`, without spaces at the ends.'],
            ["  if (!text) return { error: 'Please write something.' };", 'Back to the form.'],
            ['  await saveReview(params.id, text);', 'Save it on the server, and wait.'],
            ["  return redirect('/products/' + params.id);", 'Continue here.'],
            ['}', 'The end of `action: async ({ request, params }) =>`.']
          ] } },
          'The best thing comes afterwards by itself: after every action, the router runs **the loaders of the page again**. The new review is in the list without you doing anything.',
          'In the component you get the error with `useActionData()`, and with `useNavigation().state === \'submitting\'` you know that it is being saved.',
          { think: { q: 'You want to "like" something without changing the address. Is a `<Form>` right?', a: 'Take `useFetcher()`: `<fetcher.Form method="post">`. It also calls the action and afterwards the loaders, but stays on the page.' } }
        ]
      },
      {
        title: 'Protecting pages',
        body: [
          { word: ['Protected route', 'Check in the loader whether someone is signed in. If not, send them to sign in, and remember where they wanted to go:'] },
          { lines: { title: 'the check', lang: 'js', rows: [
            ['function requireUser(request) {', 'Checks whether someone is signed in.'],
            ['  if (getUser()) return;', 'Yes: go on.'],
            ['  const { pathname, search } = new URL(request.url);', 'Where did the visitor want to go? Take the path and the part after the question mark.'],
            ['  throw redirect(\'/login?from=\' + encodeURIComponent(pathname + search));', '`throw` stops the loader at once. The login gets the wanted address and can lead back to it.'],
            ['}', ''],
            ['// in EVERY protected loader and every action', 'This belongs in every loader and every action that needs protection.'],
            ['loader: async ({ request }) => {', 'The loader of a protected page.'],
            ['  requireUser(request);', 'First the check.'],
            ['  return loadOrders();', 'Then the data.'],
            ['}', '']
          ] } },
          'Why in every one? All loaders start **at the same time**. A check in the parent does not stop the loader of the child.',
          { word: ['Open redirect', 'After signing in you continue to `from`. But this comes from the address bar, and anybody can write something in it:'] },
          { play: { id: 'safe', title: 'Try it: only my own addresses', js: "const safe = to => (/^\\/(?![\\/\\\\])/.test(to ?? '') ? to : '/');\n\nfor (const from of ['/orders?page=2', 'https://evil.example', '//evil.example', '/\\\\evil.example', null]) {\n  console.log(String(from).padEnd(22), '->', safe(from));\n}", task: 'Why is `//evil.example` dangerous, although it begins with a slash?' } },
          'And the most important sentence for the interview: this check only **shows the way**. All the code is in the browser, and everybody can change it. Real protection is on the server, which refuses the data.',
          { think: { q: 'Someone opens the developer tools and jumps over your check. What do they see?', a: 'An empty page, if the server checks. All orders, if it does not.' } }
        ]
      },
      {
        title: 'Fetching code when it is needed',
        body: [
          { word: ['Lazy route', 'Not everybody visits the reports. So their code does not belong in the first package:'] },
          { code: { label: 'lazy', lang: 'jsx', src: "{ path: 'reports', lazy: () => import('./Reports.jsx') }\n\n// Reports.jsx\nexport async function loader() { return loadNumbers(); }\nexport function Component() { … }\nexport function ErrorBoundary() { … }" } },
          'The file exports `Component` and `loader` under exactly these names. At the first click it is fetched, and then the loader runs.',
          { demo: 1 },
          { think: { q: 'Would you make the start page lazy, too?', a: 'No. It is needed at once, and then there would only be one more round trip. Large pages that few people visit are worth it.' } }
        ]
      },
      {
        title: 'Three ways to use React Router',
        body: [
          'Under the same name you find very different examples in articles. The reason: since version 7 there are three **modes**. Each contains the one before it:',
          { table: { title: 'Three modes', head: ['Mode', 'How do you recognise it?', 'What do you get?'], rows: [
            ['declarative', '`<BrowserRouter>` with `<Routes>`', 'only changing pages: links, parameters, nested routes'],
            ['**data**', '`createBrowserRouter([ … ])`', 'in addition loaders, actions, error elements, pending states. **This guide.**'],
            ['framework', 'a file `routes.ts`, a Vite plugin, a server', 'in addition rendering on the server, splitting code by route, types for each route']
          ] } },
          { word: ['Data mode', 'You build and publish as before, only files. The loaders run in the **browser**.'] },
          { word: ['Framework mode', 'This is what used to be called Remix. The loaders run on the **server** and may ask the database directly.'] },
          'So `loader` means two different things. In data mode everybody can see its code, so no secret key belongs in it. In framework mode it stays on the server.',
          { table: { title: 'Which one do you take?', head: ['Situation', 'Mode'], rows: [
            ['a small tool, data come from TanStack Query', 'declarative or data'],
            ['an app behind a login, there is already an API', '**data**'],
            ['pages for search engines, a quick first picture, a new project', 'framework, or Next.js'],
            ['an old app with `<BrowserRouter>`', 'first change to data mode, then page by page']
          ] } },
          { think: { q: 'You see `loader` in a project. How do you find out where it runs?', a: 'Is there `createBrowserRouter`? Then in the browser. Is there a `routes.ts` and a server build? Then on the server.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which version?', body: [
        'What you learn here came in with version 6.4 and still works in the later ones. Since version 7 the package is simply called `react-router`. Before that, one imported from `react-router-dom`.'
      ] },
      { title: 'Something slow', body: [
        'If one part of the data is slow, do not wait for it: return the promise itself, `return { product: await loadProduct(), reviews: loadReviews() }`. In the component, `<Suspense>` and `<Await resolve={reviews}>` show it later.'
      ] },
      { title: 'Middleware', body: [
        'From version 7.9 on, routes can have a `middleware`. It runs **before** all loaders below it. Then one check at the parent is enough.'
      ] },
      { title: 'When rather Next.js?', body: [
        'If pages have to be found by search engines, or if the first picture has to be there quickly. React Router can also render on the server, but then you set up more yourself. For an app behind a sign-in it is enough in the browser.'
      ] }
    ],
    walk: [
      'Everything together, in one small shop. The data functions stand for your server:',
      { code: { label: 'routes.jsx', lang: 'jsx', src: "import { Outlet, NavLink, Link, Form, redirect, useLoaderData, useActionData, useNavigation, useRouteError } from 'react-router';\n\nconst safe = to => (/^\\/(?![\\/\\\\])/.test(to ?? '') ? to : '/');\n\nexport function makeRoutes({ api, session }) {\n  function requireUser(request) {\n    if (session.user) return;\n    const { pathname, search } = new URL(request.url);\n    throw redirect('/login?from=' + encodeURIComponent(pathname + search));\n  }\n\n  return [{\n    path: '/', element: <Layout />, errorElement: <Problem />, children: [\n      { index: true, element: <h1>Welcome</h1> },\n      { path: 'products', element: <Products />,\n        loader: ({ request }) => api.products(request.signal),\n        children: [\n          { index: true, element: <p>Please choose a product.</p> },\n          { path: ':id', element: <Product />, errorElement: <Problem />,\n            loader: ({ params, request }) => api.product(params.id, request.signal) },\n        ] },\n      { path: 'orders', element: <Orders />,\n        loader: ({ request }) => { requireUser(request); return api.orders(); },\n        action: async ({ request }) => {\n          requireUser(request);\n          const count = Number((await request.formData()).get('count'));\n          if (!(count >= 1)) return { error: 'Please at least 1.' };\n          await api.addOrder(count);\n          return redirect('/orders');\n        } },\n      { path: 'login', element: <Login />,\n        action: async ({ request }) => {\n          session.user = (await request.formData()).get('name');\n          return redirect(safe(new URL(request.url).searchParams.get('from')));\n        } },\n    ],\n  }];\n}\n// const router = createBrowserRouter(makeRoutes({ api, session }));" } },
      { lines: { title: 'The important lines', lang: 'jsx', rows: [
        ['errorElement: <Problem />  (at :id)', 'A wrong product number does not touch the list.'],
        ['requireUser(request);', 'In the loader **and** in the action.'],
        ["return { error: 'Please at least 1.' };", 'No redirect: the form stays, with the message.'],
        ["return redirect('/orders');", 'Afterwards the loader of orders runs again.']
      ] } },
      { code: { label: 'components.jsx', lang: 'jsx', src: "function Layout() {\n  const { state } = useNavigation();\n  return (\n    <>\n      <nav><NavLink to=\"/products\">Products</NavLink> <NavLink to=\"/orders\">Orders</NavLink></nav>\n      <p role=\"status\">{state === 'idle' ? '' : 'Please wait …'}</p>\n      <main><Outlet /></main>\n    </>\n  );\n}\n\nfunction Products() {\n  const products = useLoaderData();\n  return (\n    <>\n      <ul>{products.map(p => <li key={p.id}><Link to={p.id}>{p.name}</Link></li>)}</ul>\n      <Outlet />\n    </>\n  );\n}\n\nfunction Product() {\n  const product = useLoaderData();\n  return <h2>{product.name}: ₹{product.price}</h2>;\n}\n\nfunction Orders() {\n  const orders = useLoaderData();\n  const result = useActionData();\n  const { state } = useNavigation();\n  return (\n    <>\n      <h1>{orders.length} orders</h1>\n      <Form method=\"post\">\n        <label>Count <input name=\"count\" type=\"number\" /></label>\n        <button disabled={state === 'submitting'}>Order</button>\n      </Form>\n      {result?.error && <p role=\"alert\">{result.error}</p>}\n    </>\n  );\n}\n\nfunction Login() {\n  return <Form method=\"post\"><label>Name <input name=\"name\" /></label><button>Sign in</button></Form>;\n}\n\nfunction Problem() {\n  const error = useRouteError();\n  return <p role=\"alert\">{error.status === 404 ? 'Not found.' : 'Something went wrong.'}</p>;\n}" } },
      'The sign-in here is only for showing the way back. A real one asks the server.'
    ],
    mistakes: [
      { wrong: 'Forgetting `<Outlet />` in the parent.', right: 'Without it the child matches, but nobody sees it.' },
      { wrong: '`useEffect` in each page for its data.', right: 'A loader begins at the click, and all of them together.' },
      { wrong: '`<a href="/products">` inside the app.', right: '`<Link>` or `<NavLink>`, otherwise everything loads again.' },
      { wrong: '"The page is protected, there is a check in the router."', right: 'The server protects. The router only shows the way.' },
      { wrong: '`redirect(from)` without looking at it.', right: 'Only your own paths, with exactly one slash at the beginning.' },
      { wrong: '`setParams({ q })` when there are other values in the address.', right: 'It deletes them. Take the form with a function and change only one.' }
    ],
    say: [
      'Routes are a tree that looks like the screen. The parent holds what stays and has an Outlet in which the child appears. If only the child changes, the parent keeps its state.',
      'With createBrowserRouter each route can have a loader. All loaders of an address start at the click, at the same time. An effect can begin only when its component is there.',
      'A form goes to the action. It returns errors or redirects, and afterwards the loaders run again, so the page is up to date.',
      'I check the sign-in in each protected loader and redirect. But real protection is on the server.'
    ],
    follow: [
      ['What is the difference between Link, navigate and redirect?', '`Link` for everything one clicks on. `navigate` in the component after an event. `redirect` in loaders and actions, before anything is drawn.'],
      ['How do you warn someone who leaves a half-filled form?', 'With `useBlocker` for changes within the app, and with the event `beforeunload` for closing the tab.'],
      ['Do you still need TanStack Query with loaders?', 'Loaders keep no copies: if you go back, they load again. If this bothers you, let the loader ask the query cache. Both work well together.'],
      ['How do you test a page with loaders?', 'With `createMemoryRouter(routes, { initialEntries: [\'/orders\'] })` in a test. And check that nothing secret is asked for when nobody is signed in.'],
      ['What is the difference between path parameters and search parameters?', 'The path says which thing it is, `/products/7`. The part after the question mark says how it is shown: search, sorting, page. All of it is text and must be checked.'],
      ['Which modes does React Router have?', 'Declarative, data and framework. Data mode adds loaders and actions in the browser, framework mode a server.']
    ],
    quiz: [
      ['What does `<Outlet />` do?', 'It shows the child route at this place.'],
      ['When does a loader start?', 'At the click, together with all other loaders of the address.'],
      ['Of which type is `useParams().id`?', 'Always text.'],
      ['What does the router do after an action?', 'It runs the loaders again.'],
      ['Is a check in the parent loader enough for the children?', 'No. All loaders start at the same time.'],
      ['Which names does a lazy file export?', '`Component` and `loader`.'],
      ['Where does a loader run with `createBrowserRouter`?', 'In the browser. So it may not contain any secret.']
    ],
    takeaways: [
      'Routes are a tree, like the boxes on the screen.',
      'Loaders start at the click, all together.',
      'After an action the page refreshes itself.',
      'The router shows the way, the server protects.',
      'Large pages that few visit are lazy.'
    ],
    figures: [
      {
        id: 'boxes', viewBox: '0 0 360 230', title: 'The address /products/7',
        desc: 'Outer box Layout for slash. Inside it Products for products with a list. Inside it Product for :id.',
        caption: 'Every part of the address is a box. Each parent has a hole, the Outlet, for its child.',
        svg: `<rect class="f-blue" x="6" y="6" width="348" height="218" rx="10"/>${T(20, 28, 'Layout', 'd-bold')}${T(340, 28, '/', 'd-dim d-small').replace('<text', '<text text-anchor="end"')}<rect class="f-yellow" x="22" y="42" width="316" height="168" rx="10"/>${T(36, 64, 'Products', 'd-bold')}${T(262, 64, 'products', 'd-dim d-small')}${T(36, 92, 'Pen, Bag, Book', 'd-dim d-small')}<rect class="f-green" x="38" y="112" width="284" height="82" rx="10"/>${T(52, 134, 'Product', 'd-bold')}${T(262, 134, ':id is 7', 'd-dim d-small')}${T(180, 172, 'Book, 250 rupees', 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'time', viewBox: '0 0 360 180', title: 'Effects wait, loaders do not',
        desc: 'With effects: code, then list, then product, one after the other. With loaders: list and product at the same time.',
        svg: frames([[1, 'With effects: first the list is drawn and loads its data.'], [2, 'Only when it is there does it draw the product, and that begins to load now.'], [3, 'With loaders: the router knows both at the click. They load side by side.'], [4, 'Same requests, but the page is finished after half the time.']].map(([n, t]) => [t, `${T(6, 22, 'useEffect', 'd-bold')}${B(10, 32, 160, 30, 'f-yellow', 'list')}${n > 1 ? B(174, 32, 160, 30, 'f-yellow', 'product') : ''}${n > 2 ? T(6, 98, 'loader', 'd-bold') + B(10, 106, 160, 28, 'f-green', 'list') + B(10, 138, 160, 28, 'f-green', 'product') : ''}${n > 3 ? L('M174 100 V170') + T(258, 142, 'finished', 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'What stays, what changes?',
        intro: 'Choose an address. The number says how often each box has been newly built.',
        markup: `<div class="demo-controls"><button type="button" data-a="/">/</button><button type="button" data-a="/products">/products</button><button type="button" data-a="/products/7">/products/7</button><button type="button" data-a="/products/8">/products/8</button></div><div class="demo-stage"><p>address: <b class="ws-a"></b></p><p class="ws-l"></p></div><p class="demo-readout ws-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let now = []; const n = {};
          const tree = a => a === '/' ? ['Layout', 'Home'] : a === '/products' ? ['Layout', 'Products', 'please choose'] : ['Layout', 'Products', 'Product'];
          function go(a) { const next = tree(a), stay = next.filter((x, i) => now[i] === x); for (const x of next) if (!stay.includes(x)) n[x] = (n[x] || 0) + 1; const first = !now.length; now = next; G.put($('.ws-a'), a); $('.ws-l').textContent = next.map(x => x + ' (built ' + n[x] + '×)').join('  >  '); G.put($('.ws-r'), first ? 'The first visit. Everything is built.' : 'Stays with all its state: ' + stay.join(', ') + '.'); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => go(b.dataset.a)); go('/');
        },
        read: 'From product 7 to 8 even the component Product stays. It only gets other data.'
      },
      {
        title: 'How much code at the start?',
        intro: 'Choose which pages are fetched only when needed.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="lz" value="180"> reports with charts (180 KB)</label><label><input type="checkbox" class="lz" value="90"> settings (90 KB)</label><label><input type="checkbox" class="lz" value="40"> start page (40 KB)</label></div><div class="demo-stage"><b class="lz-o"></b></div><p class="demo-readout lz-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.lz')];
          function draw() { const kb = 120 + I.reduce((s, i) => s + (i.checked ? 0 : +i.value), 0); G.put($('.lz-o'), 'At the start: ' + kb + ' KB'); G.put($('.lz-r'), I[2].checked ? 'The start page is needed at once. Now everybody waits for a second file.' : I[0].checked ? 'The largest part comes only to those who open the reports.' : 'Everybody loads the charts, even if they never look at them.'); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'The sizes are examples. In your project the bundle analyser shows the real ones.'
      }
    ],
    prereqs: [['react-basics', 'components and props'], ['async-js', 'promises and waiting'], ['react-lazy-code-splitting', 'why code comes in pieces']],
    related: ['react-lazy-code-splitting', 'url-driven-search-filters', 'auth-token-storage', 'rtk-query-vs-tanstack-query', 'app-router-rendering'],
    staff: [
      'Test all old addresses.',
      'One name at each branch.',
      'Set title and focus at each change, in one place.',
      'One future flag for each pull request.'
    ],
    sources: [
      ['React Router: Picking a mode', 'https://reactrouter.com/start/modes'],
      ['React Router: Routing in data mode', 'https://reactrouter.com/start/data/routing'],
      ['React Router: Data loading', 'https://reactrouter.com/start/data/data-loading'],
      ['React Router: Actions', 'https://reactrouter.com/start/data/actions'],
      ['React Router: Middleware', 'https://reactrouter.com/how-to/middleware'],
      ['React Router: Upgrading from v7', 'https://reactrouter.com/upgrading/v7'],
      ['OWASP: Unvalidated redirects and forwards', 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html']
    ],
    portal: {
      good: ['Routes are a tree like the screen: the parent stays mounted and shows the child in <Outlet/>. createBrowserRouter: all matching loaders start at the click, in parallel (effects wait one after the other); pass request.signal. <Form> → action → return errors or redirect → loaders run again.', 'Guard: check in every loader and action (a parent loader does not stop its children), or middleware from v7.9. ?from= only with exactly one leading slash. Real protection is on the server. lazy: () => import() per route. Package react-router since v7, before that react-router-dom.'],
      code: { lang: 'jsx', tags: ['react router', 'data loading', 'authentication'], src: "const safe = to => (/^\\/(?![/\\\\])/.test(to ?? '') ? to : '/');          // \"//evil\" is another website\nconst requireUser = request => {\n  const { pathname, search } = new URL(request.url);\n  if (!session.user) throw redirect('/login?from=' + encodeURIComponent(pathname + search));\n};\n\nconst router = createBrowserRouter([{\n  path: '/', element: <Layout />, errorElement: <Problem />, children: [      // Layout and Products contain <Outlet />\n    { index: true, element: <Home /> },\n    { path: 'products', element: <Products />, loader: ({ request }) => api.products(request.signal), children: [\n      { path: ':id', element: <Product />, errorElement: <Problem />,\n        loader: ({ params, request }) => api.product(params.id, request.signal) } ] },\n    { path: 'orders', element: <Orders />,\n      loader: ({ request }) => { requireUser(request); return api.orders(); },  // each loader checks for itself\n      action: async ({ request }) => {\n        requireUser(request);\n        const count = Number((await request.formData()).get('count'));\n        if (!(count >= 1)) return { error: 'Please at least 1.' };\n        await api.addOrder(count); return redirect('/orders');                 // then the loaders run again\n      } },\n    { path: 'reports', lazy: () => import('./Reports.jsx') },                  // exports loader and Component\n  ],\n}]);\n// <RouterProvider router={router} />" }
    }
  });
})();
